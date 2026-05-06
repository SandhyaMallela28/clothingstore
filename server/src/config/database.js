'use strict';

const mongoose = require('mongoose');
const logger = require('./logger');

const MONGODB_OPTIONS = {
  autoIndex: process.env.NODE_ENV !== 'production',
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
  minPoolSize: 2,
  connectTimeoutMS: 10000,
};

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not defined');

  mongoose.connection.on('connected', () => logger.info('MongoDB connected'));
  mongoose.connection.on('error', (err) => logger.error('MongoDB error', { error: err.message }));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));

  await mongoose.connect(uri, MONGODB_OPTIONS);
  logger.info(`MongoDB connected to: ${mongoose.connection.name}`);
}

module.exports = { connectDatabase };
