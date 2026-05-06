'use strict';

const express = require('express');
const router = express.Router();
const service = require('./auditLogs.service');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { paginated } = require('../../helpers/response.helper');

router.get('/', authenticate, authorize('admin', 'super_admin'), async (req, res) => {
  paginated(res, await service.getAuditLogs(req.query));
});

module.exports = router;
