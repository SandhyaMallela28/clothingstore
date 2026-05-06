'use strict';

const Joi = require('joi');

const registerSchema = Joi.object({
  body: Joi.object({
    firstName: Joi.string().trim().min(2).max(50).required(),
    lastName: Joi.string().trim().min(2).max(50).required(),
    email: Joi.string().email().lowercase().required(),
    phone: Joi.string().pattern(/^\+?[1-9]\d{9,14}$/).optional(),
    password: Joi.string()
      .min(8)
      .max(128)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
      .required()
      .messages({
        'string.pattern.base': 'Password must contain uppercase, lowercase, number and special character',
      }),
    role: Joi.string().valid('customer', 'vendor').default('customer'),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const loginSchema = Joi.object({
  body: Joi.object({
    emailOrPhone: Joi.string().required(),
    password: Joi.string().required(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const forgotPasswordSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().lowercase().required(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const resetPasswordSchema = Joi.object({
  body: Joi.object({
    token: Joi.string().required(),
    newPassword: Joi.string()
      .min(8)
      .max(128)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
      .required(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const changePasswordSchema = Joi.object({
  body: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string()
      .min(8)
      .max(128)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
      .required(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const verifyEmailSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().lowercase().required(),
    otp: Joi.string().length(6).required(),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

const otpSchema = Joi.object({
  body: Joi.object({
    identifier: Joi.string().required(),
    purpose: Joi.string().valid('email-verify', 'phone-verify', 'login', 'password-reset').required(),
    otp: Joi.string().length(6).when('$verifying', { is: true, then: Joi.required() }),
  }),
  params: Joi.object(),
  query: Joi.object(),
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyEmailSchema,
  otpSchema,
};
