'use strict';

const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  VENDOR: 'vendor',
  CUSTOMER: 'customer',
  MODERATOR: 'moderator',
  SUPPORT: 'support',
};

const TOKEN_TYPES = {
  ACCESS: 'access',
  REFRESH: 'refresh',
  RESET: 'reset',
  VERIFY: 'verify',
  INVITE: 'invite',
};

const OTP_PURPOSES = {
  EMAIL_VERIFY: 'email-verify',
  PHONE_VERIFY: 'phone-verify',
  LOGIN: 'login',
  PASSWORD_RESET: 'password-reset',
  TWO_FACTOR: 'two-factor',
};

const TOKEN_EXPIRY = {
  ACCESS: '15m',
  REFRESH: '7d',
  RESET: '1h',
  VERIFY: '24h',
  INVITE: '72h',
};

const OTP = {
  LENGTH: 6,
  EXPIRY_MINUTES: 10,
  MAX_ATTEMPTS: 3,
  RESEND_COOLDOWN_SECONDS: 60,
};

const AUTH = {
  SALT_ROUNDS: 12,
  MAX_LOGIN_ATTEMPTS: 5,
  LOCK_DURATION_MINUTES: 30,
  SESSION_INACTIVITY_DAYS: 30,
  REMEMBER_ME_DAYS: 30,
};

const ACCOUNT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  BANNED: 'banned',
  PENDING_VERIFICATION: 'pending_verification',
  SUSPENDED: 'suspended',
  DELETED: 'deleted',
};

module.exports = { ROLES, TOKEN_TYPES, OTP_PURPOSES, TOKEN_EXPIRY, OTP, AUTH, ACCOUNT_STATUS };
