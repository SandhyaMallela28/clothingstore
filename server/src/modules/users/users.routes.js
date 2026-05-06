'use strict';

const express = require('express');
const router = express.Router();
const ctrl = require('./users.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { uploadImage } = require('../../middleware/upload.middleware');

// Customer routes (self)
router.get('/profile', authenticate, ctrl.getProfile);
router.put('/profile', authenticate, ctrl.updateProfile);
router.put('/profile/avatar', authenticate, uploadImage.single('avatar'), ctrl.updateAvatar);

// Admin routes
router.get('/', authenticate, authorize('admin', 'super_admin'), ctrl.getUsers);
router.get('/stats', authenticate, authorize('admin', 'super_admin'), ctrl.getUserStats);
router.get('/:id', authenticate, authorize('admin', 'super_admin', 'support'), ctrl.getUserById);
router.put('/:id', authenticate, authorize('admin', 'super_admin'), ctrl.updateUser);
router.patch('/:id/deactivate', authenticate, authorize('admin', 'super_admin'), ctrl.deactivateUser);
router.patch('/:id/activate', authenticate, authorize('admin', 'super_admin'), ctrl.activateUser);
router.delete('/:id', authenticate, authorize('super_admin'), ctrl.deleteUser);

module.exports = router;
