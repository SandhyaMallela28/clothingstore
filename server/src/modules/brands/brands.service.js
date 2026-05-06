'use strict';

const Brand = require('./brands.model');
const { NotFoundError, ConflictError } = require('../../middleware/error.middleware');
const { uploadImage, deleteFile } = require('../../services/upload.service');
const { getPagination, getSortOptions, buildPaginatedResult } = require('../../helpers/pagination.helper');

async function getBrands(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const sort = getSortOptions(query, ['name', 'createdAt', 'productCount']);

  const filter = { isDeleted: false };
  if (!query.all) filter.isActive = true;
  if (query.search) filter.$text = { $search: query.search };
  if (query.isFeatured === 'true') filter.isFeatured = true;

  const [docs, total] = await Promise.all([
    Brand.find(filter).sort(sort).skip(skip).limit(limit),
    Brand.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

async function getBrandBySlug(slug) {
  const brand = await Brand.findOne({ slug, isDeleted: false });
  if (!brand) throw new NotFoundError('Brand');
  return brand;
}

async function createBrand(data, file) {
  const existing = await Brand.findOne({ name: data.name, isDeleted: false });
  if (existing) throw new ConflictError('Brand already exists');

  if (file) {
    const result = await uploadImage(file, 'brands');
    data.logo = result.url;
    data.logoPublicId = result.publicId;
  }

  return Brand.create(data);
}

async function updateBrand(id, data, file) {
  const brand = await Brand.findById(id);
  if (!brand) throw new NotFoundError('Brand');

  if (file) {
    if (brand.logoPublicId) await deleteFile(brand.logoPublicId).catch(() => {});
    const result = await uploadImage(file, 'brands');
    data.logo = result.url;
    data.logoPublicId = result.publicId;
  }

  Object.assign(brand, data);
  return brand.save();
}

async function deleteBrand(id, adminId) {
  const brand = await Brand.findById(id);
  if (!brand) throw new NotFoundError('Brand');
  await brand.softDelete(adminId);
}

module.exports = { getBrands, getBrandBySlug, createBrand, updateBrand, deleteBrand };
