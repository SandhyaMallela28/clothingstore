'use strict';

const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success, paginated } = require('../../helpers/response.helper');
const User = require('../users/users.model');
const Order = require('../orders/orders.model');
const Product = require('../products/products.model');
const Vendor = require('../vendors/vendors.model');

// Admin overview stats
router.get('/stats/overview', authenticate, authorize('admin', 'super_admin'), async (req, res) => {
  const [users, vendors, products, orders] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Vendor.countDocuments({ isDeleted: false }),
    Product.countDocuments({ isDeleted: false }),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } }]),
  ]);
  success(res, { users, vendors, products, orders });
});

// Pending approvals
router.get('/pending/vendors', authenticate, authorize('admin', 'super_admin'), async (req, res) => {
  const vendors = await Vendor.find({ status: 'pending' }).populate('user', 'firstName lastName email').sort({ createdAt: -1 });
  success(res, vendors);
});

router.get('/pending/products', authenticate, authorize('admin', 'super_admin'), async (req, res) => {
  const products = await Product.find({ status: 'pending_review', isDeleted: false })
    .populate('vendor', 'storeName')
    .populate('category', 'name')
    .sort({ createdAt: -1 });
  success(res, products);
});

module.exports = router;
