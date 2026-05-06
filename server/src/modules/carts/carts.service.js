'use strict';

const Cart = require('./carts.model');
const Product = require('../products/products.model');
const Coupon = require('../coupons/coupons.model');
const { NotFoundError, AppError } = require('../../middleware/error.middleware');

async function getCart(userId) {
  let cart = await Cart.findOne({ user: userId })
    .populate('items.product', 'title slug price images stock status isDeleted')
    .populate('items.vendor', 'storeName storeSlug');

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  // Filter out unavailable products
  const validItems = cart.items.filter(
    (item) => item.product && !item.product.isDeleted && item.product.status === 'approved'
  );
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }

  return cart;
}

async function addToCart(userId, { productId, variantId, quantity = 1 }) {
  const product = await Product.findById(productId);
  if (!product || product.isDeleted || product.status !== 'approved') {
    throw new NotFoundError('Product');
  }

  let price = product.price;
  let sku = product.sku;
  let attributes = {};
  let image = product.images?.[0]?.url;

  if (variantId) {
    const variant = product.variants.id(variantId);
    if (!variant || !variant.isActive) throw new NotFoundError('Product variant');
    price = variant.price;
    sku = variant.sku;
    if (variant.attributes) attributes = Object.fromEntries(variant.attributes);
    if (variant.images?.length) image = variant.images[0].url;
  }

  const availableStock = product.stock - product.reservedStock;
  if (product.trackInventory && availableStock < quantity && !product.allowBackorder) {
    throw new AppError(`Only ${availableStock} units available`, 400);
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });

  const existingIdx = cart.items.findIndex(
    (i) => i.product.toString() === productId && (!variantId || i.variantId?.toString() === variantId)
  );

  if (existingIdx > -1) {
    const newQty = cart.items[existingIdx].quantity + quantity;
    if (product.trackInventory && availableStock < newQty && !product.allowBackorder) {
      throw new AppError(`Only ${availableStock} units available`, 400);
    }
    cart.items[existingIdx].quantity = newQty;
  } else {
    cart.items.push({
      product: productId,
      variantId,
      quantity,
      price,
      compareAtPrice: product.compareAtPrice,
      name: product.title,
      image,
      sku,
      attributes,
      vendor: product.vendor,
    });
  }

  await cart.save();
  return getCart(userId);
}

async function updateCartItem(userId, itemId, quantity) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new NotFoundError('Cart');

  const item = cart.items.id(itemId);
  if (!item) throw new NotFoundError('Cart item');

  if (quantity <= 0) {
    item.deleteOne();
  } else {
    const product = await Product.findById(item.product);
    if (product?.trackInventory) {
      const available = product.stock - product.reservedStock;
      if (available < quantity && !product.allowBackorder) {
        throw new AppError(`Only ${available} units available`, 400);
      }
    }
    item.quantity = quantity;
  }

  await cart.save();
  return getCart(userId);
}

async function removeFromCart(userId, itemId) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new NotFoundError('Cart');
  cart.items = cart.items.filter((i) => i._id.toString() !== itemId);
  await cart.save();
  return getCart(userId);
}

async function clearCart(userId) {
  await Cart.findOneAndUpdate({ user: userId }, { items: [], coupon: null, couponDiscount: 0 });
}

async function applyCoupon(userId, code) {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) throw new NotFoundError('Cart');

  const { validateCoupon } = require('../coupons/coupons.service');
  const { coupon, discount } = await validateCoupon(code, userId, cart);

  cart.coupon = coupon._id;
  cart.couponCode = code;
  cart.couponDiscount = discount;
  await cart.save();

  return { discount, couponCode: code };
}

async function removeCoupon(userId) {
  await Cart.findOneAndUpdate({ user: userId }, { $unset: { coupon: 1, couponCode: 1 }, couponDiscount: 0 });
}

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart, applyCoupon, removeCoupon };
