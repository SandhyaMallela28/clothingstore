'use strict';

const cron = require('node-cron');
const logger = require('../config/logger');

const jobs = [];

function schedule(name, expression, handler) {
  const job = cron.schedule(expression, async () => {
    logger.info(`Cron job started: ${name}`);
    try {
      await handler();
      logger.info(`Cron job completed: ${name}`);
    } catch (err) {
      logger.error(`Cron job failed: ${name}`, { error: err.message });
    }
  }, { timezone: process.env.DEFAULT_TIMEZONE || 'Asia/Kolkata' });

  jobs.push({ name, job });
  return job;
}

function initCronJobs() {
  // Expire old sessions every hour
  schedule('expire-sessions', '0 * * * *', async () => {
    const Session = require('../modules/sessions/sessions.model');
    await Session.deleteMany({ expiresAt: { $lt: new Date() } });
  });

  // Unlock locked accounts after lock duration
  schedule('unlock-accounts', '*/30 * * * *', async () => {
    const User = require('../modules/users/users.model');
    const lockDuration = parseInt(process.env.ACCOUNT_LOCK_DURATION_MINUTES || '30');
    const cutoff = new Date(Date.now() - lockDuration * 60 * 1000);
    await User.updateMany(
      { isLocked: true, lockedAt: { $lt: cutoff } },
      { $set: { isLocked: false, loginAttempts: 0 }, $unset: { lockedAt: '' } }
    );
  });

  // Process settlement cycles daily at midnight
  schedule('settlement-cycle', '0 0 * * *', async () => {
    const { processSettlements } = require('../modules/wallets/wallets.service');
    await processSettlements();
  });

  // Clean up expired coupons weekly
  schedule('expire-coupons', '0 2 * * 0', async () => {
    const Coupon = require('../modules/coupons/coupons.model');
    await Coupon.updateMany(
      { validUntil: { $lt: new Date() }, isActive: true },
      { $set: { isActive: false } }
    );
  });

  // Generate analytics snapshots daily
  schedule('analytics-snapshot', '0 1 * * *', async () => {
    const { generateDailySnapshot } = require('../modules/analytics/analytics.service');
    await generateDailySnapshot();
  });

  // Cleanup old audit logs (keep 90 days)
  schedule('cleanup-audit-logs', '0 3 * * 0', async () => {
    const AuditLog = require('../modules/audit-logs/auditLogs.model');
    const cutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    await AuditLog.deleteMany({ createdAt: { $lt: cutoff } });
  });

  logger.info(`Cron jobs initialized: ${jobs.map((j) => j.name).join(', ')}`);
}

function stopAll() {
  jobs.forEach(({ job }) => job.stop());
}

module.exports = { initCronJobs, stopAll };
