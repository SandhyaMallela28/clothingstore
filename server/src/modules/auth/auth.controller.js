'use strict';

const authService = require('./auth.service');
const { success, created } = require('../../helpers/response.helper');

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === 'true',
  sameSite: process.env.COOKIE_SAME_SITE || 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

async function register(req, res) {
  const data = await authService.register(req.body, req);
  created(res, data, 'Registration successful. Please verify your email.');
}

async function verifyEmail(req, res) {
  const data = await authService.verifyEmail(req.body.email, req.body.otp);
  success(res, data, 'Email verified successfully');
}

async function login(req, res) {
  const { emailOrPhone, password } = req.body;
  const data = await authService.login(emailOrPhone, password, req);
  res.cookie('refreshToken', data.refreshToken, COOKIE_OPTS);
  success(res, { accessToken: data.accessToken, user: data.user }, 'Login successful');
}

async function refreshToken(req, res) {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Refresh token required' });
  }
  const data = await authService.refreshTokens(token);
  res.cookie('refreshToken', data.refreshToken, COOKIE_OPTS);
  success(res, { accessToken: data.accessToken }, 'Token refreshed');
}

async function logout(req, res) {
  await authService.logout(req.user.id, req.token);
  res.clearCookie('refreshToken');
  success(res, {}, 'Logged out successfully');
}

async function forgotPassword(req, res) {
  await authService.forgotPassword(req.body.email);
  success(res, {}, 'If the email exists, a password reset link has been sent.');
}

async function resetPassword(req, res) {
  await authService.resetPassword(req.body.token, req.body.newPassword);
  success(res, {}, 'Password reset successfully');
}

async function changePassword(req, res) {
  await authService.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
  success(res, {}, 'Password changed successfully');
}

async function sendOtp(req, res) {
  await authService.sendOtp(req.body.identifier, req.body.purpose);
  success(res, {}, 'OTP sent successfully');
}

async function verifyOtp(req, res) {
  const data = await authService.verifyUserOtp(req.body.identifier, req.body.purpose, req.body.otp);
  success(res, data, 'OTP verified successfully');
}

async function getMe(req, res) {
  const User = require('../users/users.model');
  const user = await User.findById(req.user.id).select('-password -loginAttempts');
  success(res, user, 'Profile fetched');
}

module.exports = {
  register,
  verifyEmail,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  sendOtp,
  verifyOtp,
  getMe,
};
