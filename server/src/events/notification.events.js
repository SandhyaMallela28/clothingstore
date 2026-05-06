'use strict';

const logger = require('../config/logger');

const NOTIFICATION_EVENTS = {
  SEND: 'notification:send',
  BROADCAST: 'notification:broadcast',
  MARK_READ: 'notification:mark_read',
};

module.exports = function registerNotificationEvents(emitter) {
  emitter.on(NOTIFICATION_EVENTS.SEND, async ({ userId, notification }) => {
    try {
      // Emit via Socket.IO if user is connected
      const io = require('../sockets').getIO?.();
      if (io) {
        io.to(`user:${userId}`).emit('notification', notification);
      }
    } catch (err) {
      logger.error('notification:send handler error:', err);
    }
  });

  emitter.on(NOTIFICATION_EVENTS.BROADCAST, async ({ role, notification }) => {
    logger.info(`Broadcasting notification to role: ${role}`);
    try {
      const io = require('../sockets').getIO?.();
      if (io) {
        io.to(`role:${role}`).emit('notification', notification);
      }
    } catch (err) {
      logger.error('notification:broadcast handler error:', err);
    }
  });
};

module.exports.NOTIFICATION_EVENTS = NOTIFICATION_EVENTS;
