'use strict';

const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const analyticsService = require('../analytics/analytics.service');
const Order = require('../orders/orders.model');
const User = require('../users/users.model');
const Product = require('../products/products.model');
const Vendor = require('../vendors/vendors.model');
const { success } = require('../../helpers/response.helper');

router.get('/admin', authenticate, authorize('admin', 'super_admin'), async (req, res) => {
  const [stats, analytics] = await Promise.all([
    Promise.all([
      Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'processing'] } }),
      Order.countDocuments({ paymentStatus: 'paid', createdAt: { $gte: new Date(new Date().setDate(1)) } }),
      User.countDocuments({ isDeleted: false, role: 'customer' }),
      Vendor.countDocuments({ status: 'pending' }),
      Product.countDocuments({ status: 'pending_review' }),
    ]),
    analyticsService.getDashboardStats(req.query.period || '30d'),
  ]);

  success(res, {
    pendingOrders: stats[0],
    monthlyOrders: stats[1],
    totalCustomers: stats[2],
    pendingVendors: stats[3],
    pendingProducts: stats[4],
    ...analytics,
  });
});

router.get('/vendor', authenticate, authorize('vendor'), async (req, res) => {
  const vendor = await require('../vendors/vendors.service').getVendorByUserId(req.user.id);
  const analytics = await analyticsService.getVendorAnalytics(vendor._id, req.query.period || '30d');

  const [pendingOrders, totalProducts] = await Promise.all([
    Order.countDocuments({ 'items.vendor': vendor._id, 'items.status': 'pending' }),
    Product.countDocuments({ vendor: vendor._id, isDeleted: false }),
  ]);

  success(res, { vendor, pendingOrders, totalProducts, walletBalance: vendor.walletBalance, ...analytics });
});

module.exports = router;
