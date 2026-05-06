'use strict';

const Category = require('./categories.model');
const { NotFoundError, ConflictError } = require('../../middleware/error.middleware');
const { uploadImage, deleteFile } = require('../../services/upload.service');
const { setCache, getCache, delCachePattern } = require('../../config/redis');

async function getCategories(query = {}) {
  const cached = await getCache('categories:tree');
  if (cached && !query.flat) return cached;

  const filter = { parent: null, isActive: true, isDeleted: false };
  if (query.all) delete filter.isActive;

  const categories = await Category.find(filter)
    .populate({
      path: 'children',
      match: { isActive: true, isDeleted: false },
      populate: { path: 'children', match: { isActive: true, isDeleted: false } },
    })
    .sort({ sortOrder: 1, name: 1 });

  if (!query.flat) await setCache('categories:tree', categories, 600);
  return categories;
}

async function getCategoryBySlug(slug) {
  const category = await Category.findOne({ slug, isDeleted: false })
    .populate('parent', 'name slug')
    .populate('ancestors', 'name slug');
  if (!category) throw new NotFoundError('Category');
  return category;
}

async function createCategory(data, file) {
  const existing = await Category.findOne({ name: data.name, isDeleted: false });
  if (existing) throw new ConflictError('Category with this name already exists');

  let image, imagePublicId;
  if (file) {
    const result = await uploadImage(file, 'categories');
    image = result.url;
    imagePublicId = result.publicId;
  }

  let level = 0;
  let ancestors = [];
  if (data.parent) {
    const parent = await Category.findById(data.parent);
    if (!parent) throw new NotFoundError('Parent category');
    level = parent.level + 1;
    ancestors = [...parent.ancestors, parent._id];
  }

  const category = await Category.create({ ...data, image, imagePublicId, level, ancestors });
  await delCachePattern('categories:*');
  return category;
}

async function updateCategory(id, data, file) {
  const category = await Category.findById(id);
  if (!category) throw new NotFoundError('Category');

  if (file) {
    if (category.imagePublicId) await deleteFile(category.imagePublicId).catch(() => {});
    const result = await uploadImage(file, 'categories');
    data.image = result.url;
    data.imagePublicId = result.publicId;
  }

  Object.assign(category, data);
  await category.save();
  await delCachePattern('categories:*');
  return category;
}

async function deleteCategory(id, adminId) {
  const category = await Category.findById(id);
  if (!category) throw new NotFoundError('Category');

  const hasChildren = await Category.countDocuments({ parent: id, isDeleted: false });
  if (hasChildren) throw new Error('Cannot delete category with subcategories');

  await category.softDelete(adminId);
  await delCachePattern('categories:*');
}

async function reorderCategories(orders) {
  const bulkOps = orders.map(({ id, sortOrder }) => ({
    updateOne: { filter: { _id: id }, update: { sortOrder } },
  }));
  await Category.bulkWrite(bulkOps);
  await delCachePattern('categories:*');
}

module.exports = {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
};
