'use strict';

const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    gateway: { type: String, enum: ['razorpay', 'stripe', 'wallet', 'cod'], required: true },
    gatewayOrderId: { type: String, sparse: true },
    gatewayPaymentId: { type: String, sparse: true },
    gatewayRefundId: String,
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['initiated', 'pending', 'paid', 'failed', 'refunded', 'partially_refunded', 'cancelled'],
      default: 'initiated',
      index: true,
    },
    type: { type: String, enum: ['payment', 'refund'], default: 'payment' },
    failureReason: String,
    metadata: { type: Map, of: String },
    refundedAmount: { type: Number, default: 0 },
    webhookVerified: { type: Boolean, default: false },
    paidAt: Date,
    refundedAt: Date,
    attempts: { type: Number, default: 1 },
    lastAttemptAt: Date,
  },
  { timestamps: true }
);

paymentSchema.index({ gateway: 1, gatewayPaymentId: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
