'use strict';

const jwt = require('jsonwebtoken');
const { AuthenticationError } = require('../middleware/error.middleware');

function signAccessToken(payload) {
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
    issuer: 'clothingstore',
    audience: 'clothingstore-client',
  });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
    issuer: 'clothingstore',
    audience: 'clothingstore-client',
  });
}

function signResetToken(payload) {
  return jwt.sign(payload, process.env.JWT_RESET_SECRET, {
    expiresIn: process.env.JWT_RESET_EXPIRY || '1h',
    issuer: 'clothingstore',
  });
}

function signEmailVerifyToken(payload) {
  return jwt.sign(payload, process.env.JWT_EMAIL_VERIFY_SECRET || process.env.JWT_RESET_SECRET, {
    expiresIn: process.env.JWT_EMAIL_VERIFY_EXPIRY || '24h',
    issuer: 'clothingstore',
  });
}

function verifyAccessToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
      issuer: 'clothingstore',
      audience: 'clothingstore-client',
    });
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw new AuthenticationError('Access token expired');
    throw new AuthenticationError('Invalid access token');
  }
}

function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET, {
      issuer: 'clothingstore',
      audience: 'clothingstore-client',
    });
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw new AuthenticationError('Refresh token expired');
    throw new AuthenticationError('Invalid refresh token');
  }
}

function verifyResetToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_RESET_SECRET, { issuer: 'clothingstore' });
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw new AuthenticationError('Reset token expired');
    throw new AuthenticationError('Invalid reset token');
  }
}

function verifyEmailToken(token) {
  try {
    return jwt.verify(
      token,
      process.env.JWT_EMAIL_VERIFY_SECRET || process.env.JWT_RESET_SECRET,
      { issuer: 'clothingstore' }
    );
  } catch {
    throw new AuthenticationError('Invalid or expired email verification token');
  }
}

function generateTokenPair(payload) {
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  return { accessToken, refreshToken };
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  signResetToken,
  signEmailVerifyToken,
  verifyAccessToken,
  verifyRefreshToken,
  verifyResetToken,
  verifyEmailToken,
  generateTokenPair,
};
