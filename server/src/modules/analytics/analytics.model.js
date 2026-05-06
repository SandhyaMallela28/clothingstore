'use strict';

const mongoose = require('mongoose');

const analyticsEventSchema = new mongoose.Schema(
  {
    event: { type: String, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    sessionId: String,
    ip: String,
    device: String,
    browser: String,
    os: String,
    country: String,
    city: String,
    referrer: String,
    value: Number,
    metadata: { type: Map, of: mongoose.Schema.Types.Mixed },
    date: { type: String, index: true },
    hour: Number,
  },
  { timestamps: true }
);

analyticsEventSchema.index({ event: 1, createdAt: -1 });
analyticsEventSchema.index({ date: 1, event: 1 });
analyticsEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

const dailySnapshotSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true },
    revenue: { type: Number, default: 0 },
    orders: { type: Number, default: 0 },
    newUsers: { type: Number, default: 0 },
    activeUsers: { type: Number, default: 0 },
    newVendors: { type: Number, default: 0 },
    pageViews: { type: Number, default: 0 },
    productViews: { type: Number, default: 0 },
    cartAdds: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 },
    avgOrderValue: { type: Number, default: 0 },
    topProducts: [{ productId: mongoose.Schema.Types.ObjectId, views: Number, sales: Number }],
    topCategories: [{ categoryId: mongoose.Schema.Types.ObjectId, sales: Number }],
    topVendors: [{ vendorId: mongoose.Schema.Types.ObjectId, revenue: Number }],
  },
  { timestamps: true }
);

const AnalyticsEvent = mongoose.model('AnalyticsEvent', analyticsEventSchema);
const DailySnapshot = mongoose.model('DailySnapshot', dailySnapshotSchema);

module.exports = { AnalyticsEvent, DailySnapshot };
