'use strict';
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success, paginated } = require('../../helpers/response.helper');

// TODO: Implement inventory endpoints
router.get('/', authenticate, async (req, res) => { success(res, [], 'inventory list'); });

module.exports = router;
