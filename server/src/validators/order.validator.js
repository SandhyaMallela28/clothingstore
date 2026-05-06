'use strict';

const Joi = require('joi');
const { objectIdRequired, objectIdOptional, paginationSchema } = require('./common.validator');

const orderItemSchema = Joi.object({
  product: objectIdRequired,
  variant: objectIdOptional,
  quantity: Joi.number().integer().min(1).max(100).required(),
});

const createOrderSchema = Joi.object({
  body: Joi.object({
    items: Joi.array().items(orderItemSchema).min(1).required(),
    shippingAddress: objectIdRequired,
    billingAddress: objectIdOptional,
    paymentMethod: Joi.string().valid('razorpay', 'stripe', 'cod', 'wallet', 'upi').required(),
    couponCode: Joi.string().trim().uppercase().optional(),
    useWallet: Joi.boolean().default(false).optional(),
    walletAmount: Joi.number().min(0).optional(),
    notes: Joi.string().trim().max(500).optional(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const updateOrderStatusSchema = Joi.object({
  body: Joi.object({
    status: Joi.string()
      .valid(
        'confirmed', 'processing', 'packed', 'shipped',
        'out_for_delivery', 'delivered', 'cancelled', 'returned'
      )
      .required(),
    trackingNumber: Joi.string().trim().max(100).optional(),
    carrier: Joi.string().trim().max(50).optional(),
    reason: Joi.string().trim().max(500).optional(),
    note: Joi.string().trim().max(500).optional(),
  }),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

const cancelOrderSchema = Joi.object({
  body: Joi.object({
    reason: Joi.string().trim().min(5).max(500).required(),
  }),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

const listOrdersSchema = Joi.object({
  body: Joi.object(),
  params: Joi.object(),
  query: paginationSchema.keys({
    status: Joi.string().optional(),
    paymentStatus: Joi.string().optional(),
    paymentMethod: Joi.string().optional(),
    vendor: objectIdOptional,
    customer: objectIdOptional,
    from: Joi.date().iso().optional(),
    to: Joi.date().iso().optional(),
    minAmount: Joi.number().min(0).optional(),
    maxAmount: Joi.number().min(0).optional(),
  }),
});

const returnRequestSchema = Joi.object({
  body: Joi.object({
    reason: Joi.string().trim().min(5).max(500).required(),
    items: Joi.array().items(
      Joi.object({
        orderItem: objectIdRequired,
        quantity: Joi.number().integer().min(1).required(),
        reason: Joi.string().trim().max(200).optional(),
      })
    ).min(1).required(),
    images: Joi.array().items(Joi.string().uri()).max(5).optional(),
    refundMethod: Joi.string().valid('original', 'wallet').default('original').optional(),
  }),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
  cancelOrderSchema,
  listOrdersSchema,
  returnRequestSchema,
};
