'use strict';

const VENDOR_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  REJECTED: 'rejected',
  DEACTIVATED: 'deactivated',
  UNDER_REVIEW: 'under_review',
};

const KYC_STATUS = {
  NOT_SUBMITTED: 'not_submitted',
  PENDING: 'pending',
  UNDER_REVIEW: 'under_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  RESUBMIT_REQUIRED: 'resubmit_required',
};

const VENDOR_PLAN = {
  FREE: 'free',
  BASIC: 'basic',
  PRO: 'pro',
  ENTERPRISE: 'enterprise',
};

const BUSINESS_TYPE = {
  INDIVIDUAL: 'individual',
  SOLE_PROPRIETORSHIP: 'sole_proprietorship',
  PARTNERSHIP: 'partnership',
  PRIVATE_LIMITED: 'private_limited',
  PUBLIC_LIMITED: 'public_limited',
  LLP: 'llp',
};

const WITHDRAWAL_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
};

const MIN_WITHDRAWAL_AMOUNT = 100;    // INR
const MAX_WITHDRAWAL_AMOUNT = 100000; // INR
const WITHDRAWAL_PROCESSING_DAYS = 3;

module.exports = {
  VENDOR_STATUS,
  KYC_STATUS,
  VENDOR_PLAN,
  BUSINESS_TYPE,
  WITHDRAWAL_STATUS,
  MIN_WITHDRAWAL_AMOUNT,
  MAX_WITHDRAWAL_AMOUNT,
  WITHDRAWAL_PROCESSING_DAYS,
};
