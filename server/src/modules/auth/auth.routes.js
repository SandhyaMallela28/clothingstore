'use strict';

const express = require('express');
const router = express.Router();
const ctrl = require('./auth.controller');
const { validate } = require('../../middleware/validate.middleware');
const { authenticate } = require('../../middleware/auth.middleware');
const { authLimiter } = require('../../middleware/rateLimiter.middleware');
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyEmailSchema,
  otpSchema,
} = require('./auth.validation');

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, email, password]
 *             properties:
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 8 }
 *               phone: { type: string }
 *               role: { type: string, enum: [customer, vendor] }
 *     responses:
 *       201:
 *         description: Registration successful
 */
router.post('/register', authLimiter, validate(registerSchema), ctrl.register);

/**
 * @swagger
 * /auth/verify-email:
 *   post:
 *     tags: [Auth]
 *     summary: Verify email with OTP
 *     security: []
 */
router.post('/verify-email', validate(verifyEmailSchema), ctrl.verifyEmail);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login with email/phone and password
 *     security: []
 */
router.post('/login', authLimiter, validate(loginSchema), ctrl.login);

router.post('/refresh-token', ctrl.refreshToken);
router.post('/logout', authenticate, ctrl.logout);

router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), ctrl.forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), ctrl.resetPassword);
router.post('/change-password', authenticate, validate(changePasswordSchema), ctrl.changePassword);

router.post('/send-otp', authLimiter, validate(otpSchema), ctrl.sendOtp);
router.post('/verify-otp', validate(otpSchema), ctrl.verifyOtp);

router.get('/me', authenticate, ctrl.getMe);

module.exports = router;
