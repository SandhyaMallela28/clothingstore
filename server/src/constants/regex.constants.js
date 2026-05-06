'use strict';

const REGEX = {
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  PHONE_IN: /^\+?[6-9]\d{9}$/,                          // Indian mobile numbers
  PHONE_INTL: /^\+?[1-9]\d{9,14}$/,                     // International
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
  GST: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
  PAN: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
  PINCODE: /^[1-9][0-9]{5}$/,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  MONGO_ID: /^[a-fA-F0-9]{24}$/,
  URL: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/,
  HEX_COLOR: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
  IFSC: /^[A-Z]{4}0[A-Z0-9]{6}$/,                       // Indian bank IFSC code
  BANK_ACCOUNT: /^\d{9,18}$/,
  AADHAR: /^\d{12}$/,
  OTP: /^\d{6}$/,
  ALPHANUMERIC: /^[a-zA-Z0-9]+$/,
  ALPHA_SPACE: /^[a-zA-Z\s]+$/,
};

module.exports = { REGEX };
