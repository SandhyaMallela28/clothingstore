'use strict';

function softDeletePlugin(schema) {
  schema.add({
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
    deletedBy: { type: 'ObjectId', ref: 'User', default: null },
  });

  schema.pre(/^find/, function () {
    if (!this.getOptions().includeDeleted) {
      this.where({ isDeleted: false });
    }
  });

  schema.methods.softDelete = function (userId) {
    this.isDeleted = true;
    this.deletedAt = new Date();
    this.deletedBy = userId;
    return this.save();
  };

  schema.methods.restore = function () {
    this.isDeleted = false;
    this.deletedAt = null;
    this.deletedBy = null;
    return this.save();
  };

  schema.statics.findWithDeleted = function (query) {
    return this.find(query).setOptions({ includeDeleted: true });
  };
}

module.exports = softDeletePlugin;
