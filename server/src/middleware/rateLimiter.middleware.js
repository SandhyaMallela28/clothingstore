'use strict';

const rateLimit = require('express-rate-limit');
const { AppError } = require('./error.middleware');

const createLimiter = (options) =>
  rateLimit({
    windowMs: options.windowMs || parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    max: options.max || parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.ip,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message: options.message || 'Too many requests. Please try again later.',
        retryAfter: Math.ceil(options.windowMs / 1000),
      });
    },
    skip: (req) => process.env.NODE_ENV === 'test',
  });

const globalLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: 'Too many requests from this IP',
});

const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '10'),
  message: 'Too many authentication attempts. Try again in 15 minutes.',
});

const uploadLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 50,
  message: 'Too many uploads. Try again in an hour.',
});

const apiKeyLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: 'API rate limit exceeded.',
});

module.exports = { globalLimiter, authLimiter, uploadLimiter, apiKeyLimiter };
