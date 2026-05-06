'use strict';

const logger = require('../config/logger');

function activityLogger(req, res, next) {
  const start = Date.now();
  const { method, originalUrl, ip } = req;

  res.on('finish', () => {
    const duration = Date.now() - start;
    const { statusCode } = res;

    if (originalUrl.startsWith('/health') || originalUrl.startsWith('/api/docs')) return;

    logger.http('API Request', {
      method,
      url: originalUrl,
      status: statusCode,
      duration: `${duration}ms`,
      ip,
      userId: req.user?.id || 'anonymous',
      userAgent: req.headers['user-agent'],
    });
  });

  next();
}

module.exports = { activityLogger };
