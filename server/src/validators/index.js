'use strict';

module.exports = {
  ...require('./common.validator'),
  ...require('./user.validator'),
  ...require('./address.validator'),
  ...require('./product.validator'),
  ...require('./order.validator'),
  ...require('./vendor.validator'),
  ...require('./review.validator'),
  ...require('./coupon.validator'),
  ...require('./payment.validator'),
};
