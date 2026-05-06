'use strict';

const slugifyLib = require('slugify');

function slugify(text) {
  return slugifyLib(text, { lower: true, strict: true, trim: true });
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function titleCase(str) {
  if (!str) return '';
  return str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

function truncate(str, length = 100, suffix = '...') {
  if (!str || str.length <= length) return str;
  return str.slice(0, length - suffix.length) + suffix;
}

function maskEmail(email) {
  if (!email || !email.includes('@')) return email;
  const [local, domain] = email.split('@');
  const visible = local.slice(0, 2);
  const masked = '*'.repeat(Math.max(local.length - 2, 1));
  return `${visible}${masked}@${domain}`;
}

function maskPhone(phone) {
  if (!phone) return phone;
  const str = String(phone);
  return str.slice(0, 2) + '*'.repeat(str.length - 4) + str.slice(-2);
}

function camelToSnake(str) {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

function snakeToCamel(str) {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ORD-${timestamp}-${rand}`;
}

function generateSKU(title, variant = '') {
  const base = slugify(title).slice(0, 8).toUpperCase().replace(/-/g, '');
  const variantPart = variant ? `-${variant.slice(0, 4).toUpperCase()}` : '';
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `${base}${variantPart}-${rand}`;
}

function stripHtml(html) {
  return html ? html.replace(/<[^>]*>/g, '') : '';
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizePhone(phone) {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return `+${digits}`;
}

module.exports = {
  slugify,
  capitalize,
  titleCase,
  truncate,
  maskEmail,
  maskPhone,
  camelToSnake,
  snakeToCamel,
  generateOrderNumber,
  generateSKU,
  stripHtml,
  escapeRegex,
  normalizePhone,
};
