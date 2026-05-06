'use strict';

const mongoose = require('mongoose');
const slugify = require('slugify');
const softDeletePlugin = require('../../plugins/softDelete.plugin');

const vendorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    storeName: { type: String, required: true, trim: true, maxlength: 100 },
    storeSlug: { type: String, unique: true, lowercase: true },
    description: { type: String, trim: true, maxlength: 1000 },
    logo: { type: String },
    logoPublicId: { type: String, select: false },
    coverImage: { type: String },
    coverImagePublicId: { type: String, select: false },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String },
    status: {
      type: String,
      enum: ['pending', 'active', 'suspended', 'rejected', 'deactivated'],
      default: 'pending',
      index: true,
    },
    rejectionReason: String,
    approvedAt: Date,
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    kycStatus: {
      type: String,
      enum: ['not_submitted', 'pending', 'approved', 'rejected'],
      default: 'not_submitted',
    },
    address: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      country: { type: String, default: 'India' },
      pincode: String,
    },
    bankDetails: {
      accountHolderName: { type: String, select: false },
      accountNumber: { type: String, select: false },
      ifscCode: { type: String, select: false },
      bankName: String,
      isVerified: { type: Boolean, default: false },
    },
    commissionRate: { type: Number, default: parseInt(process.env.PLATFORM_COMMISSION_RATE || '10') },
    gstNumber: String,
    panNumber: { type: String, select: false },
    businessType: { type: String, enum: ['individual', 'company', 'partnership', 'llp'], default: 'individual' },
    businessName: String,
    shippingMethods: [{
      name: String,
      carrier: String,
      price: Number,
      estimatedDays: { min: Number, max: Number },
    }],
    returnPolicy: { type: String, maxlength: 2000 },
    returnWindowDays: { type: Number, default: 7 },
    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
    totalProducts: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    walletBalance: { type: Number, default: 0 },
    seo: {
      metaTitle: String,
      metaDescription: String,
    },
    socialLinks: {
      website: String,
      instagram: String,
      facebook: String,
      twitter: String,
    },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    subscriptionPlan: { type: String, enum: ['free', 'basic', 'premium'], default: 'free' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

vendorSchema.plugin(softDeletePlugin);

vendorSchema.pre('save', function (next) {
  if (this.isModified('storeName') || !this.storeSlug) {
    this.storeSlug = slugify(this.storeName, { lower: true, strict: true });
  }
  next();
});

vendorSchema.index({ user: 1 });
vendorSchema.index({ storeSlug: 1 });
vendorSchema.index({ status: 1 });
vendorSchema.index({ storeName: 'text' });

module.exports = mongoose.model('Vendor', vendorSchema);
