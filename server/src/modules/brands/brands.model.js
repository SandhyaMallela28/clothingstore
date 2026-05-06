'use strict';

const mongoose = require('mongoose');
const slugify = require('slugify');
const softDeletePlugin = require('../../plugins/softDelete.plugin');

const brandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, unique: true, lowercase: true },
    description: { type: String, trim: true, maxlength: 500 },
    logo: { type: String },
    logoPublicId: { type: String, select: false },
    coverImage: { type: String },
    website: { type: String },
    isActive: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false },
    isBrandVerified: { type: Boolean, default: false },
    productCount: { type: Number, default: 0 },
    seo: {
      metaTitle: String,
      metaDescription: String,
      keywords: [String],
    },
  },
  { timestamps: true }
);

brandSchema.plugin(softDeletePlugin);

brandSchema.pre('save', function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

brandSchema.index({ slug: 1 });
brandSchema.index({ name: 'text' });

module.exports = mongoose.model('Brand', brandSchema);
