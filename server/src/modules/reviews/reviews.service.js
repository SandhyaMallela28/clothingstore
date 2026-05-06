'use strict';

const Review = require('./reviews.model');
const Product = require('../products/products.model');
const Order = require('../orders/orders.model');
const { NotFoundError, ConflictError, AppError } = require('../../middleware/error.middleware');
const { getPagination, buildPaginatedResult } = require('../../helpers/pagination.helper');

async function createReview(userId, data) {
  const { productId, orderId, rating, title, body } = data;

  const existing = await Review.findOne({ product: productId, user: userId });
  if (existing) throw new ConflictError('You have already reviewed this product');

  let isVerifiedPurchase = false;
  if (orderId) {
    const order = await Order.findOne({ _id: orderId, user: userId, 'items.product': productId, status: 'delivered' });
    isVerifiedPurchase = !!order;
    if (order) {
      const item = order.items.find((i) => i.product.toString() === productId);
      if (item) await Order.updateOne({ _id: orderId, 'items._id': item._id }, { 'items.$.isReviewed': true });
    }
  }

  const review = await Review.create({ product: productId, user: userId, order: orderId, rating, title, body, isVerifiedPurchase });
  await updateProductRating(productId);
  return review;
}

async function updateProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { product: new require('mongoose').Types.ObjectId(productId), isApproved: true } },
    {
      $group: {
        _id: null,
        average: { $avg: '$rating' },
        count: { $sum: 1 },
        dist1: { $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] } },
        dist2: { $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] } },
        dist3: { $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] } },
        dist4: { $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] } },
        dist5: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
      },
    },
  ]);

  const s = stats[0] || { average: 0, count: 0 };
  await Product.findByIdAndUpdate(productId, {
    'ratings.average': Math.round(s.average * 10) / 10,
    'ratings.count': s.count,
    'ratings.distribution': { 1: s.dist1, 2: s.dist2, 3: s.dist3, 4: s.dist4, 5: s.dist5 },
  });
}

async function getProductReviews(productId, query) {
  const { page, limit, skip } = getPagination(query);
  const filter = { product: productId, isApproved: true };
  if (query.rating) filter.rating = parseInt(query.rating);
  if (query.verified === 'true') filter.isVerifiedPurchase = true;

  const sortMap = { helpful: { helpfulVotes: -1 }, newest: { createdAt: -1 }, rating_asc: { rating: 1 }, rating_desc: { rating: -1 } };
  const sort = sortMap[query.sort] || { createdAt: -1 };

  const [docs, total] = await Promise.all([
    Review.find(filter).sort(sort).skip(skip).limit(limit).populate('user', 'firstName lastName avatar'),
    Review.countDocuments(filter),
  ]);

  return buildPaginatedResult(docs, total, page, limit);
}

async function markHelpful(reviewId, userId) {
  const review = await Review.findById(reviewId);
  if (!review) throw new NotFoundError('Review');

  const alreadyVoted = review.votedBy.some((id) => id.toString() === userId);
  if (alreadyVoted) {
    review.votedBy = review.votedBy.filter((id) => id.toString() !== userId);
    review.helpfulVotes = Math.max(0, review.helpfulVotes - 1);
  } else {
    review.votedBy.push(userId);
    review.helpfulVotes += 1;
  }
  await review.save();
  return { helpful: !alreadyVoted, votes: review.helpfulVotes };
}

async function vendorReply(reviewId, vendorId, text) {
  const review = await Review.findById(reviewId).populate('product');
  if (!review) throw new NotFoundError('Review');
  if (review.product.vendor.toString() !== vendorId.toString()) throw new AppError('Not authorized', 403);

  review.vendorReply = { text, repliedAt: new Date() };
  return review.save();
}

module.exports = { createReview, getProductReviews, markHelpful, vendorReply };
