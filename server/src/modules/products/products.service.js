'use strict';

const Product = require('./products.model');
const { NotFoundError, AppError, AuthorizationError } = require('../../middleware/error.middleware');
const { uploadProductImages, deleteFiles } = require('../../services/upload.service');
const { getPagination, getSortOptions, buildPaginatedResult } = require('../../helpers/pagination.helper');
const { setCache, getCache, delCache, delCachePattern } = require('../../config/redis');
const { addAnalyticsJob } = require('../../queues');

async function getProducts(query = {}, userId = null) {
  const { page, limit, skip } = getPagination(query);

  const filter = { isDeleted: false, status: 'approved' };

  if (query.category) filter.category = query.category;
  if (query.brand) filter.brand = query.brand;
  if (query.vendor) filter.vendor = query.vendor;
  if (query.tags) filter.tags = { $in: Array.isArray(query.tags) ? query.tags : [query.tags] };
  if (query.isFeatured === 'true') filter.isFeatured = true;
  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = parseFloat(query.minPrice);
    if (query.maxPrice) filter.price.$lte = parseFloat(query.maxPrice);
  }
  if (query.minRating) filter['ratings.average'] = { $gte: parseFloat(query.minRating) };
  if (query.inStock === 'true') filter.stock = { $gt: 0 };
  if (query.search) filter.$text = { $search: query.search };
  if (query.color) filter['attributes.color'] = query.color;
  if (query.size) filter['attributes.size'] = query.size;
  if (query.material) filter['attributes.material'] = query.material;

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    popular: { salesCount: -1 },
    rating: { 'ratings.average': -1 },
    featured: { isFeatured: -1, createdAt: -1 },
  };
  const sort = sortMap[query.sort] || { createdAt: -1 };

  const [docs, total] = await Promise.all([
    Product.find(filter)
      .sort(sort).skip(skip).limit(limit)
      .populate('category', 'name slug')
      .populate('brand', 'name slug logo')
      .populate('vendor', 'storeName storeSlug')
      .select('-costPrice -variants.costPrice'),
    Product.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

async function getProductBySlug(slug, userId = null) {
  const cacheKey = `product:slug:${slug}`;
  const cached = await getCache(cacheKey);
  if (cached) {
    addAnalyticsJob({ event: 'product_view', productId: cached._id, userId }).catch(() => {});
    return cached;
  }

  const product = await Product.findOne({ slug, isDeleted: false })
    .populate('category', 'name slug ancestors')
    .populate('brand', 'name slug logo')
    .populate('vendor', 'storeName storeSlug logo')
    .populate('relatedProducts', 'title slug price images ratings')
    .select('-costPrice -variants.costPrice');

  if (!product || product.status !== 'approved') throw new NotFoundError('Product');

  await Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1 } });

  const productData = product.toJSON();
  await setCache(cacheKey, productData, 300);
  addAnalyticsJob({ event: 'product_view', productId: product._id, userId }).catch(() => {});

  return productData;
}

async function getProductById(id) {
  const product = await Product.findById(id)
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .populate('vendor', 'storeName storeSlug');
  if (!product) throw new NotFoundError('Product');
  return product;
}

async function createProduct(data, files, vendorId) {
  if (files?.length) {
    const uploaded = await uploadProductImages(files);
    data.images = uploaded.map((u, i) => ({ url: u.url, publicId: u.publicId, sortOrder: i }));
  }

  const product = await Product.create({ ...data, vendor: vendorId, status: 'pending_review' });
  await delCachePattern('products:*');
  return product;
}

async function updateProduct(id, data, files, vendorId) {
  const product = await Product.findById(id);
  if (!product) throw new NotFoundError('Product');
  if (vendorId && product.vendor.toString() !== vendorId.toString()) throw new AuthorizationError();

  if (files?.length) {
    const uploaded = await uploadProductImages(files);
    const newImages = uploaded.map((u, i) => ({ url: u.url, publicId: u.publicId, sortOrder: i }));
    data.images = [...(product.images || []), ...newImages];
  }

  if (data.status !== undefined && !['pending_review', 'draft', 'archived'].includes(data.status)) {
    delete data.status;
  }

  Object.assign(product, data);
  if (vendorId) product.status = 'pending_review';
  await product.save();

  await delCache(`product:slug:${product.slug}`);
  await delCachePattern('products:*');
  return product;
}

async function approveProduct(id, adminId) {
  const product = await Product.findByIdAndUpdate(
    id,
    { status: 'approved', approvedAt: new Date(), approvedBy: adminId, rejectionReason: null },
    { new: true }
  );
  if (!product) throw new NotFoundError('Product');
  await delCachePattern(`product:*`);
  return product;
}

async function rejectProduct(id, reason, adminId) {
  const product = await Product.findByIdAndUpdate(
    id,
    { status: 'rejected', rejectionReason: reason },
    { new: true }
  );
  if (!product) throw new NotFoundError('Product');
  await delCache(`product:slug:${product.slug}`);
  return product;
}

async function deleteProduct(id, userId, role) {
  const product = await Product.findById(id);
  if (!product) throw new NotFoundError('Product');
  if (role === 'vendor' && product.vendor.toString() !== userId.toString()) throw new AuthorizationError();

  const publicIds = product.images?.map((i) => i.publicId).filter(Boolean) || [];
  if (publicIds.length) await deleteFiles(publicIds).catch(() => {});

  await product.softDelete(userId);
  await delCache(`product:slug:${product.slug}`);
  await delCachePattern('products:*');
}

async function getVendorProducts(vendorId, query) {
  const { page, limit, skip } = getPagination(query);
  const filter = { vendor: vendorId, isDeleted: false };
  if (query.status) filter.status = query.status;

  const [docs, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

async function getFeaturedProducts(limit = 8) {
  return Product.find({ isFeatured: true, status: 'approved', isDeleted: false })
    .sort({ createdAt: -1 }).limit(limit)
    .populate('category', 'name slug')
    .populate('brand', 'name slug logo')
    .populate('vendor', 'storeName');
}

module.exports = {
  getProducts,
  getProductBySlug,
  getProductById,
  createProduct,
  updateProduct,
  approveProduct,
  rejectProduct,
  deleteProduct,
  getVendorProducts,
  getFeaturedProducts,
};
