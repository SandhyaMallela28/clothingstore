'use strict';

const { AnalyticsEvent, DailySnapshot } = require('./analytics.model');
const Order = require('../orders/orders.model');
const User = require('../users/users.model');
const dayjs = require('dayjs');

async function processAnalyticsEvent(data) {
  const { event, productId, userId, value, metadata } = data;
  await AnalyticsEvent.create({
    event,
    userId,
    productId,
    value,
    metadata,
    date: dayjs().format('YYYY-MM-DD'),
    hour: new Date().getHours(),
  });
}

async function generateDailySnapshot() {
  const date = dayjs().subtract(1, 'day').format('YYYY-MM-DD');
  const startOfDay = dayjs(date).startOf('day').toDate();
  const endOfDay = dayjs(date).endOf('day').toDate();

  const [revenueData, orderCount, newUsers, newVendors] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: startOfDay, $lte: endOfDay }, paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
    ]),
    Order.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay } }),
    User.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay }, role: 'customer' }),
    User.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay }, role: 'vendor' }),
  ]);

  const revenue = revenueData[0]?.total || 0;
  const orders = revenueData[0]?.count || 0;
  const avgOrderValue = orders > 0 ? revenue / orders : 0;

  await DailySnapshot.findOneAndUpdate(
    { date },
    { revenue, orders, newUsers, newVendors, avgOrderValue },
    { upsert: true, new: true }
  );
}

async function getDashboardStats(period = '30d') {
  const days = parseInt(period.replace('d', '')) || 30;
  const startDate = dayjs().subtract(days, 'day').startOf('day').toDate();

  const [revenueData, orderStats, userStats, topProducts] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, paymentStatus: 'paid' } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    User.aggregate([
      { $match: { createdAt: { $gte: startDate }, role: 'customer' } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, paymentStatus: 'paid' } },
      { $unwind: '$items' },
      { $group: { _id: '$items.product', totalSales: { $sum: '$items.quantity' }, revenue: { $sum: '$items.totalPrice' } } },
      { $sort: { revenue: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      { $project: { title: '$product.title', slug: '$product.slug', totalSales: 1, revenue: 1 } },
    ]),
  ]);

  const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = revenueData.reduce((sum, d) => sum + d.orders, 0);
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return {
    summary: { totalRevenue, totalOrders, avgOrderValue, totalUsers: userStats.reduce((s, u) => s + u.count, 0) },
    revenueChart: revenueData,
    userChart: userStats,
    ordersByStatus: Object.fromEntries(orderStats.map((s) => [s._id, s.count])),
    topProducts,
  };
}

async function getVendorAnalytics(vendorId, period = '30d') {
  const days = parseInt(period.replace('d', '')) || 30;
  const startDate = dayjs().subtract(days, 'day').startOf('day').toDate();

  const [revenue, orderStats, topProducts] = await Promise.all([
    Order.aggregate([
      { $match: { 'items.vendor': vendorId, createdAt: { $gte: startDate }, paymentStatus: 'paid' } },
      { $unwind: '$items' },
      { $match: { 'items.vendor': vendorId } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$items.totalPrice' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { 'items.vendor': vendorId, createdAt: { $gte: startDate } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { 'items.vendor': vendorId, createdAt: { $gte: startDate } } },
      { $unwind: '$items' },
      { $match: { 'items.vendor': vendorId } },
      { $group: { _id: '$items.product', totalSales: { $sum: '$items.quantity' }, revenue: { $sum: '$items.totalPrice' } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]),
  ]);

  return { revenueChart: revenue, ordersByStatus: Object.fromEntries(orderStats.map((s) => [s._id, s.count])), topProducts };
}

module.exports = { processAnalyticsEvent, generateDailySnapshot, getDashboardStats, getVendorAnalytics };
