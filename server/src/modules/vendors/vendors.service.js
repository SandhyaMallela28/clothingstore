'use strict';

const Vendor = require('./vendors.model');
const User = require('../users/users.model');
const { NotFoundError, ConflictError, AppError } = require('../../middleware/error.middleware');
const { uploadImage, deleteFile } = require('../../services/upload.service');
const { getPagination, buildPaginatedResult } = require('../../helpers/pagination.helper');
const { sendVendorApprovalEmail } = require('../../services/email.service');

async function createVendor(data, userId) {
  const existing = await Vendor.findOne({ user: userId, isDeleted: false });
  if (existing) throw new ConflictError('Vendor profile already exists for this user');

  const vendor = await Vendor.create({ ...data, user: userId, email: data.email });
  await User.findByIdAndUpdate(userId, { role: 'vendor', kycStatus: 'not_submitted' });
  return vendor;
}

async function getVendorByUserId(userId) {
  const vendor = await Vendor.findOne({ user: userId, isDeleted: false });
  if (!vendor) throw new NotFoundError('Vendor');
  return vendor;
}

async function getVendorBySlug(slug) {
  const vendor = await Vendor.findOne({ storeSlug: slug, isDeleted: false, isActive: true });
  if (!vendor) throw new NotFoundError('Vendor');
  return vendor;
}

async function getVendors(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = { isDeleted: false };
  if (query.status) filter.status = query.status;
  if (query.search) filter.$text = { $search: query.search };
  if (query.isFeatured === 'true') filter.isFeatured = true;

  const [docs, total] = await Promise.all([
    Vendor.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('user', 'firstName lastName email'),
    Vendor.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

async function updateVendor(id, data, userId) {
  const vendor = await Vendor.findOne({ _id: id, user: userId });
  if (!vendor) throw new NotFoundError('Vendor');

  const protectedFields = ['commissionRate', 'status', 'kycStatus', 'approvedAt', 'totalRevenue'];
  protectedFields.forEach((f) => delete data[f]);

  Object.assign(vendor, data);
  return vendor.save();
}

async function updateVendorImages(vendorId, logoFile, coverFile) {
  const vendor = await Vendor.findById(vendorId);
  if (!vendor) throw new NotFoundError('Vendor');

  if (logoFile) {
    if (vendor.logoPublicId) await deleteFile(vendor.logoPublicId).catch(() => {});
    const result = await uploadImage(logoFile, 'vendors/logos');
    vendor.logo = result.url;
    vendor.logoPublicId = result.publicId;
  }
  if (coverFile) {
    if (vendor.coverImagePublicId) await deleteFile(vendor.coverImagePublicId).catch(() => {});
    const result = await uploadImage(coverFile, 'vendors/covers');
    vendor.coverImage = result.url;
    vendor.coverImagePublicId = result.publicId;
  }

  return vendor.save();
}

async function approveVendor(id, adminId) {
  const vendor = await Vendor.findByIdAndUpdate(
    id,
    { status: 'active', approvedAt: new Date(), approvedBy: adminId },
    { new: true }
  ).populate('user', 'email firstName');
  if (!vendor) throw new NotFoundError('Vendor');

  await User.findByIdAndUpdate(vendor.user._id, { role: 'vendor' });
  sendVendorApprovalEmail(vendor.user.email, vendor).catch(() => {});
  return vendor;
}

async function rejectVendor(id, reason) {
  const vendor = await Vendor.findByIdAndUpdate(
    id,
    { status: 'rejected', rejectionReason: reason },
    { new: true }
  );
  if (!vendor) throw new NotFoundError('Vendor');
  return vendor;
}

async function suspendVendor(id, reason) {
  const vendor = await Vendor.findByIdAndUpdate(
    id,
    { status: 'suspended', rejectionReason: reason, isActive: false },
    { new: true }
  );
  if (!vendor) throw new NotFoundError('Vendor');
  return vendor;
}

module.exports = {
  createVendor,
  getVendorByUserId,
  getVendorBySlug,
  getVendors,
  updateVendor,
  updateVendorImages,
  approveVendor,
  rejectVendor,
  suspendVendor,
};
