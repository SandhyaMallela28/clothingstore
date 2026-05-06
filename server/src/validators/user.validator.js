'use strict';

const Joi = require('joi');
const { passwordSchema, phoneSchema, urlSchema, paginationSchema, objectIdRequired } = require('./common.validator');

const updateProfileSchema = Joi.object({
  body: Joi.object({
    firstName: Joi.string().trim().min(2).max(50).optional(),
    lastName: Joi.string().trim().min(2).max(50).optional(),
    phone: phoneSchema.optional(),
    avatar: urlSchema,
    bio: Joi.string().trim().max(300).optional(),
    gender: Joi.string().valid('male', 'female', 'other', 'prefer_not_to_say').optional(),
    dateOfBirth: Joi.date().max('now').optional(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const updatePasswordSchema = Joi.object({
  body: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: passwordSchema.required(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const listUsersSchema = Joi.object({
  body: Joi.object(),
  params: Joi.object(),
  query: paginationSchema.keys({
    role: Joi.string().valid('customer', 'vendor', 'admin', 'super_admin').optional(),
    status: Joi.string().valid('active', 'inactive', 'banned', 'suspended').optional(),
    verified: Joi.boolean().optional(),
    from: Joi.date().iso().optional(),
    to: Joi.date().iso().optional(),
  }),
});

const updateUserStatusSchema = Joi.object({
  body: Joi.object({
    status: Joi.string().valid('active', 'inactive', 'banned', 'suspended').required(),
    reason: Joi.string().trim().max(500).optional(),
  }),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

const updateAvatarSchema = Joi.object({
  body: Joi.object({
    avatar: Joi.string().uri().required(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

module.exports = {
  updateProfileSchema,
  updatePasswordSchema,
  listUsersSchema,
  updateUserStatusSchema,
  updateAvatarSchema,
};
