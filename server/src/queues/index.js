'use strict';

const { Queue, Worker, QueueEvents } = require('bullmq');
const { getRedis } = require('../config/redis');
const logger = require('../config/logger');

const queues = {};
const workers = [];

const QUEUE_NAMES = {
  EMAIL: 'email',
  SMS: 'sms',
  NOTIFICATION: 'notification',
  ANALYTICS: 'analytics',
  EXPORT: 'export',
  IMPORT: 'import',
  SETTLEMENT: 'settlement',
  INVOICE: 'invoice',
  MEDIA: 'media',
};

function getConnection() {
  return {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
  };
}

async function initQueues() {
  const connection = getConnection();

  Object.values(QUEUE_NAMES).forEach((name) => {
    queues[name] = new Queue(name, {
      connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 200 },
      },
    });
  });

  // ── Email Worker ──────────────────────────────────────────
  const emailWorker = new Worker(QUEUE_NAMES.EMAIL, async (job) => {
    const { sendEmail } = require('../services/email.service');
    await sendEmail(job.data);
  }, { connection, concurrency: 5 });

  // ── SMS Worker ────────────────────────────────────────────
  const smsWorker = new Worker(QUEUE_NAMES.SMS, async (job) => {
    const { sendSms } = require('../services/sms.service');
    await sendSms(job.data.to, job.data.message);
  }, { connection, concurrency: 5 });

  // ── Notification Worker ────────────────────────────────────
  const notifWorker = new Worker(QUEUE_NAMES.NOTIFICATION, async (job) => {
    const { processNotification } = require('../modules/notifications/notifications.service');
    await processNotification(job.data);
  }, { connection, concurrency: 10 });

  // ── Analytics Worker ───────────────────────────────────────
  const analyticsWorker = new Worker(QUEUE_NAMES.ANALYTICS, async (job) => {
    const { processAnalyticsEvent } = require('../modules/analytics/analytics.service');
    await processAnalyticsEvent(job.data);
  }, { connection, concurrency: 20 });

  // ── Invoice Worker ─────────────────────────────────────────
  const invoiceWorker = new Worker(QUEUE_NAMES.INVOICE, async (job) => {
    const { generateInvoice } = require('../modules/invoices/invoices.service');
    await generateInvoice(job.data);
  }, { connection, concurrency: 3 });

  // ── Settlement Worker ──────────────────────────────────────
  const settlementWorker = new Worker(QUEUE_NAMES.SETTLEMENT, async (job) => {
    const { processSettlement } = require('../modules/wallets/wallets.service');
    await processSettlement(job.data);
  }, { connection, concurrency: 2 });

  const allWorkers = [emailWorker, smsWorker, notifWorker, analyticsWorker, invoiceWorker, settlementWorker];

  allWorkers.forEach((w) => {
    w.on('completed', (job) => logger.info(`Job completed: ${w.name}:${job.id}`));
    w.on('failed', (job, err) => logger.error(`Job failed: ${w.name}:${job?.id}`, { error: err.message }));
    workers.push(w);
  });

  logger.info(`Queues initialized: ${Object.keys(queues).join(', ')}`);
}

function getQueue(name) {
  return queues[name];
}

async function addEmailJob(data, opts = {}) {
  return queues[QUEUE_NAMES.EMAIL]?.add('send-email', data, opts);
}

async function addSmsJob(to, message, opts = {}) {
  return queues[QUEUE_NAMES.SMS]?.add('send-sms', { to, message }, opts);
}

async function addNotificationJob(data, opts = {}) {
  return queues[QUEUE_NAMES.NOTIFICATION]?.add('push-notification', data, opts);
}

async function addAnalyticsJob(data, opts = {}) {
  return queues[QUEUE_NAMES.ANALYTICS]?.add('track-event', data, { ...opts, priority: 10 });
}

async function addInvoiceJob(data, opts = {}) {
  return queues[QUEUE_NAMES.INVOICE]?.add('generate-invoice', data, opts);
}

async function addSettlementJob(data, opts = {}) {
  return queues[QUEUE_NAMES.SETTLEMENT]?.add('process-settlement', data, opts);
}

module.exports = {
  initQueues,
  getQueue,
  addEmailJob,
  addSmsJob,
  addNotificationJob,
  addAnalyticsJob,
  addInvoiceJob,
  addSettlementJob,
  QUEUE_NAMES,
};
