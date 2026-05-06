'use strict';

const mongoose = require('mongoose');
const softDeletePlugin = require('../../plugins/softDelete.plugin');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, sparse: true, trim: true },
    password: { type: String, select: false },
    avatar: { type: String, default: null },
    avatarPublicId: { type: String, select: false },
    role: {
      type: String,
      enum: ['super_admin', 'admin', 'vendor', 'customer', 'support', 'manager'],
      default: 'customer',
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    isLocked: { type: Boolean, default: false, select: false },
    lockedAt: { type: Date, select: false },
    loginAttempts: { type: Number, default: 0, select: false },
    lastLoginAt: { type: Date },
    lastLoginIp: { type: String, select: false },
    googleId: { type: String, sparse: true },
    preferences: {
      language: { type: String, default: 'en' },
      currency: { type: String, default: process.env.DEFAULT_CURRENCY || 'INR' },
      notifications: {
        email: { type: Boolean, default: true },
        sms: { type: Boolean, default: true },
        push: { type: Boolean, default: true },
      },
    },
    loyaltyPoints: { type: Number, default: 0 },
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    kycStatus: {
      type: String,
      enum: ['not_submitted', 'pending', 'approved', 'rejected'],
      default: 'not_submitted',
    },
    metadata: { type: Map, of: String },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema.plugin(softDeletePlugin);

userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.index({ email: 1 });
userSchema.index({ phone: 1 }, { sparse: true });
userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model('User', userSchema);
