'use strict';

const Joi = require('joi');
const { objectIdRequired, paginationSchema } = require('./common.validator');

const createReviewSchema = Joi.object({
  body: Joi.object({
    product: objectIdRequired,
    order: objectIdRequired,
    rating: Joi.number().integer().min(1).max(5).required(),
    title: Joi.string().trim().min(3).max(100).optional(),
    comment: Joi.string().trim().min(10).max(2000).required(),
    images: Joi.array().items(Joi.string().uri()).max(5).optional(),
    pros: Joi.array().items(Joi.string().trim().max(100)).max(5).optional(),
    cons: Joi.array().items(Joi.string().trim().max(100)).max(5).optional(),
    isAnonymous: Joi.boolean().default(false).optional(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const updateReviewSchema = Joi.object({
  body: Joi.object({
    rating: Joi.number().integer().min(1).max(5).optional(),
    title: Joi.string().trim().max(100).optional(),
    comment: Joi.string().trim().min(10).max(2000).optional(),
    images: Joi.array().items(Joi.string().uri()).max(5).optional(),
  }),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

const moderateReviewSchema = Joi.object({
  body: Joi.object({
    action: Joi.string().valid('approve', 'reject', 'flag').required(),
    reason: Joi.string().trim().max(500).when('action', {
      is: Joi.valid('reject', 'flag'),
      then: Joi.optional(),
    }),
  }),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

const listReviewsSchema = Joi.object({
  body: Joi.object(),
  params: Joi.object(),
  query: paginationSchema.keys({
    product: objectIdRequired.optional(),
    vendor: objectIdRequired.optional(),
    user: objectIdRequired.optional(),
    status: Joi.string().valid('pending', 'approved', 'rejected', 'reported').optional(),
    rating: Joi.number().integer().min(1).max(5).optional(),
    verified: Joi.boolean().optional(),
  }),
});

const replyToReviewSchema = Joi.object({
  body: Joi.object({
    reply: Joi.string().trim().min(5).max(1000).required(),
  }),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

module.exports = {
  createReviewSchema,
  updateReviewSchema,
  moderateReviewSchema,
  listReviewsSchema,
  replyToReviewSchema,
};
