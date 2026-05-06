'use strict';

function getPagination(query) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function getSortOptions(query, allowedFields = []) {
  if (!query.sortBy) return { createdAt: -1 };
  const field = allowedFields.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const order = query.sortOrder === 'asc' ? 1 : -1;
  return { [field]: order };
}

function buildPaginatedResult(docs, total, page, limit) {
  const totalPages = Math.ceil(total / limit);
  return {
    docs,
    totalDocs: total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

module.exports = { getPagination, getSortOptions, buildPaginatedResult };
