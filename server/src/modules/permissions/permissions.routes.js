'use strict';

const express = require('express');
const router = express.Router();
const service = require('./permissions.service');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success } = require('../../helpers/response.helper');

router.get('/', authenticate, authorize('admin', 'super_admin'), async (req, res) => {
  success(res, await service.getAllPermissions());
});

router.get('/role/:role', authenticate, authorize('admin', 'super_admin'), async (req, res) => {
  success(res, await service.getRolePermissions(req.params.role));
});

module.exports = router;
