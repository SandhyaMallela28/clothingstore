'use strict';
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { success, paginated } = require('../../helpers/response.helper');

// TODO: Implement roles endpoints
router.get('/', authenticate, async (req, res) => { success(res, [], 'roles list'); });

module.exports = router;
