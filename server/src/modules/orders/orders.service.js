'use strict';

const mongoose = require('mongoose');
const Order = require('./orders.model');
const Product = require('../products/products.model');
const Vendor = require('../vendors/vendors.model');
const { NotFoundError, AppError } = require('../../middleware/error.middleware');
const { createRazorpayOrder, createStripePaymentIntent } = require('../../services/payment.service');
const { clearCart } = require('../carts/carts.service');
const { addInvoiceJob, addNotificationJob, addEmailJob } = require('../../queues');
const { broadcastOrderUpdate } = require('../../sockets');
const { getPagination, buildPaginatedResult } = require('../../helpers/pagination.helper');
const logger = require('../../config/logger');

const GST_RATE = parseFloat(process.env.GST_RATE || '18') / 100;
const COMMISSION_RATE = parseFloat(process.env.PLATFORM_COMMISSION_RATE || '10') / 100;

async function createOrder(userId, orderData) {
  const { items, shippingAddress, billingAddress, paymentMethod, couponCode, walletUsed = 0, notes } = orderData;

  if (!items?.length) throw new AppError('Order must have at least one item', 400);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      if (!product || product.isDeleted || product.status !== 'approved') {
        throw new AppError(`Product ${item.productId} is not available`, 400);
      }

      let unitPrice = product.price;
      let variantId;

      if (item.variantId) {
        const variant = product.variants.id(item.variantId);
        if (!variant || !variant.isActive) throw new AppError('Product variant not available', 400);
        unitPrice = variant.price;
        variantId = item.variantId;
      }

      if (product.trackInventory) {
        const available = product.stock - product.reservedStock;
        if (available < item.quantity && !product.allowBackorder) {
          throw new AppError(`Insufficient stock for ${product.title}`, 400);
        }
        await Product.findByIdAndUpdate(
          product._id,
          { $inc: { reservedStock: item.quantity } },
          { session }
        );
      }

      const vendor = await Vendor.findById(product.vendor);
      const commissionRate = vendor?.commissionRate ? vendor.commissionRate / 100 : COMMISSION_RATE;
      const taxRate = GST_RATE;
      const taxAmount = unitPrice * item.quantity * taxRate;
      const totalPrice = unitPrice * item.quantity + taxAmount;
      const platformFee = totalPrice * commissionRate;
      const vendorCommission = totalPrice - platformFee;

      orderItems.push({
        product: product._id,
        vendor: product.vendor,
        variantId,
        name: product.title,
        sku: item.variantId ? product.variants.id(item.variantId)?.sku : product.sku,
        image: product.images?.[0]?.url,
        attributes: item.attributes || {},
        quantity: item.quantity,
        unitPrice,
        totalPrice,
        taxAmount,
        taxRate,
        vendorCommission,
        platformFee,
        statusHistory: [{ status: 'pending', timestamp: new Date() }],
      });

      subtotal += unitPrice * item.quantity;
    }

    const taxAmount = orderItems.reduce((sum, i) => sum + i.taxAmount, 0);
    const shippingCost = 0;
    let couponDiscount = 0;

    if (couponCode) {
      const { applyCouponToOrder } = require('../coupons/coupons.service');
      couponDiscount = await applyCouponToOrder(couponCode, userId, subtotal, session);
    }

    const totalAmount = Math.max(0, subtotal + taxAmount + shippingCost - couponDiscount - walletUsed);

    const order = await Order.create([{
      user: userId,
      items: orderItems,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      paymentMethod,
      subtotal,
      taxAmount,
      shippingCost,
      discount: couponDiscount,
      walletUsed,
      totalAmount,
      couponCode,
      couponDiscount,
      notes,
      statusHistory: [{ status: 'pending', timestamp: new Date() }],
    }], { session });

    let paymentData = {};
    if (paymentMethod === 'razorpay') {
      const rpOrder = await createRazorpayOrder({
        amount: totalAmount,
        receipt: order[0].orderNumber,
        notes: { orderId: order[0]._id.toString() },
      });
      paymentData = { razorpayOrderId: rpOrder.id, amount: totalAmount };
    } else if (paymentMethod === 'stripe') {
      const intent = await createStripePaymentIntent({
        amount: totalAmount,
        metadata: { orderId: order[0]._id.toString() },
      });
      paymentData = { clientSecret: intent.client_secret, amount: totalAmount };
    }

    await session.commitTransaction();

    clearCart(userId).catch(() => {});
    addInvoiceJob({ orderId: order[0]._id }).catch(() => {});
    addNotificationJob({ userId, type: 'order_placed', data: { orderNumber: order[0].orderNumber } }).catch(() => {});
    addEmailJob({
      to: orderData.email,
      subject: `Order ${order[0].orderNumber} Placed`,
      template: 'order-confirmation',
      variables: { order: order[0] },
    }).catch(() => {});

    return { order: order[0], paymentData };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

async function confirmPayment(orderId, paymentDetails) {
  const order = await Order.findById(orderId);
  if (!order) throw new NotFoundError('Order');

  order.paymentStatus = 'paid';
  order.paymentDetails = { ...order.paymentDetails, ...paymentDetails, paidAt: new Date() };
  order.status = 'confirmed';
  order.statusHistory.push({ status: 'confirmed', timestamp: new Date() });

  for (const item of order.items) {
    item.status = 'confirmed';
    item.statusHistory.push({ status: 'confirmed', timestamp: new Date() });
    await Product.findByIdAndUpdate(item.product, { $inc: { reservedStock: -item.quantity, stock: -item.quantity, salesCount: item.quantity } });
  }

  await order.save();
  broadcastOrderUpdate(orderId, { status: 'confirmed', paymentStatus: 'paid' });
  return order;
}

async function getOrders(userId, query) {
  const { page, limit, skip } = getPagination(query);
  const filter = { user: userId };
  if (query.status) filter.status = query.status;

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 }).skip(skip).limit(limit)
      .populate('items.product', 'title slug images')
      .populate('items.vendor', 'storeName storeSlug'),
    Order.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

async function getOrderById(id, userId, role) {
  const filter = { _id: id };
  if (role === 'customer') filter.user = userId;

  const order = await Order.findOne(filter)
    .populate('user', 'firstName lastName email phone')
    .populate('items.product', 'title slug images')
    .populate('items.vendor', 'storeName storeSlug logo');
  if (!order) throw new NotFoundError('Order');
  return order;
}

async function updateOrderItemStatus(orderId, itemId, status, note, updatedBy) {
  const order = await Order.findById(orderId);
  if (!order) throw new NotFoundError('Order');

  const item = order.items.id(itemId);
  if (!item) throw new NotFoundError('Order item');

  item.status = status;
  item.statusHistory.push({ status, note, updatedBy, timestamp: new Date() });

  if (status === 'shipped') {
    item.tracking = { ...item.tracking, shippedAt: new Date() };
  } else if (status === 'delivered') {
    item.tracking = { ...item.tracking, deliveredAt: new Date() };
  }

  const allDelivered = order.items.every((i) => i.status === 'delivered');
  const allCancelled = order.items.every((i) => ['cancelled', 'returned', 'refunded'].includes(i.status));
  if (allDelivered) order.status = 'delivered';
  else if (allCancelled) order.status = 'cancelled';

  if (order.status !== order.statusHistory[order.statusHistory.length - 1]?.status) {
    order.statusHistory.push({ status: order.status, timestamp: new Date(), updatedBy });
  }

  await order.save();
  broadcastOrderUpdate(orderId, { itemId, status });
  return order;
}

async function cancelOrder(orderId, userId, reason) {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new NotFoundError('Order');

  const cancellableStatuses = ['pending', 'confirmed'];
  if (!cancellableStatuses.includes(order.status)) {
    throw new AppError('Order cannot be cancelled at this stage', 400);
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    for (const item of order.items) {
      if (['pending', 'confirmed'].includes(item.status)) {
        item.status = 'cancelled';
        item.cancelledAt = new Date();
        item.cancelReason = reason;
        await Product.findByIdAndUpdate(item.product, { $inc: { reservedStock: -item.quantity } }, { session });
      }
    }

    order.status = 'cancelled';
    order.statusHistory.push({ status: 'cancelled', note: reason, timestamp: new Date(), updatedBy: userId });
    await order.save({ session });

    if (order.paymentStatus === 'paid') {
      const { initiateRefund } = require('../payments/payments.service');
      await initiateRefund(order._id, order.totalAmount, 'Customer cancellation', session);
    }

    await session.commitTransaction();
    broadcastOrderUpdate(orderId, { status: 'cancelled' });
    return order;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

async function getVendorOrders(vendorId, query) {
  const { page, limit, skip } = getPagination(query);
  const filter = { 'items.vendor': vendorId };
  if (query.status) filter['items.status'] = query.status;

  const [docs, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'title images'),
    Order.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

async function getAllOrders(query) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.paymentStatus) filter.paymentStatus = query.paymentStatus;
  if (query.userId) filter.user = query.userId;
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) filter.createdAt.$lte = new Date(query.to);
  }

  const [docs, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)
      .populate('user', 'firstName lastName email')
      .populate('items.vendor', 'storeName'),
    Order.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

module.exports = {
  createOrder,
  confirmPayment,
  getOrders,
  getOrderById,
  updateOrderItemStatus,
  cancelOrder,
  getVendorOrders,
  getAllOrders,
};
