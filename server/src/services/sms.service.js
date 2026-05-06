'use strict';

const twilio = require('twilio');
const logger = require('../config/logger');

let client = null;

function getTwilioClient() {
  if (!client) {
    client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return client;
}

async function sendSms(to, message) {
  if (process.env.NODE_ENV === 'test') {
    logger.info('SMS (test mode)', { to, message });
    return { sid: 'test-sid' };
  }

  const c = getTwilioClient();
  const result = await c.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER,
    to,
  });

  logger.info('SMS sent', { sid: result.sid, to });
  return result;
}

async function sendOtpSms(phone, otp) {
  const message = `Your ClothingStore OTP is: ${otp}. Valid for ${process.env.OTP_EXPIRY_MINUTES || 10} minutes. Do not share this with anyone.`;
  return sendSms(phone, message);
}

async function sendOrderSms(phone, orderNumber) {
  const message = `ClothingStore: Your order #${orderNumber} has been confirmed. Track it at ${process.env.CLIENT_URL}/orders`;
  return sendSms(phone, message);
}

module.exports = { sendSms, sendOtpSms, sendOrderSms };
