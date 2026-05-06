'use strict';

const express = require('express');
const router = express.Router();
const service = require('./wallets.service');
const { authenticate } = require('../../middleware/auth.middleware');
const { success, paginated } = require('../../helpers/response.helper');

router.get('/', authenticate, async (req, res) => { success(res, await service.getWallet(req.user.id)); });
router.get('/transactions', authenticate, async (req, res) => { paginated(res, await service.getTransactions(req.user.id, req.query)); });

module.exports = router;
