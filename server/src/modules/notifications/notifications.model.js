'use strict';

const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['order_placed', 'order_confirmed', 'order_shipped', 'order_delivered', 'order_cancelled',
        'payment_success', 'payment_failed', 'refund_initiated', 'refund_completed',
        'product_approved', 'product_rejected', 'new_review', 'low_stock',
        'wallet_credit', 'wallet_debit', 'coupon_expiry', 'vendor_approved', 'vendor_rejected',
        'kyc_update', 'support_reply', 'promotional'],
      required: true,
    },
    title: { type: String, required: true },
    body: { type: String, required: true },
    data: { type: Map, of: String },
    isRead: { type: Boolean, default: false, index: true },
    readAt: Date,
    channel: [{ type: String, enum: ['in_app', 'email', 'sms', 'push', 'whatsapp'] }],
    imageUrl: String,
    actionUrl: String,
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

module.exports = mongoose.model('Notification', notificationSchema);
