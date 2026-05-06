'use strict';

const express = require('express');
const router = express.Router();
const Product = require('../products/products.model');
const { optionalAuth } = require('../../middleware/auth.middleware');
const { success, paginated } = require('../../helpers/response.helper');
const { getPagination, buildPaginatedResult } = require('../../helpers/pagination.helper');
const { setCache, getCache } = require('../../config/redis');

router.get('/', optionalAuth, async (req, res) => {
  const { q, category, brand, minPrice, maxPrice, sort, color, size, material, inStock, minRating } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const cacheKey = `search:${JSON.stringify(req.query)}`;
  const cached = await getCache(cacheKey);
  if (cached) return paginated(res, cached);

  const filter = { status: 'approved', isDeleted: false };
  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (minPrice || maxPrice) { filter.price = {}; if (minPrice) filter.price.$gte = parseFloat(minPrice); if (maxPrice) filter.price.$lte = parseFloat(maxPrice); }
  if (color) filter['attributes.color'] = color;
  if (size) filter['attributes.size'] = size;
  if (material) filter['attributes.material'] = material;
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (minRating) filter['ratings.average'] = { $gte: parseFloat(minRating) };

  const sortMap = { newest: { createdAt: -1 }, 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, popular: { salesCount: -1 }, rating: { 'ratings.average': -1 } };
  const sortOpts = sortMap[sort] || (q ? { score: { $meta: 'textScore' } } : { createdAt: -1 });
  const projection = q ? { score: { $meta: 'textScore' } } : {};

  const [docs, total] = await Promise.all([
    Product.find(filter, projection).sort(sortOpts).skip(skip).limit(limit)
      .populate('category', 'name slug').populate('brand', 'name slug logo').populate('vendor', 'storeName storeSlug').select('-costPrice'),
    Product.countDocuments(filter),
  ]);

  const result = buildPaginatedResult(docs, total, page, limit);
  await setCache(cacheKey, result, 60);
  paginated(res, result);
});

router.get('/autocomplete', async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return success(res, []);
  const cached = await getCache(`autocomplete:${q}`);
  if (cached) return success(res, cached);
  const products = await Product.find({ $text: { $search: q }, status: 'approved', isDeleted: false }, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } }).limit(10).select('title slug images price');
  await setCache(`autocomplete:${q}`, products, 120);
  success(res, products);
});

module.exports = router;
