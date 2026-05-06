'use strict';

const express = require('express');
const router = express.Router();
const service = require('./coupons.service');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success, created, paginated, noContent } = require('../../helpers/response.helper');

router.post('/validate', authenticate, async (req, res) => {
  const Cart = require('../carts/carts.model');
  const cart = await Cart.findOne({ user: req.user.id });
  const result = await service.validateCoupon(req.body.code, req.user.id, cart || { items: [] });
  success(res, { discount: result.discount }, 'Coupon valid');
});

router.get('/', authenticate, authorize('admin', 'super_admin'), async (req, res) => { paginated(res, await service.getCoupons(req.query)); });
router.post('/', authenticate, authorize('admin', 'super_admin', 'vendor'), async (req, res) => { created(res, await service.createCoupon(req.body, req.user.id), 'Coupon created'); });
router.put('/:id', authenticate, authorize('admin', 'super_admin'), async (req, res) => { success(res, await service.updateCoupon(req.params.id, req.body)); });
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), async (req, res) => { await service.deleteCoupon(req.params.id); noContent(res); });

module.exports = router;
