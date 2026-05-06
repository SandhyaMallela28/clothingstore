'use strict';

const bcrypt = require('bcryptjs');
const UAParser = require('ua-parser-js');
const { generateTokenPair, signResetToken, signEmailVerifyToken, verifyRefreshToken, verifyResetToken, verifyEmailToken } = require('../../services/jwt.service');
const { saveOtp, verifyOtp } = require('../../services/otp.service');
const { sendOtpEmail, sendPasswordResetEmail, sendWelcomeEmail } = require('../../services/email.service');
const { setCache, getCache, delCache } = require('../../config/redis');
const { AppError, AuthenticationError, ConflictError, NotFoundError } = require('../../middleware/error.middleware');
const User = require('../users/users.model');
const RefreshToken = require('./auth.model');
const logger = require('../../config/logger');

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12');
const MAX_ATTEMPTS = parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5');
const LOCK_DURATION = parseInt(process.env.ACCOUNT_LOCK_DURATION_MINUTES || '30');

async function register(data, req) {
  const { email, phone, password, firstName, lastName, role = 'customer' } = data;

  const existing = await User.findOne({ $or: [{ email }, ...(phone ? [{ phone }] : [])] });
  if (existing) {
    throw new ConflictError(existing.email === email ? 'Email already registered' : 'Phone already registered');
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({
    email,
    phone,
    password: hashedPassword,
    firstName,
    lastName,
    role: ['customer', 'vendor'].includes(role) ? role : 'customer',
    isEmailVerified: false,
  });

  // Send verification OTP
  const otp = await saveOtp(email, 'email-verify');
  await sendOtpEmail(email, otp, 'email verification').catch(() => {});

  sendWelcomeEmail(user).catch(() => {});

  logger.info('User registered', { userId: user.id, email, role: user.role });
  return { userId: user.id, email: user.email };
}

async function verifyEmail(email, otp) {
  const result = await verifyOtp(email, 'email-verify', otp);
  if (!result.valid) throw new AppError(result.reason, 400);

  const user = await User.findOneAndUpdate(
    { email },
    { isEmailVerified: true },
    { new: true }
  );
  if (!user) throw new NotFoundError('User');
  return { message: 'Email verified successfully' };
}

async function login(emailOrPhone, password, req) {
  const user = await User.findOne({
    $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
  }).select('+password +loginAttempts +isLocked +lockedAt +isActive');

  if (!user) throw new AuthenticationError('Invalid credentials');
  if (!user.isActive) throw new AuthenticationError('Account deactivated. Contact support.');

  if (user.isLocked) {
    const lockExpiry = new Date((user.lockedAt?.getTime() || 0) + LOCK_DURATION * 60 * 1000);
    if (new Date() < lockExpiry) {
      const remaining = Math.ceil((lockExpiry - Date.now()) / 60000);
      throw new AuthenticationError(`Account locked. Try again in ${remaining} minutes.`);
    }
    user.isLocked = false;
    user.loginAttempts = 0;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    user.loginAttempts = (user.loginAttempts || 0) + 1;
    if (user.loginAttempts >= MAX_ATTEMPTS) {
      user.isLocked = true;
      user.lockedAt = new Date();
      await user.save();
      throw new AuthenticationError(`Account locked after ${MAX_ATTEMPTS} failed attempts.`);
    }
    await user.save();
    const remaining = MAX_ATTEMPTS - user.loginAttempts;
    throw new AuthenticationError(`Invalid credentials. ${remaining} attempt(s) remaining.`);
  }

  user.loginAttempts = 0;
  user.isLocked = false;
  user.lastLoginAt = new Date();
  user.lastLoginIp = req?.ip;
  await user.save();

  const payload = { id: user.id, role: user.role, email: user.email };
  const { accessToken, refreshToken } = generateTokenPair(payload);

  await saveRefreshToken(user.id, refreshToken, req);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      isEmailVerified: user.isEmailVerified,
    },
  };
}

async function saveRefreshToken(userId, token, req) {
  const ua = req ? new UAParser(req.headers['user-agent']).getResult() : {};
  const expiryDays = parseInt((process.env.JWT_REFRESH_EXPIRY || '7d').replace('d', ''));

  await RefreshToken.create({
    userId,
    token,
    deviceInfo: {
      userAgent: req?.headers?.['user-agent'],
      ip: req?.ip,
      os: ua.os?.name,
      browser: ua.browser?.name,
      deviceType: ua.device?.type || 'desktop',
    },
    expiresAt: new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000),
  });
}

async function refreshTokens(token) {
  const decoded = verifyRefreshToken(token);
  const stored = await RefreshToken.findOne({ token, userId: decoded.id, isRevoked: false });
  if (!stored) throw new AuthenticationError('Invalid refresh token');
  if (stored.expiresAt < new Date()) {
    await stored.deleteOne();
    throw new AuthenticationError('Refresh token expired');
  }

  const user = await User.findById(decoded.id).select('role email isActive');
  if (!user || !user.isActive) throw new AuthenticationError('User not found or deactivated');

  await stored.deleteOne();

  const payload = { id: user.id, role: user.role, email: user.email };
  const { accessToken, refreshToken: newRefreshToken } = generateTokenPair(payload);
  await saveRefreshToken(user.id, newRefreshToken, null);

  return { accessToken, refreshToken: newRefreshToken };
}

async function logout(userId, token) {
  await RefreshToken.deleteMany({ userId });
  const decoded = (() => {
    try { return require('jsonwebtoken').decode(token); } catch { return null; }
  })();
  if (decoded?.exp) {
    const ttl = decoded.exp - Math.floor(Date.now() / 1000);
    if (ttl > 0) await setCache(`blacklist:${token}`, true, ttl);
  }
}

async function forgotPassword(email) {
  const user = await User.findOne({ email });
  if (!user) return;

  const resetToken = signResetToken({ id: user.id, email });
  const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

  await sendPasswordResetEmail(email, resetLink).catch(() => {});
  logger.info('Password reset email sent', { email });
}

async function resetPassword(token, newPassword) {
  const decoded = verifyResetToken(token);
  const user = await User.findById(decoded.id).select('+password');
  if (!user) throw new NotFoundError('User');

  user.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  user.loginAttempts = 0;
  user.isLocked = false;
  await user.save();

  await RefreshToken.deleteMany({ userId: user.id });
  logger.info('Password reset successful', { userId: user.id });
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select('+password');
  if (!user) throw new NotFoundError('User');

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) throw new AppError('Current password is incorrect', 400);

  user.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await user.save();

  await RefreshToken.deleteMany({ userId });
  logger.info('Password changed', { userId });
}

async function sendOtp(identifier, purpose) {
  const otp = await saveOtp(identifier, purpose);
  const isEmail = identifier.includes('@');
  if (isEmail) {
    await sendOtpEmail(identifier, otp, purpose);
  } else {
    const { sendOtpSms } = require('../../services/sms.service');
    await sendOtpSms(identifier, otp);
  }
}

async function verifyUserOtp(identifier, purpose, otp) {
  const result = await verifyOtp(identifier, purpose, otp);
  if (!result.valid) throw new AppError(result.reason, 400);
  return { verified: true };
}

module.exports = {
  register,
  verifyEmail,
  login,
  refreshTokens,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  sendOtp,
  verifyUserOtp,
};
