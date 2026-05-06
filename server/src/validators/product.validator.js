'use strict';

const Joi = require('joi');
const { objectIdRequired, objectIdOptional, paginationSchema, urlSchema } = require('./common.validator');

const variantSchema = Joi.object({
  sku: Joi.string().trim().max(50).optional(),
  attributes: Joi.object().optional(),
  price: Joi.number().min(0).optional(),
  compareAtPrice: Joi.number().min(0).optional(),
  stock: Joi.number().integer().min(0).required(),
  images: Joi.array().items(Joi.string().uri()).max(5).optional(),
  isActive: Joi.boolean().default(true),
});

const productBody = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().min(10).max(5000).required(),
  shortDescription: Joi.string().trim().max(500).optional(),
  category: objectIdRequired,
  brand: objectIdOptional,
  tags: Joi.array().items(Joi.string().trim().max(30)).max(20).optional(),
  type: Joi.string().valid('simple', 'variable', 'bundle', 'digital').default('simple'),
  price: Joi.number().min(0).required(),
  compareAtPrice: Joi.number().min(Joi.ref('price')).optional(),
  costPrice: Joi.number().min(0).optional(),
  sku: Joi.string().trim().max(50).optional(),
  stock: Joi.number().integer().min(0).required(),
  lowStockThreshold: Joi.number().integer().min(0).default(10).optional(),
  allowBackorder: Joi.boolean().default(false).optional(),
  weight: Joi.number().min(0).optional(),
  dimensions: Joi.object({
    length: Joi.number().min(0).optional(),
    width: Joi.number().min(0).optional(),
    height: Joi.number().min(0).optional(),
  }).optional(),
  images: Joi.array().items(
    Joi.object({
      url: Joi.string().uri().required(),
      alt: Joi.string().max(100).optional(),
      isDefault: Joi.boolean().optional(),
    })
  ).min(1).max(8).required(),
  variants: Joi.array().items(variantSchema).max(50).optional(),
  taxRate: Joi.number().min(0).max(100).default(18).optional(),
  isReturnable: Joi.boolean().default(true).optional(),
  returnWindow: Joi.number().integer().min(0).max(30).default(7).optional(),
  gender: Joi.string().valid('men', 'women', 'unisex', 'kids', 'boys', 'girls').optional(),
  seo: Joi.object({
    metaTitle: Joi.string().max(70).optional(),
    metaDescription: Joi.string().max(160).optional(),
  }).optional(),
  status: Joi.string().valid('draft', 'pending_review').default('pending_review').optional(),
});

const createProductSchema = Joi.object({
  body: productBody,
  params: Joi.object(),
  query: Joi.object(),
});

const updateProductSchema = Joi.object({
  body: productBody.fork(
    ['title', 'description', 'category', 'price', 'stock', 'images'],
    (field) => field.optional()
  ),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

const listProductsSchema = Joi.object({
  body: Joi.object(),
  params: Joi.object(),
  query: paginationSchema.keys({
    category: objectIdOptional,
    brand: objectIdOptional,
    vendor: objectIdOptional,
    status: Joi.string().valid('draft', 'pending_review', 'active', 'inactive', 'rejected', 'archived').optional(),
    type: Joi.string().valid('simple', 'variable', 'bundle', 'digital').optional(),
    minPrice: Joi.number().min(0).optional(),
    maxPrice: Joi.number().min(0).optional(),
    inStock: Joi.boolean().optional(),
    gender: Joi.string().optional(),
    featured: Joi.boolean().optional(),
  }),
});

const approveProductSchema = Joi.object({
  body: Joi.object({
    action: Joi.string().valid('approve', 'reject').required(),
    reason: Joi.string().trim().max(500).when('action', {
      is: 'reject',
      then: Joi.required(),
    }),
  }),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  listProductsSchema,
  approveProductSchema,
};
