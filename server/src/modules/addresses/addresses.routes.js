'use strict';

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { authenticate } = require('../../middleware/auth.middleware');
const { success, created, noContent } = require('../../helpers/response.helper');

const addressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  line1: { type: String, required: true },
  line2: String,
  city: { type: String, required: true },
  state: { type: String, required: true },
  country: { type: String, default: 'India' },
  pincode: { type: String, required: true },
  type: { type: String, enum: ['home', 'office', 'other'], default: 'home' },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

const Address = mongoose.models.Address || mongoose.model('Address', addressSchema);

router.get('/', authenticate, async (req, res) => {
  const addresses = await Address.find({ user: req.user.id }).sort({ isDefault: -1, createdAt: -1 });
  success(res, addresses);
});

router.post('/', authenticate, async (req, res) => {
  if (req.body.isDefault) await Address.updateMany({ user: req.user.id }, { isDefault: false });
  const address = await Address.create({ ...req.body, user: req.user.id });
  created(res, address, 'Address added');
});

router.put('/:id', authenticate, async (req, res) => {
  if (req.body.isDefault) await Address.updateMany({ user: req.user.id }, { isDefault: false });
  const address = await Address.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, req.body, { new: true });
  if (!address) return res.status(404).json({ success: false, message: 'Address not found' });
  success(res, address, 'Address updated');
});

router.patch('/:id/default', authenticate, async (req, res) => {
  await Address.updateMany({ user: req.user.id }, { isDefault: false });
  await Address.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, { isDefault: true });
  success(res, {}, 'Default address updated');
});

router.delete('/:id', authenticate, async (req, res) => {
  await Address.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  noContent(res);
});

module.exports = router;
