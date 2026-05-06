'use strict';

const Payment = require('./payments.model');
const Order = require('../orders/orders.model');
const {
  captureRazorpayPayment, verifyRazorpaySignature, createRazorpayRefund,
  createStripeRefund, verifyStripeWebhook, confirmStripePayment,
} = require('../../services/payment.service');
const { NotFoundError, PaymentError } = require('../../middleware/error.middleware');
const { addToWallet } = require('../wallets/wallets.service');
const logger = require('../../config/logger');

async function verifyAndCaptureRazorpay({ orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  const isValid = verifyRazorpaySignature({ orderId: razorpayOrderId, paymentId: razorpayPaymentId, signature: razorpaySignature });
  if (!isValid) throw new PaymentError('Payment signature verification failed');

  const order = await Order.findById(orderId);
  if (!order) throw new NotFoundError('Order');

  const payment = await Payment.create({
    order: orderId,
    user: order.user,
    gateway: 'razorpay',
    gatewayOrderId: razorpayOrderId,
    gatewayPaymentId: razorpayPaymentId,
    amount: order.totalAmount,
    status: 'paid',
    webhookVerified: true,
    paidAt: new Date(),
  });

  const { confirmPayment } = require('../orders/orders.service');
  await confirmPayment(orderId, {
    razorpayOrderId,
    razorpayPaymentId,
    paidAt: new Date(),
  });

  logger.info('Razorpay payment captured', { orderId, paymentId: razorpayPaymentId });
  return payment;
}

async function handleStripeWebhook(rawBody, signature) {
  const event = verifyStripeWebhook(rawBody, signature);

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    const orderId = intent.metadata?.orderId;
    if (orderId) {
      const order = await Order.findById(orderId);
      if (order && order.paymentStatus !== 'paid') {
        await Payment.findOneAndUpdate(
          { 'metadata.stripePaymentIntentId': intent.id },
          { status: 'paid', webhookVerified: true, paidAt: new Date() },
          { upsert: true }
        );
        const { confirmPayment } = require('../orders/orders.service');
        await confirmPayment(orderId, { stripePaymentIntentId: intent.id });
      }
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    const intent = event.data.object;
    const orderId = intent.metadata?.orderId;
    if (orderId) {
      await Order.findByIdAndUpdate(orderId, { paymentStatus: 'failed', 'paymentDetails.failureReason': intent.last_payment_error?.message });
      await Payment.findOneAndUpdate(
        { 'metadata.stripePaymentIntentId': intent.id },
        { status: 'failed', failureReason: intent.last_payment_error?.message }
      );
    }
  }

  return { received: true };
}

async function initiateRefund(orderId, amount, reason, session) {
  const order = await Order.findById(orderId).session(session || null);
  if (!order) throw new NotFoundError('Order');

  const payment = await Payment.findOne({ order: orderId, status: 'paid' });
  if (!payment) throw new PaymentError('No completed payment found for this order');

  let refundResult;
  if (payment.gateway === 'razorpay') {
    refundResult = await createRazorpayRefund(payment.gatewayPaymentId, amount, { reason });
  } else if (payment.gateway === 'stripe') {
    refundResult = await createStripeRefund(payment.gatewayPaymentId, amount);
  } else if (payment.gateway === 'wallet') {
    await addToWallet(order.user, amount, 'Refund for order ' + order.orderNumber);
    refundResult = { id: 'wallet-refund-' + Date.now() };
  }

  payment.refundedAmount = (payment.refundedAmount || 0) + amount;
  payment.status = payment.refundedAmount >= payment.amount ? 'refunded' : 'partially_refunded';
  payment.refundedAt = new Date();
  payment.gatewayRefundId = refundResult?.id;
  await payment.save({ session });

  logger.info('Refund initiated', { orderId, amount, gateway: payment.gateway });
  return payment;
}

async function getPaymentByOrder(orderId) {
  return Payment.findOne({ order: orderId }).sort({ createdAt: -1 });
}

async function getPayments(query = {}) {
  const { getPagination, buildPaginatedResult } = require('../../helpers/pagination.helper');
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.gateway) filter.gateway = query.gateway;

  const [docs, total] = await Promise.all([
    Payment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)
      .populate('order', 'orderNumber totalAmount')
      .populate('user', 'firstName lastName email'),
    Payment.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

module.exports = {
  verifyAndCaptureRazorpay,
  handleStripeWebhook,
  initiateRefund,
  getPaymentByOrder,
  getPayments,
};
