'use strict';

const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const { createClient } = require('redis');
const logger = require('../config/logger');
const { verifyAccessToken } = require('../services/jwt.service');

let io = null;

function initSocketServer(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
      credentials: true,
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // ── Redis Adapter for horizontal scaling ──────────────────
  if (process.env.NODE_ENV === 'production') {
    const pubClient = createClient({
      socket: { host: process.env.REDIS_HOST, port: parseInt(process.env.REDIS_PORT || '6379') },
      password: process.env.REDIS_PASSWORD || undefined,
    });
    const subClient = pubClient.duplicate();
    Promise.all([pubClient.connect(), subClient.connect()]).then(() => {
      io.adapter(createAdapter(pubClient, subClient));
      logger.info('Socket.io Redis adapter initialized');
    });
  }

  // ── Auth middleware ───────────────────────────────────────
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = verifyAccessToken(token);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { userId } = socket;
    logger.info(`Socket connected: ${socket.id} [user: ${userId}]`);

    socket.join(`user:${userId}`);

    // ── Chat ──────────────────────────────────────────────
    socket.on('chat:join', (chatId) => socket.join(`chat:${chatId}`));
    socket.on('chat:leave', (chatId) => socket.leave(`chat:${chatId}`));
    socket.on('chat:typing', ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit('chat:typing', { userId, chatId });
    });
    socket.on('chat:message', async ({ chatId, message }) => {
      const { createChatMessage } = require('../modules/chats/chats.service');
      const msg = await createChatMessage({ chatId, senderId: userId, message });
      io.to(`chat:${chatId}`).emit('chat:message', msg);
    });

    // ── Order tracking ────────────────────────────────────
    socket.on('order:track', (orderId) => socket.join(`order:${orderId}`));

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id} [user: ${userId}]`);
    });
  });

  logger.info('Socket.io server initialized');
  return io;
}

function getIo() {
  return io;
}

function emitToUser(userId, event, data) {
  io?.to(`user:${userId}`).emit(event, data);
}

function emitToRoom(room, event, data) {
  io?.to(room).emit(event, data);
}

function broadcastOrderUpdate(orderId, data) {
  io?.to(`order:${orderId}`).emit('order:updated', data);
}

module.exports = { initSocketServer, getIo, emitToUser, emitToRoom, broadcastOrderUpdate };
