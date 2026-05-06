'use strict';

const mongoose = require('mongoose');
const slugify = require('slugify');
const softDeletePlugin = require('../../plugins/softDelete.plugin');

const variantSchema = new mongoose.Schema({
  sku: { type: String, required: true },
  name: { type: String },
  attributes: { type: Map, of: String },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, min: 0 },
  costPrice: { type: Number, min: 0, select: false },
  stock: { type: Number, default: 0, min: 0 },
  reservedStock: { type: Number, default: 0, min: 0 },
  weight: Number,
  images: [{ url: String, publicId: String, alt: String }],
  barcode: String,
  isActive: { type: Boolean, default: true },
}, { _id: true });

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 255 },
    slug: { type: String, unique: true, lowercase: true },
    description: { type: String, trim: true },
    shortDescription: { type: String, trim: true, maxlength: 500 },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', index: true },
    type: { type: String, enum: ['simple', 'variable', 'bundle', 'digital'], default: 'simple' },
    status: {
      type: String,
      enum: ['draft', 'pending_review', 'approved', 'rejected', 'archived'],
      default: 'draft',
      index: true,
    },
    rejectionReason: String,
    approvedAt: Date,
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    costPrice: { type: Number, min: 0, select: false },
    taxCategory: { type: String, default: 'standard' },
    isGSTInclusive: { type: Boolean, default: false },
    sku: { type: String, sparse: true, unique: true },
    barcode: String,
    stock: { type: Number, default: 0, min: 0 },
    reservedStock: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 10 },
    trackInventory: { type: Boolean, default: true },
    allowBackorder: { type: Boolean, default: false },
    weight: Number,
    dimensions: { length: Number, width: Number, height: Number, unit: { type: String, default: 'cm' } },
    images: [{ url: String, publicId: String, alt: String, sortOrder: { type: Number, default: 0 } }],
    videos: [{ url: String, thumbnail: String, title: String }],
    variants: [variantSchema],
    attributes: { type: Map, of: mongoose.Schema.Types.Mixed },
    tags: [{ type: String, lowercase: true, trim: true }],
    ratings: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
      distribution: { 1: Number, 2: Number, 3: Number, 4: Number, 5: Number },
    },
    salesCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    wishlistCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    isDigital: { type: Boolean, default: false },
    requiresShipping: { type: Boolean, default: true },
    shippingClass: String,
    seo: {
      metaTitle: String,
      metaDescription: String,
      keywords: [String],
      canonicalUrl: String,
      ogTitle: String,
      ogDescription: String,
      ogImage: String,
      schemaMarkup: mongoose.Schema.Types.Mixed,
    },
    bundleItems: [{
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: { type: Number, default: 1 },
      price: Number,
    }],
    relatedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.plugin(softDeletePlugin);

productSchema.virtual('availableStock').get(function () {
  return Math.max(0, this.stock - this.reservedStock);
});

productSchema.virtual('isInStock').get(function () {
  return this.availableStock > 0 || this.allowBackorder;
});

productSchema.virtual('discountPercentage').get(function () {
  if (!this.compareAtPrice || this.compareAtPrice <= this.price) return 0;
  return Math.round(((this.compareAtPrice - this.price) / this.compareAtPrice) * 100);
});

productSchema.pre('save', function (next) {
  if (this.isModified('title') || !this.slug) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + this._id.toString().slice(-6);
  }
  next();
});

productSchema.index({ slug: 1 });
productSchema.index({ vendor: 1, status: 1 });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ brand: 1, status: 1 });
productSchema.index({ status: 1, isFeatured: 1 });
productSchema.index({ 'ratings.average': -1 });
productSchema.index({ salesCount: -1 });
productSchema.index({ price: 1 });
productSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
