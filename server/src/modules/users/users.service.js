'use strict';

const User = require('./users.model');
const { NotFoundError, ConflictError, AppError } = require('../../middleware/error.middleware');
const { uploadAvatar, deleteFile } = require('../../services/upload.service');
const { getPagination, getSortOptions, buildPaginatedResult } = require('../../helpers/pagination.helper');
const { setCache, getCache, delCache } = require('../../config/redis');

const CACHE_TTL = 300;

async function getUserById(id) {
  const cached = await getCache(`user:${id}`);
  if (cached) return cached;

  const user = await User.findById(id).populate('referredBy', 'firstName lastName email');
  if (!user) throw new NotFoundError('User');

  await setCache(`user:${id}`, user.toJSON(), CACHE_TTL);
  return user;
}

async function getUsers(query) {
  const { page, limit, skip } = getPagination(query);
  const sort = getSortOptions(query, ['createdAt', 'firstName', 'lastName', 'email', 'loyaltyPoints']);

  const filter = { isDeleted: false };
  if (query.role) filter.role = query.role;
  if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
  if (query.isEmailVerified !== undefined) filter.isEmailVerified = query.isEmailVerified === 'true';
  if (query.search) {
    const rx = new RegExp(query.search, 'i');
    filter.$or = [{ firstName: rx }, { lastName: rx }, { email: rx }, { phone: rx }];
  }

  const [docs, total] = await Promise.all([
    User.find(filter).sort(sort).skip(skip).limit(limit).select('-password'),
    User.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

async function updateUser(id, data) {
  const allowedFields = ['firstName', 'lastName', 'phone', 'preferences'];
  const updateData = {};
  allowedFields.forEach((field) => {
    if (data[field] !== undefined) updateData[field] = data[field];
  });

  const user = await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  if (!user) throw new NotFoundError('User');
  await delCache(`user:${id}`);
  return user;
}

async function updateAvatar(userId, file) {
  const user = await User.findById(userId);
  if (!user) throw new NotFoundError('User');

  if (user.avatarPublicId) await deleteFile(user.avatarPublicId).catch(() => {});

  const result = await uploadAvatar(file);
  user.avatar = result.secure_url;
  user.avatarPublicId = result.public_id;
  await user.save();
  await delCache(`user:${userId}`);

  return { avatar: user.avatar };
}

async function deactivateUser(id, adminId) {
  const user = await User.findByIdAndUpdate(id, { isActive: false }, { new: true });
  if (!user) throw new NotFoundError('User');
  await delCache(`user:${id}`);
  return user;
}

async function activateUser(id) {
  const user = await User.findByIdAndUpdate(id, { isActive: true }, { new: true });
  if (!user) throw new NotFoundError('User');
  await delCache(`user:${id}`);
  return user;
}

async function deleteUser(id, adminId) {
  const user = await User.findById(id);
  if (!user) throw new NotFoundError('User');
  await user.softDelete(adminId);
  await delCache(`user:${id}`);
}

async function getUserStats() {
  const [total, active, vendors, customers, newThisMonth] = await Promise.all([
    User.countDocuments({ isDeleted: false }),
    User.countDocuments({ isDeleted: false, isActive: true }),
    User.countDocuments({ isDeleted: false, role: 'vendor' }),
    User.countDocuments({ isDeleted: false, role: 'customer' }),
    User.countDocuments({
      isDeleted: false,
      createdAt: { $gte: new Date(new Date().setDate(1)) },
    }),
  ]);
  return { total, active, vendors, customers, newThisMonth };
}

module.exports = {
  getUserById,
  getUsers,
  updateUser,
  updateAvatar,
  deactivateUser,
  activateUser,
  deleteUser,
  getUserStats,
};
