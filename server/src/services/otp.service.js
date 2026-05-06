'use strict';

const crypto = require('crypto');
const { setCache, getCache, delCache } = require('../config/redis');

const OTP_EXPIRY = parseInt(process.env.OTP_EXPIRY_MINUTES || '10') * 60;
const MAX_ATTEMPTS = parseInt(process.env.OTP_MAX_ATTEMPTS || '5');

function generateOtp(length = 6) {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[crypto.randomInt(0, digits.length)];
  }
  return otp;
}

async function saveOtp(identifier, purpose) {
  const otp = generateOtp();
  const key = `otp:${purpose}:${identifier}`;
  const attemptsKey = `otp:attempts:${purpose}:${identifier}`;

  await setCache(key, { otp, createdAt: Date.now() }, OTP_EXPIRY);
  await setCache(attemptsKey, 0, OTP_EXPIRY);

  return otp;
}

async function verifyOtp(identifier, purpose, inputOtp) {
  const key = `otp:${purpose}:${identifier}`;
  const attemptsKey = `otp:attempts:${purpose}:${identifier}`;

  const stored = await getCache(key);
  if (!stored) return { valid: false, reason: 'OTP expired or not found' };

  const attempts = (await getCache(attemptsKey)) || 0;
  if (attempts >= MAX_ATTEMPTS) {
    await delCache(key);
    await delCache(attemptsKey);
    return { valid: false, reason: 'Too many attempts. Request a new OTP.' };
  }

  if (stored.otp !== inputOtp) {
    await setCache(attemptsKey, attempts + 1, OTP_EXPIRY);
    return { valid: false, reason: `Invalid OTP. ${MAX_ATTEMPTS - attempts - 1} attempts remaining.` };
  }

  await delCache(key);
  await delCache(attemptsKey);
  return { valid: true };
}

async function invalidateOtp(identifier, purpose) {
  await delCache(`otp:${purpose}:${identifier}`);
  await delCache(`otp:attempts:${purpose}:${identifier}`);
}

module.exports = { saveOtp, verifyOtp, invalidateOtp, generateOtp };
