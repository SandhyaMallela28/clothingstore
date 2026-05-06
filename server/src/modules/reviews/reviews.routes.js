'use strict';

const express = require('express');
const router = express.Router();
const service = require('./reviews.service');
const { authenticate, authorize, optionalAuth } = require('../../middleware/auth.middleware');
const { success, created, paginated } = require('../../helpers/response.helper');

router.get('/product/:productId', optionalAuth, async (req, res) => { paginated(res, await service.getProductReviews(req.params.productId, req.query)); });
router.post('/', authenticate, authorize('customer'), async (req, res) => { created(res, await service.createReview(req.user.id, req.body), 'Review submitted'); });
router.post('/:id/helpful', authenticate, async (req, res) => { success(res, await service.markHelpful(req.params.id, req.user.id)); });
router.post('/:id/vendor-reply', authenticate, authorize('vendor'), async (req, res) => {
  const vendor = await require('../vendors/vendors.service').getVendorByUserId(req.user.id);
  success(res, await service.vendorReply(req.params.id, vendor._id, req.body.text));
});

module.exports = router;
