'use strict';

const { createClient } = require('redis');
const logger = require('./logger');

let redisClient = null;

async function connectRedis() {
  redisClient = createClient({
    socket: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      tls: process.env.REDIS_TLS === 'true',
      reconnectStrategy: (retries) => Math.min(retries * 100, 3000),
    },
    password: process.env.REDIS_PASSWORD || undefined,
  });

  redisClient.on('connect', () => logger.info('Redis connected'));
  redisClient.on('error', (err) => logger.error('Redis error', { error: err.message }));
  redisClient.on('reconnecting', () => logger.warn('Redis reconnecting'));

  await redisClient.connect();
  return redisClient;
}

function getRedis() {
  return redisClient;
}

async function setCache(key, value, ttlSeconds = 300) {
  if (!redisClient) return;
  await redisClient.setEx(key, ttlSeconds, JSON.stringify(value));
}

async function getCache(key) {
  if (!redisClient) return null;
  const data = await redisClient.get(key);
  return data ? JSON.parse(data) : null;
}

async function delCache(key) {
  if (!redisClient) return;
  await redisClient.del(key);
}

async function delCachePattern(pattern) {
  if (!redisClient) return;
  const keys = await redisClient.keys(pattern);
  if (keys.length) await redisClient.del(keys);
}

module.exports = { connectRedis, getRedis, setCache, getCache, delCache, delCachePattern };
