'use strict';
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success, paginated } = require('../../helpers/response.helper');

// TODO: Implement referrals endpoints
router.get('/', authenticate, async (req, res) => { success(res, [], 'referrals list'); });

module.exports = router;
