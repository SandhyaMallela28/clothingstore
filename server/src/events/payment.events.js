'use strict';

const logger = require('../config/logger');

const PAYMENT_EVENTS = {
  SUCCESS: 'payment:success',
  FAILED: 'payment:failed',
  REFUND_INITIATED: 'payment:refund_initiated',
  REFUND_COMPLETED: 'payment:refund_completed',
  REFUND_FAILED: 'payment:refund_failed',
  WEBHOOK_RECEIVED: 'payment:webhook_received',
  WALLET_CREDITED: 'payment:wallet_credited',
  WALLET_DEBITED: 'payment:wallet_debited',
};

module.exports = function registerPaymentEvents(emitter) {
  emitter.on(PAYMENT_EVENTS.SUCCESS, async ({ payment, user, order }) => {
    logger.info(`Payment success: ${payment._id}, order: ${order?.orderNumber}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: user._id,
        type: 'payment_success',
        title: 'Payment Successful',
        message: `Payment of ₹${payment.amount} received for order #${order?.orderNumber}.`,
        data: { paymentId: payment._id, orderId: order?._id },
      });
    } catch (err) {
      logger.error('payment:success handler error:', err);
    }
  });

  emitter.on(PAYMENT_EVENTS.FAILED, async ({ payment, user, reason }) => {
    logger.warn(`Payment failed: ${payment?._id}, reason: ${reason}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: user._id,
        type: 'payment_failed',
        title: 'Payment Failed',
        message: `Your payment could not be processed. ${reason || 'Please try again.'}`,
        data: { reason },
      });
    } catch (err) {
      logger.error('payment:failed handler error:', err);
    }
  });

  emitter.on(PAYMENT_EVENTS.REFUND_COMPLETED, async ({ refund, user }) => {
    logger.info(`Refund completed: ₹${refund.amount} to user ${user._id}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: user._id,
        type: 'refund_completed',
        title: 'Refund Completed',
        message: `₹${refund.amount} has been refunded to your ${refund.destination || 'original payment method'}.`,
        data: { refundId: refund._id, amount: refund.amount },
      });
    } catch (err) {
      logger.error('payment:refund_completed handler error:', err);
    }
  });

  emitter.on(PAYMENT_EVENTS.WALLET_CREDITED, async ({ userId, amount, description }) => {
    logger.info(`Wallet credited: ₹${amount} to user ${userId}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId,
        type: 'wallet_credited',
        title: 'Wallet Credited',
        message: `₹${amount} has been added to your wallet. ${description || ''}`,
        data: { amount, description },
      });
    } catch (err) {
      logger.error('payment:wallet_credited handler error:', err);
    }
  });

  emitter.on(PAYMENT_EVENTS.WALLET_DEBITED, async ({ userId, amount, description }) => {
    logger.info(`Wallet debited: ₹${amount} from user ${userId}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId,
        type: 'wallet_debited',
        title: 'Wallet Debited',
        message: `₹${amount} has been deducted from your wallet. ${description || ''}`,
        data: { amount, description },
      });
    } catch (err) {
      logger.error('payment:wallet_debited handler error:', err);
    }
  });
};

module.exports.PAYMENT_EVENTS = PAYMENT_EVENTS;
