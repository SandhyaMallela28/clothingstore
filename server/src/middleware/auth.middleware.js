'use strict';

const { verifyAccessToken } = require('../services/jwt.service');
const { AuthenticationError, AuthorizationError } = require('./error.middleware');
const { getCache } = require('../config/redis');
const User = require('../modules/users/users.model');

async function authenticate(req, _res, next) {
  let token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : req.cookies?.accessToken;

  if (!token) throw new AuthenticationError('No token provided');

  const decoded = verifyAccessToken(token);

  const isBlacklisted = await getCache(`blacklist:${token}`);
  if (isBlacklisted) throw new AuthenticationError('Token has been revoked');

  const user = await User.findById(decoded.id).select('+isActive +isLocked +role').lean();
  if (!user) throw new AuthenticationError('User not found');
  if (!user.isActive) throw new AuthenticationError('Account is deactivated');
  if (user.isLocked) throw new AuthenticationError('Account is locked. Please contact support.');

  req.user = user;
  req.token = token;
  next();
}

function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) throw new AuthenticationError();
    if (!roles.includes(req.user.role)) {
      throw new AuthorizationError(`Role '${req.user.role}' is not authorized for this action`);
    }
    next();
  };
}

function requirePermission(permission) {
  return async (req, _res, next) => {
    if (!req.user) throw new AuthenticationError();
    const { hasPermission } = require('../modules/permissions/permissions.service');
    const allowed = await hasPermission(req.user.role, permission);
    if (!allowed) throw new AuthorizationError(`Missing permission: ${permission}`);
    next();
  };
}

function optionalAuth(req, _res, next) {
  let token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : req.cookies?.accessToken;

  if (!token) return next();

  try {
    const decoded = verifyAccessToken(token);
    User.findById(decoded.id).lean().then((user) => {
      if (user && user.isActive) req.user = user;
      next();
    }).catch(() => next());
  } catch {
    next();
  }
}

module.exports = { authenticate, authorize, requirePermission, optionalAuth };
