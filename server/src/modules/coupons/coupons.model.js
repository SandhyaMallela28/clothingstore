'use strict';

const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, trim: true },
    type: { type: String, enum: ['percentage', 'fixed', 'free_shipping', 'buy_x_get_y'], required: true },
    value: { type: Number, required: true, min: 0 },
    maxDiscount: { type: Number },
    minOrderAmount: { type: Number, default: 0 },
    maxUsage: { type: Number, default: null },
    maxUsagePerUser: { type: Number, default: 1 },
    usageCount: { type: Number, default: 0 },
    usedBy: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, usedAt: Date, orderId: mongoose.Schema.Types.ObjectId }],
    validFrom: { type: Date, required: true },
    validUntil: { type: Date, required: true },
    isActive: { type: Boolean, default: true, index: true },
    applicableCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    applicableProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    applicableVendors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' }],
    excludedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  },
  { timestamps: true }
);

couponSchema.index({ code: 1 });
couponSchema.index({ validFrom: 1, validUntil: 1, isActive: 1 });

module.exports = mongoose.model('Coupon', couponSchema);
