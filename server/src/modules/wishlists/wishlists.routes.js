'use strict';

const express = require('express');
const router = express.Router();
const Wishlist = require('./wishlists.model');
const { authenticate } = require('../../middleware/auth.middleware');
const { success, noContent } = require('../../helpers/response.helper');

router.get('/', authenticate, async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user.id }).populate('items.product', 'title slug price images ratings stock status');
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user.id, items: [] });
  success(res, wishlist);
});

router.post('/items/:productId', authenticate, async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user.id });
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user.id, items: [] });

  const exists = wishlist.items.some((i) => i.product.toString() === req.params.productId);
  if (!exists) {
    wishlist.items.push({ product: req.params.productId });
    await wishlist.save();
    await require('../products/products.model').findByIdAndUpdate(req.params.productId, { $inc: { wishlistCount: 1 } });
  }
  success(res, { added: !exists }, exists ? 'Already in wishlist' : 'Added to wishlist');
});

router.delete('/items/:productId', authenticate, async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user.id });
  if (wishlist) {
    wishlist.items = wishlist.items.filter((i) => i.product.toString() !== req.params.productId);
    await wishlist.save();
    await require('../products/products.model').findByIdAndUpdate(req.params.productId, { $inc: { wishlistCount: -1 } });
  }
  success(res, {}, 'Removed from wishlist');
});

module.exports = router;
