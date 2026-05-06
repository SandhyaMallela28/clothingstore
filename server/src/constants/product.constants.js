'use strict';

const PRODUCT_STATUS = {
  DRAFT: 'draft',
  PENDING_REVIEW: 'pending_review',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  REJECTED: 'rejected',
  ARCHIVED: 'archived',
  OUT_OF_STOCK: 'out_of_stock',
};

const PRODUCT_TYPE = {
  SIMPLE: 'simple',
  VARIABLE: 'variable',
  BUNDLE: 'bundle',
  DIGITAL: 'digital',
};

const STOCK_STATUS = {
  IN_STOCK: 'in_stock',
  OUT_OF_STOCK: 'out_of_stock',
  BACKORDER: 'backorder',
  PRE_ORDER: 'pre_order',
};

const REVIEW_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  REPORTED: 'reported',
};

const GENDER = {
  MEN: 'men',
  WOMEN: 'women',
  UNISEX: 'unisex',
  KIDS: 'kids',
  BOYS: 'boys',
  GIRLS: 'girls',
};

const SIZES = {
  CLOTHING: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
  FOOTWEAR: ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'],
  STANDARD: ['Free Size', 'One Size'],
};

const LOW_STOCK_THRESHOLD = 10;

const SORT_OPTIONS = {
  NEWEST: '-createdAt',
  OLDEST: 'createdAt',
  PRICE_LOW: 'price',
  PRICE_HIGH: '-price',
  RATING: '-averageRating',
  POPULAR: '-viewCount',
  BEST_SELLING: '-soldCount',
};

module.exports = {
  PRODUCT_STATUS,
  PRODUCT_TYPE,
  STOCK_STATUS,
  REVIEW_STATUS,
  GENDER,
  SIZES,
  LOW_STOCK_THRESHOLD,
  SORT_OPTIONS,
};
