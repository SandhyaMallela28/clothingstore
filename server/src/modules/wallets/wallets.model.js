'use strict';

const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['credit', 'debit'], required: true },
  amount: { type: Number, required: true, min: 0 },
  balance: { type: Number, required: true },
  description: { type: String, required: true },
  reference: String,
  referenceType: { type: String, enum: ['order', 'refund', 'withdrawal', 'loyalty', 'referral', 'manual'] },
  referenceId: mongoose.Schema.Types.ObjectId,
  status: { type: String, enum: ['pending', 'completed', 'failed', 'reversed'], default: 'completed' },
  createdAt: { type: Date, default: Date.now },
}, { _id: true });

const walletSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', sparse: true },
    balance: { type: Number, default: 0, min: 0 },
    totalCredited: { type: Number, default: 0 },
    totalDebited: { type: Number, default: 0 },
    transactions: [transactionSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

walletSchema.index({ user: 1 });
walletSchema.index({ vendor: 1 }, { sparse: true });

module.exports = mongoose.model('Wallet', walletSchema);
