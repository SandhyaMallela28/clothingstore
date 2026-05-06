'use strict';

const Joi = require('joi');
const { objectIdRequired } = require('./common.validator');

const initPaymentSchema = Joi.object({
  body: Joi.object({
    orderId: objectIdRequired,
    method: Joi.string().valid('razorpay', 'stripe', 'wallet', 'cod').required(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const verifyRazorpaySchema = Joi.object({
  body: Joi.object({
    razorpay_order_id: Joi.string().required(),
    razorpay_payment_id: Joi.string().required(),
    razorpay_signature: Joi.string().required(),
    orderId: objectIdRequired,
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const refundSchema = Joi.object({
  body: Joi.object({
    orderId: objectIdRequired,
    amount: Joi.number().min(1).optional(),
    reason: Joi.string().trim().max(500).optional(),
    destination: Joi.string().valid('original', 'wallet').default('original').optional(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const walletTopUpSchema = Joi.object({
  body: Joi.object({
    amount: Joi.number().min(10).max(50000).required(),
    method: Joi.string().valid('razorpay', 'stripe').required(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const withdrawalSchema = Joi.object({
  body: Joi.object({
    amount: Joi.number().min(100).max(100000).required(),
    note: Joi.string().trim().max(200).optional(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

module.exports = {
  initPaymentSchema,
  verifyRazorpaySchema,
  refundSchema,
  walletTopUpSchema,
  withdrawalSchema,
};
