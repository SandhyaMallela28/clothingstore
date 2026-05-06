'use strict';

const Coupon = require('./coupons.model');
const { AppError, NotFoundError } = require('../../middleware/error.middleware');
const { getPagination, buildPaginatedResult } = require('../../helpers/pagination.helper');

async function validateCoupon(code, userId, cart) {
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) throw new AppError('Invalid coupon code', 400);

  const now = new Date();
  if (now < coupon.validFrom || now > coupon.validUntil) throw new AppError('Coupon has expired', 400);

  if (coupon.maxUsage && coupon.usageCount >= coupon.maxUsage) throw new AppError('Coupon usage limit reached', 400);

  const userUsages = coupon.usedBy.filter((u) => u.user.toString() === userId.toString()).length;
  if (userUsages >= coupon.maxUsagePerUser) throw new AppError('You have already used this coupon', 400);

  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (subtotal < coupon.minOrderAmount) throw new AppError(`Minimum order amount is ₹${coupon.minOrderAmount}`, 400);

  let discount = 0;
  if (coupon.type === 'percentage') {
    discount = (subtotal * coupon.value) / 100;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  } else if (coupon.type === 'fixed') {
    discount = Math.min(coupon.value, subtotal);
  } else if (coupon.type === 'free_shipping') {
    discount = 0;
  }

  return { coupon, discount: Math.round(discount * 100) / 100 };
}

async function applyCouponToOrder(code, userId, subtotal, session) {
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true }).session(session);
  if (!coupon) return 0;

  let discount = 0;
  if (coupon.type === 'percentage') {
    discount = (subtotal * coupon.value) / 100;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  } else if (coupon.type === 'fixed') {
    discount = Math.min(coupon.value, subtotal);
  }

  coupon.usageCount += 1;
  coupon.usedBy.push({ user: userId, usedAt: new Date() });
  await coupon.save({ session });

  return Math.round(discount * 100) / 100;
}

async function getCoupons(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
  const [docs, total] = await Promise.all([
    Coupon.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Coupon.countDocuments(filter),
  ]);
  return buildPaginatedResult(docs, total, page, limit);
}

async function createCoupon(data, createdBy) {
  return Coupon.create({ ...data, createdBy, code: data.code.toUpperCase() });
}

async function updateCoupon(id, data) {
  const coupon = await Coupon.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!coupon) throw new NotFoundError('Coupon');
  return coupon;
}

async function deleteCoupon(id) {
  await Coupon.findByIdAndDelete(id);
}

module.exports = { validateCoupon, applyCouponToOrder, getCoupons, createCoupon, updateCoupon, deleteCoupon };
