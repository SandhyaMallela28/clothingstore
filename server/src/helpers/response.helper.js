'use strict';

function success(res, data = {}, message = 'Success', statusCode = 200, meta = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...(Object.keys(meta).length && { meta }),
  });
}

function created(res, data = {}, message = 'Created successfully') {
  return success(res, data, message, 201);
}

function paginated(res, { docs, totalDocs, page, limit, totalPages }, message = 'Success') {
  return success(res, docs, message, 200, {
    total: totalDocs,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  });
}

function noContent(res) {
  return res.status(204).send();
}

module.exports = { success, created, paginated, noContent };
