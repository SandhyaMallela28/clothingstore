'use strict';

const logger = require('../config/logger');

const ORDER_EVENTS = {
  PLACED: 'order:placed',
  CONFIRMED: 'order:confirmed',
  PROCESSING: 'order:processing',
  PACKED: 'order:packed',
  SHIPPED: 'order:shipped',
  OUT_FOR_DELIVERY: 'order:out_for_delivery',
  DELIVERED: 'order:delivered',
  CANCELLED: 'order:cancelled',
  RETURN_REQUESTED: 'order:return_requested',
  RETURNED: 'order:returned',
  REFUND_INITIATED: 'order:refund_initiated',
  REFUNDED: 'order:refunded',
};

module.exports = function registerOrderEvents(emitter) {
  emitter.on(ORDER_EVENTS.PLACED, async ({ order, user }) => {
    logger.info(`Order placed: ${order.orderNumber} by user ${user._id}`);
    try {
      const emailService = require('../services/email.service');
      const notifService = require('../modules/notifications/notifications.service');

      await Promise.allSettled([
        emailService.sendOrderConfirmationEmail(user.email, { order, user }),
        notifService.create({
          userId: user._id,
          type: 'order_placed',
          title: 'Order Placed Successfully',
          message: `Your order #${order.orderNumber} has been placed.`,
          data: { orderId: order._id, orderNumber: order.orderNumber },
        }),
      ]);
    } catch (err) {
      logger.error('order:placed handler error:', err);
    }
  });

  emitter.on(ORDER_EVENTS.CONFIRMED, async ({ order, user }) => {
    logger.info(`Order confirmed: ${order.orderNumber}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: user._id,
        type: 'order_confirmed',
        title: 'Order Confirmed',
        message: `Your order #${order.orderNumber} has been confirmed and is being processed.`,
        data: { orderId: order._id },
      });
    } catch (err) {
      logger.error('order:confirmed handler error:', err);
    }
  });

  emitter.on(ORDER_EVENTS.SHIPPED, async ({ order, user, trackingNumber }) => {
    logger.info(`Order shipped: ${order.orderNumber}, tracking: ${trackingNumber}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: user._id,
        type: 'order_shipped',
        title: 'Order Shipped',
        message: `Your order #${order.orderNumber} has been shipped. Tracking: ${trackingNumber || 'N/A'}`,
        data: { orderId: order._id, trackingNumber },
      });
    } catch (err) {
      logger.error('order:shipped handler error:', err);
    }
  });

  emitter.on(ORDER_EVENTS.DELIVERED, async ({ order, user }) => {
    logger.info(`Order delivered: ${order.orderNumber}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: user._id,
        type: 'order_delivered',
        title: 'Order Delivered',
        message: `Your order #${order.orderNumber} has been delivered. Enjoy!`,
        data: { orderId: order._id },
      });
    } catch (err) {
      logger.error('order:delivered handler error:', err);
    }
  });

  emitter.on(ORDER_EVENTS.CANCELLED, async ({ order, user, reason }) => {
    logger.info(`Order cancelled: ${order.orderNumber}, reason: ${reason}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: user._id,
        type: 'order_cancelled',
        title: 'Order Cancelled',
        message: `Your order #${order.orderNumber} has been cancelled. ${reason ? `Reason: ${reason}` : ''}`,
        data: { orderId: order._id, reason },
      });
    } catch (err) {
      logger.error('order:cancelled handler error:', err);
    }
  });

  emitter.on(ORDER_EVENTS.REFUNDED, async ({ order, user, amount }) => {
    logger.info(`Refund completed: ${order.orderNumber}, amount: ${amount}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: user._id,
        type: 'refund_completed',
        title: 'Refund Completed',
        message: `₹${amount} has been refunded for order #${order.orderNumber}.`,
        data: { orderId: order._id, amount },
      });
    } catch (err) {
      logger.error('order:refunded handler error:', err);
    }
  });
};

module.exports.ORDER_EVENTS = ORDER_EVENTS;
