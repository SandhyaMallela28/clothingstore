'use strict';

const { addAuditLog } = require('../modules/audit-logs/auditLogs.service');

function audit(action, resource) {
  return async (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = async (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        await addAuditLog({
          userId: req.user.id,
          action,
          resource,
          resourceId: req.params.id,
          changes: req.body,
          ip: req.ip,
          userAgent: req.headers['user-agent'],
        }).catch(() => {});
      }
      return originalJson(body);
    };
    next();
  };
}

module.exports = { audit };
