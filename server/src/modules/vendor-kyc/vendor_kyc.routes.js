'use strict';
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success, paginated } = require('../../helpers/response.helper');

// TODO: Implement vendor-kyc endpoints
router.get('/', authenticate, async (req, res) => { success(res, [], 'vendor-kyc list'); });

module.exports = router;
