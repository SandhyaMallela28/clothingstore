'use strict';

const service = require('./products.service');
const { success, created, paginated, noContent } = require('../../helpers/response.helper');

async function getProducts(req, res) {
  const result = await service.getProducts(req.query, req.user?.id);
  paginated(res, result, 'Products fetched');
}

async function getProductBySlug(req, res) {
  const data = await service.getProductBySlug(req.params.slug, req.user?.id);
  success(res, data, 'Product fetched');
}

async function getFeaturedProducts(req, res) {
  const data = await service.getFeaturedProducts(req.query.limit);
  success(res, data, 'Featured products fetched');
}

async function createProduct(req, res) {
  const data = await service.createProduct(req.body, req.files, req.user.id);
  created(res, data, 'Product created and submitted for review');
}

async function updateProduct(req, res) {
  const vendorId = req.user.role === 'vendor' ? req.user.id : null;
  const data = await service.updateProduct(req.params.id, req.body, req.files, vendorId);
  success(res, data, 'Product updated');
}

async function approveProduct(req, res) {
  const data = await service.approveProduct(req.params.id, req.user.id);
  success(res, data, 'Product approved');
}

async function rejectProduct(req, res) {
  const data = await service.rejectProduct(req.params.id, req.body.reason, req.user.id);
  success(res, data, 'Product rejected');
}

async function deleteProduct(req, res) {
  await service.deleteProduct(req.params.id, req.user.id, req.user.role);
  noContent(res);
}

async function getVendorProducts(req, res) {
  const result = await service.getVendorProducts(req.user.id, req.query);
  paginated(res, result, 'Vendor products fetched');
}

async function getProductById(req, res) {
  const data = await service.getProductById(req.params.id);
  success(res, data, 'Product fetched');
}

module.exports = {
  getProducts,
  getProductBySlug,
  getFeaturedProducts,
  createProduct,
  updateProduct,
  approveProduct,
  rejectProduct,
  deleteProduct,
  getVendorProducts,
  getProductById,
};
