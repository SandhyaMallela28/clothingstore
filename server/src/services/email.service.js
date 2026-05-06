'use strict';

const nodemailer = require('nodemailer');
const handlebars = require('handlebars');
const fs = require('fs');
const path = require('path');
const logger = require('../config/logger');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return transporter;
}

function renderTemplate(templateName, variables) {
  const templatePath = path.join(__dirname, '../templates/emails', `${templateName}.hbs`);
  if (fs.existsSync(templatePath)) {
    const source = fs.readFileSync(templatePath, 'utf8');
    const compiled = handlebars.compile(source);
    return compiled(variables);
  }
  return `<p>${JSON.stringify(variables)}</p>`;
}

async function sendEmail({ to, subject, template, variables = {}, html, text }) {
  const t = getTransporter();
  const htmlContent = html || renderTemplate(template, variables);

  const info = await t.sendMail({
    from: `"${process.env.SMTP_FROM_NAME || 'ClothingStore'}" <${process.env.SMTP_FROM_EMAIL || 'noreply@clothingstore.com'}>`,
    to: Array.isArray(to) ? to.join(',') : to,
    subject,
    html: htmlContent,
    text: text || htmlContent.replace(/<[^>]*>/g, ''),
  });

  logger.info('Email sent', { messageId: info.messageId, to, subject });
  return info;
}

async function sendWelcomeEmail(user) {
  return sendEmail({
    to: user.email,
    subject: 'Welcome to ClothingStore!',
    template: 'welcome',
    variables: { name: user.firstName, appUrl: process.env.CLIENT_URL },
  });
}

async function sendOtpEmail(email, otp, purpose = 'verification') {
  return sendEmail({
    to: email,
    subject: `Your ClothingStore OTP`,
    template: 'otp',
    variables: { otp, purpose, expiryMinutes: process.env.OTP_EXPIRY_MINUTES || 10 },
  });
}

async function sendPasswordResetEmail(email, resetLink) {
  return sendEmail({
    to: email,
    subject: 'Reset your ClothingStore password',
    template: 'password-reset',
    variables: { resetLink, expiryHours: 1 },
  });
}

async function sendOrderConfirmationEmail(email, order) {
  return sendEmail({
    to: email,
    subject: `Order #${order.orderNumber} Confirmed`,
    template: 'order-confirmation',
    variables: { order, clientUrl: process.env.CLIENT_URL },
  });
}

async function sendVendorApprovalEmail(email, vendor) {
  return sendEmail({
    to: email,
    subject: 'Your vendor account has been approved',
    template: 'vendor-approved',
    variables: { vendor, vendorUrl: process.env.VENDOR_URL },
  });
}

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendOtpEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
  sendVendorApprovalEmail,
};
