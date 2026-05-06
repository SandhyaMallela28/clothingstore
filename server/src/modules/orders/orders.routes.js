'use strict';

const express = require('express');
const router = express.Router();
const service = require('./orders.service');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success, created, paginated } = require('../../helpers/response.helper');

// Customer
router.post('/', authenticate, async (req, res) => {
  const data = await service.createOrder(req.user.id, { ...req.body, email: req.user.email });
  created(res, data, 'Order placed successfully');
});
router.get('/', authenticate, async (req, res) => { paginated(res, await service.getOrders(req.user.id, req.query)); });
router.get('/:id', authenticate, async (req, res) => { success(res, await service.getOrderById(req.params.id, req.user.id, req.user.role)); });
router.post('/:id/cancel', authenticate, async (req, res) => { success(res, await service.cancelOrder(req.params.id, req.user.id, req.body.reason), 'Order cancelled'); });

// Vendor
router.get('/vendor/all', authenticate, authorize('vendor'), async (req, res) => {
  const vendor = await require('../vendors/vendors.service').getVendorByUserId(req.user.id);
  paginated(res, await service.getVendorOrders(vendor._id, req.query));
});
router.patch('/vendor/:orderId/items/:itemId/status', authenticate, authorize('vendor', 'admin'), async (req, res) => {
  success(res, await service.updateOrderItemStatus(req.params.orderId, req.params.itemId, req.body.status, req.body.note, req.user.id));
});

// Admin
router.get('/admin/all', authenticate, authorize('admin', 'super_admin'), async (req, res) => { paginated(res, await service.getAllOrders(req.query)); });

module.exports = router;
