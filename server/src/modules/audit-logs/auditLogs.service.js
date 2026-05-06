'use strict';

const AuditLog = require('./auditLogs.model');
const { getPagination, buildPaginatedResult } = require('../../helpers/pagination.helper');

async function addAuditLog(data) {
  return AuditLog.create(data);
}

async function getAuditLogs(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.userId) filter.userId = query.userId;
  if (query.action) filter.action = query.action;
  if (query.resource) filter.resource = query.resource;
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) filter.createdAt.$lte = new Date(query.to);
  }

  const [docs, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('userId', 'firstName lastName email role'),
    AuditLog.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

module.exports = { addAuditLog, getAuditLogs };
