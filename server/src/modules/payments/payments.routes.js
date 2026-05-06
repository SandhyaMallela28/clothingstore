'use strict';

const express = require('express');
const router = express.Router();
const service = require('./payments.service');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success, paginated } = require('../../helpers/response.helper');

router.post('/verify/razorpay', authenticate, async (req, res) => {
  success(res, await service.verifyAndCaptureRazorpay(req.body), 'Payment verified');
});

router.post('/webhook/razorpay', express.raw({ type: 'application/json' }), async (req, res) => {
  res.json({ received: true });
});

router.post('/webhook/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const result = await service.handleStripeWebhook(req.body, req.headers['stripe-signature']);
  res.json(result);
});

router.get('/order/:orderId', authenticate, async (req, res) => {
  success(res, await service.getPaymentByOrder(req.params.orderId));
});

router.post('/refund/:orderId', authenticate, authorize('admin', 'super_admin'), async (req, res) => {
  success(res, await service.initiateRefund(req.params.orderId, req.body.amount, req.body.reason), 'Refund initiated');
});

router.get('/', authenticate, authorize('admin', 'super_admin'), async (req, res) => {
  paginated(res, await service.getPayments(req.query));
});

module.exports = router;
