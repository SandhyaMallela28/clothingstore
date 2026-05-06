'use strict';

const crypto = require('crypto');

function generateToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

function generateOTP(length = 6) {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  return String(crypto.randomInt(min, max + 1));
}

function generateNumericCode(length = 4) {
  return String(crypto.randomInt(0, Math.pow(10, length))).padStart(length, '0');
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function generateHmac(data, secret) {
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
}

function verifyHmac(data, secret, signature) {
  const expected = generateHmac(data, secret);
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

function generateUUID() {
  return crypto.randomUUID();
}

function generateShortId(length = 8) {
  return crypto.randomBytes(Math.ceil(length / 2)).toString('hex').slice(0, length).toUpperCase();
}

function constantTimeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

module.exports = {
  generateToken,
  generateOTP,
  generateNumericCode,
  hashToken,
  generateHmac,
  verifyHmac,
  generateUUID,
  generateShortId,
  constantTimeEqual,
};
