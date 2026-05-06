'use strict';
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success, paginated } = require('../../helpers/response.helper');

// TODO: Implement taxes endpoints
router.get('/', authenticate, async (req, res) => { success(res, [], 'taxes list'); });

module.exports = router;
