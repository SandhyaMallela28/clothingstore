'use strict';

const Joi = require('joi');
const {
  objectIdRequired, paginationSchema, gstSchema, panSchema,
  phoneSchema, urlSchema, slugSchema,
} = require('./common.validator');

const registerVendorSchema = Joi.object({
  body: Joi.object({
    storeName: Joi.string().trim().min(3).max(100).required(),
    storeDescription: Joi.string().trim().min(10).max(1000).optional(),
    category: Joi.string().trim().required(),
    phone: phoneSchema.required(),
    gstNumber: gstSchema.optional(),
    panNumber: panSchema.required(),
    businessType: Joi.string()
      .valid('individual', 'sole_proprietorship', 'partnership', 'private_limited', 'public_limited', 'llp')
      .required(),
    address: Joi.object({
      addressLine1: Joi.string().trim().min(5).max(200).required(),
      city: Joi.string().trim().min(2).max(100).required(),
      state: Joi.string().trim().min(2).max(100).required(),
      pincode: Joi.string().pattern(/^[1-9][0-9]{5}$/).required(),
    }).required(),
    bankDetails: Joi.object({
      accountHolderName: Joi.string().trim().min(2).max(100).required(),
      accountNumber: Joi.string().pattern(/^\d{9,18}$/).required(),
      ifscCode: Joi.string().uppercase().pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/).required(),
      bankName: Joi.string().trim().min(2).max(100).required(),
    }).required(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const updateVendorProfileSchema = Joi.object({
  body: Joi.object({
    storeName: Joi.string().trim().min(3).max(100).optional(),
    storeDescription: Joi.string().trim().max(1000).optional(),
    logo: urlSchema,
    coverImage: urlSchema,
    phone: phoneSchema.optional(),
    website: urlSchema,
    socialLinks: Joi.object({
      facebook: urlSchema,
      instagram: urlSchema,
      twitter: urlSchema,
      youtube: urlSchema,
    }).optional(),
    returnPolicy: Joi.string().trim().max(2000).optional(),
    returnWindow: Joi.number().integer().min(0).max(30).optional(),
    shippingMethods: Joi.array().items(Joi.string()).optional(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const updateVendorStatusSchema = Joi.object({
  body: Joi.object({
    status: Joi.string().valid('active', 'suspended', 'rejected', 'deactivated').required(),
    reason: Joi.string().trim().max(500).optional(),
  }),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

const listVendorsSchema = Joi.object({
  body: Joi.object(),
  params: Joi.object(),
  query: paginationSchema.keys({
    status: Joi.string().valid('pending', 'active', 'suspended', 'rejected', 'deactivated').optional(),
    kycStatus: Joi.string().valid('not_submitted', 'pending', 'approved', 'rejected').optional(),
    category: Joi.string().optional(),
    from: Joi.date().iso().optional(),
    to: Joi.date().iso().optional(),
  }),
});

const updateBankDetailsSchema = Joi.object({
  body: Joi.object({
    accountHolderName: Joi.string().trim().min(2).max(100).required(),
    accountNumber: Joi.string().pattern(/^\d{9,18}$/).required(),
    ifscCode: Joi.string().uppercase().pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/).required(),
    bankName: Joi.string().trim().min(2).max(100).required(),
    branchName: Joi.string().trim().max(100).optional(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

module.exports = {
  registerVendorSchema,
  updateVendorProfileSchema,
  updateVendorStatusSchema,
  listVendorsSchema,
  updateBankDetailsSchema,
};
