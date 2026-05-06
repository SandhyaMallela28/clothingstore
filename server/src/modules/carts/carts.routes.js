'use strict';

const express = require('express');
const router = express.Router();
const service = require('./carts.service');
const { authenticate } = require('../../middleware/auth.middleware');
const { success, noContent } = require('../../helpers/response.helper');

router.get('/', authenticate, async (req, res) => { success(res, await service.getCart(req.user.id)); });
router.post('/items', authenticate, async (req, res) => { success(res, await service.addToCart(req.user.id, req.body), 'Item added to cart'); });
router.put('/items/:itemId', authenticate, async (req, res) => { success(res, await service.updateCartItem(req.user.id, req.params.itemId, req.body.quantity)); });
router.delete('/items/:itemId', authenticate, async (req, res) => { success(res, await service.removeFromCart(req.user.id, req.params.itemId)); });
router.delete('/', authenticate, async (req, res) => { await service.clearCart(req.user.id); noContent(res); });
router.post('/coupon', authenticate, async (req, res) => { success(res, await service.applyCoupon(req.user.id, req.body.code), 'Coupon applied'); });
router.delete('/coupon', authenticate, async (req, res) => { await service.removeCoupon(req.user.id); noContent(res); });

module.exports = router;
