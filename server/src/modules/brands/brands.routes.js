'use strict';

const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { uploadImage } = require('../../middleware/upload.middleware');
const Brand = require('./brands.model');
const service = require('./brands.service');
const { success, created, paginated, noContent } = require('../../helpers/response.helper');

router.get('/', async (req, res) => { paginated(res, await service.getBrands(req.query)); });
router.get('/:slug', async (req, res) => { success(res, await service.getBrandBySlug(req.params.slug)); });
router.post('/', authenticate, authorize('admin', 'super_admin'), uploadImage.single('logo'), async (req, res) => { created(res, await service.createBrand(req.body, req.file), 'Brand created'); });
router.put('/:id', authenticate, authorize('admin', 'super_admin'), uploadImage.single('logo'), async (req, res) => { success(res, await service.updateBrand(req.params.id, req.body, req.file), 'Brand updated'); });
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), async (req, res) => { await service.deleteBrand(req.params.id, req.user.id); noContent(res); });

module.exports = router;
