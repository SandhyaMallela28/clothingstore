'use strict';

const Joi = require('joi');
const { pincodeSchema, phoneSchema, objectIdRequired } = require('./common.validator');

const addressBody = Joi.object({
  label: Joi.string().trim().max(50).optional().default('Home'),
  firstName: Joi.string().trim().min(2).max(50).required(),
  lastName: Joi.string().trim().min(2).max(50).required(),
  phone: phoneSchema.required(),
  addressLine1: Joi.string().trim().min(5).max(200).required(),
  addressLine2: Joi.string().trim().max(200).optional(),
  city: Joi.string().trim().min(2).max(100).required(),
  state: Joi.string().trim().min(2).max(100).required(),
  country: Joi.string().trim().default('India').optional(),
  pincode: pincodeSchema.required(),
  isDefault: Joi.boolean().optional(),
  type: Joi.string().valid('home', 'office', 'other').default('home').optional(),
});

const createAddressSchema = Joi.object({
  body: addressBody,
  params: Joi.object(),
  query: Joi.object(),
});

const updateAddressSchema = Joi.object({
  body: addressBody.fork(
    ['firstName', 'lastName', 'phone', 'addressLine1', 'city', 'state', 'pincode'],
    (field) => field.optional()
  ),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

const setDefaultAddressSchema = Joi.object({
  body: Joi.object(),
  params: Joi.object({ id: objectIdRequired }),
  query: Joi.object(),
});

module.exports = { createAddressSchema, updateAddressSchema, setDefaultAddressSchema };
