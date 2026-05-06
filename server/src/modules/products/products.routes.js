'use strict';

const express = require('express');
const router = express.Router();
const ctrl = require('./products.controller');
const { authenticate, authorize, optionalAuth } = require('../../middleware/auth.middleware');
const { uploadImage } = require('../../middleware/upload.middleware');

// Public
router.get('/', optionalAuth, ctrl.getProducts);
router.get('/featured', ctrl.getFeaturedProducts);
router.get('/slug/:slug', optionalAuth, ctrl.getProductBySlug);

// Vendor - own products
router.get('/mine', authenticate, authorize('vendor'), ctrl.getVendorProducts);
router.post('/', authenticate, authorize('vendor'), uploadImage.array('images', 10), ctrl.createProduct);
router.put('/:id', authenticate, authorize('vendor', 'admin', 'super_admin'), uploadImage.array('images', 10), ctrl.updateProduct);
router.delete('/:id', authenticate, authorize('vendor', 'admin', 'super_admin'), ctrl.deleteProduct);

// Admin
router.get('/admin/all', authenticate, authorize('admin', 'super_admin'), ctrl.getProducts);
router.get('/:id', authenticate, authorize('admin', 'super_admin'), ctrl.getProductById);
router.patch('/:id/approve', authenticate, authorize('admin', 'super_admin'), ctrl.approveProduct);
router.patch('/:id/reject', authenticate, authorize('admin', 'super_admin'), ctrl.rejectProduct);

module.exports = router;
