'use strict';

const service = require('./categories.service');
const { success, created, noContent } = require('../../helpers/response.helper');

async function getCategories(req, res) {
  const data = await service.getCategories(req.query);
  success(res, data, 'Categories fetched');
}

async function getCategoryBySlug(req, res) {
  const data = await service.getCategoryBySlug(req.params.slug);
  success(res, data, 'Category fetched');
}

async function createCategory(req, res) {
  const data = await service.createCategory(req.body, req.file);
  created(res, data, 'Category created');
}

async function updateCategory(req, res) {
  const data = await service.updateCategory(req.params.id, req.body, req.file);
  success(res, data, 'Category updated');
}

async function deleteCategory(req, res) {
  await service.deleteCategory(req.params.id, req.user.id);
  noContent(res);
}

async function reorderCategories(req, res) {
  await service.reorderCategories(req.body.orders);
  success(res, {}, 'Categories reordered');
}

module.exports = { getCategories, getCategoryBySlug, createCategory, updateCategory, deleteCategory, reorderCategories };
