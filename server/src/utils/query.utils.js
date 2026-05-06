'use strict';

const { PAGINATION } = require('../constants/app.constants');

function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(
    parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT,
    PAGINATION.MAX_LIMIT
  );
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function buildSortQuery(sortStr, allowedFields = []) {
  if (!sortStr) return { createdAt: -1 };
  const fields = sortStr.split(',').map((s) => s.trim());
  const sort = {};
  for (const field of fields) {
    const dir = field.startsWith('-') ? -1 : 1;
    const key = field.replace(/^-/, '');
    if (allowedFields.length === 0 || allowedFields.includes(key)) {
      sort[key] = dir;
    }
  }
  return Object.keys(sort).length ? sort : { createdAt: -1 };
}

function buildSearchQuery(search, fields) {
  if (!search || !fields.length) return {};
  const { escapeRegex } = require('./string.utils');
  const regex = new RegExp(escapeRegex(search), 'i');
  return { $or: fields.map((f) => ({ [f]: regex })) };
}

function buildRangeQuery(field, min, max) {
  if (min === undefined && max === undefined) return {};
  const range = {};
  if (min !== undefined) range.$gte = Number(min);
  if (max !== undefined) range.$lte = Number(max);
  return { [field]: range };
}

function buildDateRangeQuery(field, from, to) {
  if (!from && !to) return {};
  const range = {};
  if (from) range.$gte = new Date(from);
  if (to) range.$lte = new Date(to);
  return { [field]: range };
}

function buildInQuery(field, values) {
  if (!values) return {};
  const arr = Array.isArray(values) ? values : values.split(',').map((v) => v.trim());
  return arr.length ? { [field]: { $in: arr } } : {};
}

function buildPaginationMeta(total, page, limit) {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

module.exports = {
  parsePagination,
  buildSortQuery,
  buildSearchQuery,
  buildRangeQuery,
  buildDateRangeQuery,
  buildInQuery,
  buildPaginationMeta,
};
