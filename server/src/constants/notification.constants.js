'use strict';

const NOTIFICATION_TYPE = {
  ORDER_PLACED: 'order_placed',
  ORDER_CONFIRMED: 'order_confirmed',
  ORDER_SHIPPED: 'order_shipped',
  ORDER_DELIVERED: 'order_delivered',
  ORDER_CANCELLED: 'order_cancelled',
  RETURN_REQUESTED: 'return_requested',
  RETURN_APPROVED: 'return_approved',
  REFUND_INITIATED: 'refund_initiated',
  REFUND_COMPLETED: 'refund_completed',
  PAYMENT_FAILED: 'payment_failed',
  REVIEW_APPROVED: 'review_approved',
  WISHLIST_PRICE_DROP: 'wishlist_price_drop',
  WISHLIST_BACK_IN_STOCK: 'wishlist_back_in_stock',
  COUPON_EXPIRING: 'coupon_expiring',
  WALLET_CREDITED: 'wallet_credited',
  WALLET_DEBITED: 'wallet_debited',
  VENDOR_APPROVED: 'vendor_approved',
  VENDOR_SUSPENDED: 'vendor_suspended',
  PRODUCT_APPROVED: 'product_approved',
  PRODUCT_REJECTED: 'product_rejected',
  LOW_STOCK_ALERT: 'low_stock_alert',
  NEW_REVIEW: 'new_review',
  NEW_ORDER: 'new_order',
  WITHDRAWAL_PROCESSED: 'withdrawal_processed',
  PROMOTIONAL: 'promotional',
  SYSTEM: 'system',
};

const NOTIFICATION_CHANNEL = {
  IN_APP: 'in_app',
  EMAIL: 'email',
  SMS: 'sms',
  PUSH: 'push',
  WHATSAPP: 'whatsapp',
};

const NOTIFICATION_PRIORITY = {
  LOW: 'low',
  NORMAL: 'normal',
  HIGH: 'high',
  URGENT: 'urgent',
};

module.exports = { NOTIFICATION_TYPE, NOTIFICATION_CHANNEL, NOTIFICATION_PRIORITY };
