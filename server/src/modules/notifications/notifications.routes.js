'use strict';

const express = require('express');
const router = express.Router();
const service = require('./notifications.service');
const { authenticate } = require('../../middleware/auth.middleware');
const { success, paginated, noContent } = require('../../helpers/response.helper');

router.get('/', authenticate, async (req, res) => { success(res, await service.getNotifications(req.user.id, req.query)); });
router.patch('/:id/read', authenticate, async (req, res) => { await service.markAsRead(req.user.id, req.params.id); success(res, {}, 'Marked as read'); });
router.patch('/read-all', authenticate, async (req, res) => { await service.markAllAsRead(req.user.id); success(res, {}, 'All notifications marked as read'); });
router.delete('/:id', authenticate, async (req, res) => { await service.deleteNotification(req.user.id, req.params.id); noContent(res); });

module.exports = router;
