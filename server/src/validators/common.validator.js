'use strict';

const Joi = require('joi');

const objectIdSchema = Joi.string()
  .pattern(/^[a-fA-F0-9]{24}$/)
  .messages({ 'string.pattern.base': 'Invalid ID format' });

const objectIdRequired = objectIdSchema.required();
const objectIdOptional = objectIdSchema.optional();

const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().max(100).optional(),
  search: Joi.string().min(1).max(100).trim().optional(),
});

const dateRangeSchema = Joi.object({
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().min(Joi.ref('from')).optional(),
});

const idParamSchema = Joi.object({
  body: Joi.object(),
  params: Joi.object({
    id: objectIdRequired,
  }),
  query: Joi.object(),
});

const phoneSchema = Joi.string()
  .pattern(/^\+?[1-9]\d{9,14}$/)
  .messages({ 'string.pattern.base': 'Invalid phone number' });

const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
  .messages({
    'string.min': 'Password must be at least 8 characters',
    'string.pattern.base': 'Password must contain uppercase, lowercase, number and special character',
  });

const slugSchema = Joi.string()
  .lowercase()
  .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .messages({ 'string.pattern.base': 'Slug must be lowercase with hyphens only' });

const urlSchema = Joi.string().uri({ scheme: ['http', 'https'] }).optional();

const gstSchema = Joi.string()
  .uppercase()
  .pattern(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
  .messages({ 'string.pattern.base': 'Invalid GST number' });

const panSchema = Joi.string()
  .uppercase()
  .pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)
  .messages({ 'string.pattern.base': 'Invalid PAN number' });

const pincodeSchema = Joi.string()
  .pattern(/^[1-9][0-9]{5}$/)
  .messages({ 'string.pattern.base': 'Invalid pincode' });

module.exports = {
  objectIdSchema,
  objectIdRequired,
  objectIdOptional,
  paginationSchema,
  dateRangeSchema,
  idParamSchema,
  phoneSchema,
  passwordSchema,
  slugSchema,
  urlSchema,
  gstSchema,
  panSchema,
  pincodeSchema,
};
