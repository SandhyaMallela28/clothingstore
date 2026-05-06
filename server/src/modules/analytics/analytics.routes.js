'use strict';

const express = require('express');
const router = express.Router();
const service = require('./analytics.service');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success } = require('../../helpers/response.helper');

router.get('/dashboard', authenticate, authorize('admin', 'super_admin'), async (req, res) => {
  success(res, await service.getDashboardStats(req.query.period));
});

router.get('/vendor', authenticate, authorize('vendor'), async (req, res) => {
  const vendor = await require('../vendors/vendors.service').getVendorByUserId(req.user.id);
  success(res, await service.getVendorAnalytics(vendor._id, req.query.period));
});

module.exports = router;
