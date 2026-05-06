'use strict';

const logger = require('../config/logger');

const USER_EVENTS = {
  REGISTERED: 'user:registered',
  EMAIL_VERIFIED: 'user:email_verified',
  PASSWORD_RESET: 'user:password_reset',
  PASSWORD_CHANGED: 'user:password_changed',
  LOGIN: 'user:login',
  LOGOUT: 'user:logout',
  PROFILE_UPDATED: 'user:profile_updated',
  ACCOUNT_LOCKED: 'user:account_locked',
  ACCOUNT_SUSPENDED: 'user:account_suspended',
  DELETED: 'user:deleted',
};

module.exports = function registerUserEvents(emitter) {
  emitter.on(USER_EVENTS.REGISTERED, async ({ user }) => {
    logger.info(`New user registered: ${user.email}`);
    try {
      const emailService = require('../services/email.service');
      await emailService.sendWelcomeEmail(user.email, {
        firstName: user.firstName,
        email: user.email,
      });
    } catch (err) {
      logger.error('user:registered handler error:', err);
    }
  });

  emitter.on(USER_EVENTS.EMAIL_VERIFIED, async ({ user }) => {
    logger.info(`Email verified: ${user.email}`);
  });

  emitter.on(USER_EVENTS.PASSWORD_RESET, async ({ user }) => {
    logger.info(`Password reset requested: ${user.email}`);
    try {
      const emailService = require('../services/email.service');
      await emailService.sendPasswordResetEmail(user.email, {
        firstName: user.firstName,
        resetToken: user._resetToken,
      });
    } catch (err) {
      logger.error('user:password_reset handler error:', err);
    }
  });

  emitter.on(USER_EVENTS.PASSWORD_CHANGED, async ({ user }) => {
    logger.info(`Password changed: ${user.email}`);
  });

  emitter.on(USER_EVENTS.ACCOUNT_LOCKED, async ({ user, attempts }) => {
    logger.warn(`Account locked after ${attempts} failed attempts: ${user.email}`);
  });
};

module.exports.USER_EVENTS = USER_EVENTS;
