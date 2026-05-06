'use strict';

const Razorpay = require('razorpay');
const Stripe = require('stripe');
const crypto = require('crypto');
const { PaymentError } = require('../middleware/error.middleware');
const logger = require('../config/logger');

let razorpay = null;
let stripe = null;

function getRazorpay() {
  if (!razorpay) {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpay;
}

function getStripe() {
  if (!stripe) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' });
  }
  return stripe;
}

// ── Razorpay ─────────────────────────────────────────────────

async function createRazorpayOrder({ amount, currency = 'INR', receipt, notes = {} }) {
  const rp = getRazorpay();
  const order = await rp.orders.create({
    amount: Math.round(amount * 100),
    currency,
    receipt,
    notes,
  });
  logger.info('Razorpay order created', { orderId: order.id, amount });
  return order;
}

function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');
  return expected === signature;
}

async function captureRazorpayPayment(paymentId, amount, currency = 'INR') {
  const rp = getRazorpay();
  return rp.payments.capture(paymentId, Math.round(amount * 100), currency);
}

async function createRazorpayRefund(paymentId, amount, notes = {}) {
  const rp = getRazorpay();
  return rp.payments.refund(paymentId, {
    amount: Math.round(amount * 100),
    notes,
  });
}

// ── Stripe ───────────────────────────────────────────────────

async function createStripePaymentIntent({ amount, currency = 'inr', metadata = {} }) {
  const s = getStripe();
  const intent = await s.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency: currency.toLowerCase(),
    metadata,
    automatic_payment_methods: { enabled: true },
  });
  logger.info('Stripe PaymentIntent created', { intentId: intent.id, amount });
  return intent;
}

async function confirmStripePayment(paymentIntentId) {
  const s = getStripe();
  return s.paymentIntents.retrieve(paymentIntentId);
}

async function createStripeRefund(paymentIntentId, amount) {
  const s = getStripe();
  return s.refunds.create({
    payment_intent: paymentIntentId,
    amount: amount ? Math.round(amount * 100) : undefined,
  });
}

function verifyStripeWebhook(rawBody, signature) {
  const s = getStripe();
  try {
    return s.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    throw new PaymentError(`Stripe webhook verification failed: ${err.message}`);
  }
}

module.exports = {
  createRazorpayOrder,
  verifyRazorpaySignature,
  captureRazorpayPayment,
  createRazorpayRefund,
  createStripePaymentIntent,
  confirmStripePayment,
  createStripeRefund,
  verifyStripeWebhook,
};
