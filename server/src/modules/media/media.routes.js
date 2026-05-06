'use strict';
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success, paginated } = require('../../helpers/response.helper');

// TODO: Implement media endpoints
router.get('/', authenticate, async (req, res) => { success(res, [], 'media list'); });

module.exports = router;
