'use strict';

const logger = require('../config/logger');

const VENDOR_EVENTS = {
  REGISTERED: 'vendor:registered',
  APPROVED: 'vendor:approved',
  REJECTED: 'vendor:rejected',
  SUSPENDED: 'vendor:suspended',
  REACTIVATED: 'vendor:reactivated',
  KYC_SUBMITTED: 'vendor:kyc_submitted',
  KYC_APPROVED: 'vendor:kyc_approved',
  KYC_REJECTED: 'vendor:kyc_rejected',
  PRODUCT_APPROVED: 'vendor:product_approved',
  PRODUCT_REJECTED: 'vendor:product_rejected',
  LOW_STOCK: 'vendor:low_stock',
  WITHDRAWAL_PROCESSED: 'vendor:withdrawal_processed',
  NEW_ORDER: 'vendor:new_order',
};

module.exports = function registerVendorEvents(emitter) {
  emitter.on(VENDOR_EVENTS.APPROVED, async ({ vendor, user }) => {
    logger.info(`Vendor approved: ${vendor.storeName}`);
    try {
      const emailService = require('../services/email.service');
      const notifService = require('../modules/notifications/notifications.service');

      await Promise.allSettled([
        emailService.sendVendorApprovalEmail(user.email, {
          firstName: user.firstName,
          storeName: vendor.storeName,
        }),
        notifService.create({
          userId: user._id,
          type: 'vendor_approved',
          title: 'Vendor Account Approved',
          message: `Congratulations! Your store "${vendor.storeName}" has been approved. Start adding products!`,
          data: { vendorId: vendor._id },
        }),
      ]);
    } catch (err) {
      logger.error('vendor:approved handler error:', err);
    }
  });

  emitter.on(VENDOR_EVENTS.REJECTED, async ({ vendor, user, reason }) => {
    logger.info(`Vendor rejected: ${vendor.storeName}, reason: ${reason}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: user._id,
        type: 'vendor_rejected',
        title: 'Vendor Application Rejected',
        message: `Your vendor application was rejected. ${reason ? `Reason: ${reason}` : 'Please contact support for more info.'}`,
        data: { vendorId: vendor._id, reason },
      });
    } catch (err) {
      logger.error('vendor:rejected handler error:', err);
    }
  });

  emitter.on(VENDOR_EVENTS.SUSPENDED, async ({ vendor, user, reason }) => {
    logger.warn(`Vendor suspended: ${vendor.storeName}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: user._id,
        type: 'vendor_suspended',
        title: 'Account Suspended',
        message: `Your vendor account has been suspended. ${reason || 'Please contact support.'}`,
        data: { vendorId: vendor._id },
      });
    } catch (err) {
      logger.error('vendor:suspended handler error:', err);
    }
  });

  emitter.on(VENDOR_EVENTS.PRODUCT_APPROVED, async ({ product, vendorUserId }) => {
    logger.info(`Product approved: ${product.title}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: vendorUserId,
        type: 'product_approved',
        title: 'Product Approved',
        message: `Your product "${product.title}" has been approved and is now live.`,
        data: { productId: product._id },
      });
    } catch (err) {
      logger.error('vendor:product_approved handler error:', err);
    }
  });

  emitter.on(VENDOR_EVENTS.PRODUCT_REJECTED, async ({ product, vendorUserId, reason }) => {
    logger.info(`Product rejected: ${product.title}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: vendorUserId,
        type: 'product_rejected',
        title: 'Product Rejected',
        message: `Your product "${product.title}" was rejected. ${reason || ''}`,
        data: { productId: product._id, reason },
      });
    } catch (err) {
      logger.error('vendor:product_rejected handler error:', err);
    }
  });

  emitter.on(VENDOR_EVENTS.LOW_STOCK, async ({ product, vendorUserId, stock }) => {
    logger.warn(`Low stock alert: ${product.title} (${stock} remaining)`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: vendorUserId,
        type: 'low_stock_alert',
        title: 'Low Stock Alert',
        message: `"${product.title}" is running low on stock (${stock} units remaining).`,
        data: { productId: product._id, stock },
      });
    } catch (err) {
      logger.error('vendor:low_stock handler error:', err);
    }
  });

  emitter.on(VENDOR_EVENTS.WITHDRAWAL_PROCESSED, async ({ withdrawal, vendorUserId }) => {
    logger.info(`Withdrawal processed: ₹${withdrawal.amount} for vendor user ${vendorUserId}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: vendorUserId,
        type: 'withdrawal_processed',
        title: 'Withdrawal Processed',
        message: `Your withdrawal request of ₹${withdrawal.amount} has been processed.`,
        data: { withdrawalId: withdrawal._id, amount: withdrawal.amount },
      });
    } catch (err) {
      logger.error('vendor:withdrawal_processed handler error:', err);
    }
  });

  emitter.on(VENDOR_EVENTS.NEW_ORDER, async ({ order, vendorUserId }) => {
    logger.info(`New order for vendor: ${order.orderNumber}`);
    try {
      const notifService = require('../modules/notifications/notifications.service');
      await notifService.create({
        userId: vendorUserId,
        type: 'new_order',
        title: 'New Order Received',
        message: `You have a new order #${order.orderNumber}.`,
        data: { orderId: order._id, orderNumber: order.orderNumber },
      });
    } catch (err) {
      logger.error('vendor:new_order handler error:', err);
    }
  });
};

module.exports.VENDOR_EVENTS = VENDOR_EVENTS;
