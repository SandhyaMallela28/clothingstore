'use strict';

const Joi = require('joi');
const { objectIdRequired, objectIdOptional, paginationSchema } = require('./common.validator');

const couponBody = Joi.object({
  code: Joi.string().trim().uppercase().min(3).max(20).required(),
  type: Joi.string().valid('percentage', 'fixed', 'free_shipping', 'buy_x_get_y').required(),
  value: Joi.number().min(0).when('type', {
    is: Joi.valid('percentage', 'fixed'),
    then: Joi.required(),
  }),
  maxDiscount: Joi.number().min(0).when('type', { is: 'percentage', then: Joi.optional() }),
  minOrderAmount: Joi.number().min(0).default(0).optional(),
  usageLimit: Joi.number().integer().min(1).optional(),
  perUserLimit: Joi.number().integer().min(1).default(1).optional(),
  validFrom: Joi.date().iso().required(),
  validTo: Joi.date().iso().min(Joi.ref('validFrom')).required(),
  applicableCategories: Joi.array().items(objectIdOptional).optional(),
  applicableProducts: Joi.array().items(objectIdOptional).optional(),
  excludedProducts: Joi.array().items(objectIdOptional).optional(),
  isActive: Joi.boolean().default(true).optional(),
  isFirstOrderOnly: Joi.boolean().default(false).optional(),
  description: Joi.string().trim().max(300).optional(),
});

const createCouponSchema = Joi.object({
  body: couponBody,
  params: Joi.object(),
  query: Joi.object(),
});

const updateCouponSchema = Joi.object({
  body: couponBody.fork(
    ['code', 'type', 'validFrom', 'validTo'],
    (field) => field.optional()
  ),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

const validateCouponSchema = Joi.object({
  body: Joi.object({
    code: Joi.string().trim().uppercase().required(),
    orderAmount: Joi.number().min(0).required(),
    items: Joi.array().items(
      Joi.object({
        product: objectIdRequired,
        quantity: Joi.number().integer().min(1).required(),
        price: Joi.number().min(0).required(),
      })
    ).optional(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const listCouponsSchema = Joi.object({
  body: Joi.object(),
  params: Joi.object(),
  query: paginationSchema.keys({
    isActive: Joi.boolean().optional(),
    type: Joi.string().valid('percentage', 'fixed', 'free_shipping', 'buy_x_get_y').optional(),
    expired: Joi.boolean().optional(),
  }),
});

module.exports = {
  createCouponSchema,
  updateCouponSchema,
  validateCouponSchema,
  listCouponsSchema,
};
