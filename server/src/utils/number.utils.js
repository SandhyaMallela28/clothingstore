'use strict';

function roundTo(value, decimals = 2) {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

function formatCurrency(amount, currency = 'INR', locale = 'en-IN') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatNumber(num, locale = 'en-IN') {
  return new Intl.NumberFormat(locale).format(num);
}

function calcDiscountPercent(original, discounted) {
  if (!original || original <= 0) return 0;
  return roundTo(((original - discounted) / original) * 100);
}

function applyDiscount(price, discountPercent) {
  return roundTo(price - (price * discountPercent) / 100);
}

function calcTax(amount, taxRate) {
  return roundTo((amount * taxRate) / 100);
}

function calcCommission(amount, commissionRate) {
  return roundTo((amount * commissionRate) / 100);
}

function calcShipping(weight, distance, baseRate = 50) {
  const weightCharge = weight > 0.5 ? (weight - 0.5) * 20 : 0;
  const distanceCharge = distance > 500 ? 30 : 0;
  return roundTo(baseRate + weightCharge + distanceCharge);
}

function isPositive(value) {
  return typeof value === 'number' && isFinite(value) && value > 0;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function parseAmount(value) {
  const parsed = parseFloat(String(value).replace(/[^0-9.-]/g, ''));
  return isNaN(parsed) ? 0 : roundTo(parsed);
}

module.exports = {
  roundTo,
  formatCurrency,
  formatNumber,
  calcDiscountPercent,
  applyDiscount,
  calcTax,
  calcCommission,
  calcShipping,
  isPositive,
  clamp,
  parseAmount,
};
