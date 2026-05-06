'use strict';

const express = require('express');
const router = express.Router();
const ctrl = require('./categories.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { uploadImage } = require('../../middleware/upload.middleware');

router.get('/', ctrl.getCategories);
router.get('/:slug', ctrl.getCategoryBySlug);

router.post('/', authenticate, authorize('admin', 'super_admin'), uploadImage.single('image'), ctrl.createCategory);
router.put('/:id', authenticate, authorize('admin', 'super_admin'), uploadImage.single('image'), ctrl.updateCategory);
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), ctrl.deleteCategory);
router.post('/reorder', authenticate, authorize('admin', 'super_admin'), ctrl.reorderCategories);

module.exports = router;
