'use strict';

const mongoose = require('mongoose');
const Wallet = require('./wallets.model');
const Order = require('../orders/orders.model');
const { NotFoundError, AppError } = require('../../middleware/error.middleware');
const { getPagination, buildPaginatedResult } = require('../../helpers/pagination.helper');

async function getOrCreateWallet(userId) {
  let wallet = await Wallet.findOne({ user: userId });
  if (!wallet) wallet = await Wallet.create({ user: userId });
  return wallet;
}

async function addToWallet(userId, amount, description, referenceType, referenceId) {
  const wallet = await getOrCreateWallet(userId);
  const newBalance = wallet.balance + amount;
  wallet.transactions.push({
    type: 'credit',
    amount,
    balance: newBalance,
    description,
    referenceType,
    referenceId,
  });
  wallet.balance = newBalance;
  wallet.totalCredited += amount;
  return wallet.save();
}

async function deductFromWallet(userId, amount, description, referenceType, referenceId) {
  const wallet = await getOrCreateWallet(userId);
  if (wallet.balance < amount) throw new AppError('Insufficient wallet balance', 400);

  const newBalance = wallet.balance - amount;
  wallet.transactions.push({
    type: 'debit',
    amount,
    balance: newBalance,
    description,
    referenceType,
    referenceId,
  });
  wallet.balance = newBalance;
  wallet.totalDebited += amount;
  return wallet.save();
}

async function getWallet(userId) {
  const wallet = await Wallet.findOne({ user: userId });
  if (!wallet) return { balance: 0, transactions: [] };
  return wallet;
}

async function getTransactions(userId, query) {
  const { page, limit, skip } = getPagination(query);
  const wallet = await Wallet.findOne({ user: userId });
  if (!wallet) return buildPaginatedResult([], 0, page, limit);

  const transactions = wallet.transactions
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(skip, skip + limit);

  return buildPaginatedResult(transactions, wallet.transactions.length, page, limit);
}

async function processSettlements() {
  const vendors = await require('../vendors/vendors.model').find({ status: 'active', isDeleted: false });

  for (const vendor of vendors) {
    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const orders = await Order.find({
      'items.vendor': vendor._id,
      status: 'delivered',
      isSettled: false,
      updatedAt: { $lt: cutoff },
    });

    for (const order of orders) {
      const vendorItems = order.items.filter((i) => i.vendor.toString() === vendor._id.toString());
      const amount = vendorItems.reduce((sum, i) => sum + i.vendorCommission, 0);

      if (amount > 0) {
        await addToWallet(vendor.user, amount, `Settlement for order ${order.orderNumber}`, 'order', order._id);
        await require('../vendors/vendors.model').findByIdAndUpdate(vendor._id, { $inc: { totalRevenue: amount, walletBalance: amount } });
      }

      await Order.findByIdAndUpdate(order._id, { isSettled: true, settledAt: new Date() });
    }
  }
}

async function processSettlement(data) {
  const { vendorId, amount, orderId } = data;
  const vendor = await require('../vendors/vendors.model').findById(vendorId);
  if (!vendor) return;
  await addToWallet(vendor.user, amount, `Settlement for order`, 'order', orderId);
}

module.exports = { getOrCreateWallet, addToWallet, deductFromWallet, getWallet, getTransactions, processSettlements, processSettlement };
