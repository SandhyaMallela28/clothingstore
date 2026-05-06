'use strict';

const APP = {
  NAME: 'ClothingStore',
  VERSION: '1.0.0',
  DEFAULT_LANGUAGE: 'en',
  DEFAULT_CURRENCY: 'INR',
  DEFAULT_TIMEZONE: 'Asia/Kolkata',
};

const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

const FILE = {
  MAX_SIZE_BYTES: 5 * 1024 * 1024, // 5 MB
  MAX_IMAGE_SIZE_BYTES: 2 * 1024 * 1024, // 2 MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'image/jpeg', 'image/png'],
  MAX_PRODUCT_IMAGES: 8,
  MAX_BANNER_IMAGES: 5,
};

const CACHE = {
  TTL_SHORT: 60,       // 1 minute
  TTL_MEDIUM: 300,     // 5 minutes
  TTL_LONG: 3600,      // 1 hour
  TTL_DAY: 86400,      // 24 hours
  PREFIX_PRODUCT: 'product:',
  PREFIX_CATEGORY: 'category:',
  PREFIX_USER: 'user:',
  PREFIX_VENDOR: 'vendor:',
  PREFIX_CART: 'cart:',
  PREFIX_TOKEN_BLACKLIST: 'blacklist:',
  PREFIX_OTP: 'otp:',
  PREFIX_RATE: 'rate:',
};

const COMMISSION = {
  DEFAULT_RATE: 10,      // 10%
  MIN_RATE: 0,
  MAX_RATE: 50,
  PLATFORM_HANDLING_FEE: 2, // 2%
};

const SEARCH = {
  MIN_QUERY_LENGTH: 2,
  MAX_QUERY_LENGTH: 100,
  AUTOCOMPLETE_LIMIT: 10,
};

const SORT = {
  ASCENDING: 1,
  DESCENDING: -1,
};

module.exports = { APP, PAGINATION, FILE, CACHE, COMMISSION, SEARCH, SORT };
