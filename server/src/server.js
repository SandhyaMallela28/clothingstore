'use strict';

require('dotenv').config();
require('express-async-errors');

const http = require('http');
const app = require('./app');
const { connectDatabase } = require('./config/database');
const { connectRedis } = require('./config/redis');
const { initSocketServer } = require('./sockets');
const { initQueues } = require('./queues');
const { initCronJobs } = require('./services/cron.service');
const logger = require('./config/logger');
const { validateEnv } = require('./config/env.validator');

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  validateEnv();

  await connectDatabase();
  await connectRedis();

  const server = http.createServer(app);

  initSocketServer(server);
  await initQueues();
  initCronJobs();

  server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV}]`);
    logger.info(`Swagger docs: http://localhost:${PORT}/api/docs`);
    logger.info(`Health check: http://localhost:${PORT}/health`);
  });

  const shutdown = async (signal) => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(async () => {
      const mongoose = require('mongoose');
      const { getRedis } = require('./config/redis');
      await mongoose.connection.close();
      const redis = getRedis();
      if (redis) await redis.quit();
      logger.info('Server shutdown complete');
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 30000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('UnhandledRejection', { reason: String(reason) });
  });

  process.on('uncaughtException', (err) => {
    logger.error('UncaughtException', { message: err.message, stack: err.stack });
    process.exit(1);
  });
}

bootstrap().catch((err) => {
  console.error('Bootstrap failed:', err.message);
  process.exit(1);
});
