'use strict';

const express = require('express');
const router = express.Router();
const service = require('./vendors.service');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { uploadImage } = require('../../middleware/upload.middleware');
const { success, created, paginated } = require('../../helpers/response.helper');

router.get('/public/:slug', async (req, res) => { success(res, await service.getVendorBySlug(req.params.slug)); });

router.post('/register', authenticate, async (req, res) => { created(res, await service.createVendor(req.body, req.user.id), 'Vendor registration submitted'); });
router.get('/profile', authenticate, authorize('vendor'), async (req, res) => { success(res, await service.getVendorByUserId(req.user.id)); });
router.put('/profile', authenticate, authorize('vendor'), async (req, res) => {
  const vendor = await service.getVendorByUserId(req.user.id);
  success(res, await service.updateVendor(vendor._id, req.body, req.user.id));
});
router.post('/profile/images', authenticate, authorize('vendor'), uploadImage.fields([{ name: 'logo', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), async (req, res) => {
  const vendor = await service.getVendorByUserId(req.user.id);
  success(res, await service.updateVendorImages(vendor._id, req.files?.logo?.[0], req.files?.cover?.[0]));
});

// Admin
router.get('/', authenticate, authorize('admin', 'super_admin'), async (req, res) => { paginated(res, await service.getVendors(req.query)); });
router.patch('/:id/approve', authenticate, authorize('admin', 'super_admin'), async (req, res) => { success(res, await service.approveVendor(req.params.id, req.user.id), 'Vendor approved'); });
router.patch('/:id/reject', authenticate, authorize('admin', 'super_admin'), async (req, res) => { success(res, await service.rejectVendor(req.params.id, req.body.reason), 'Vendor rejected'); });
router.patch('/:id/suspend', authenticate, authorize('admin', 'super_admin'), async (req, res) => { success(res, await service.suspendVendor(req.params.id, req.body.reason), 'Vendor suspended'); });

module.exports = router;
