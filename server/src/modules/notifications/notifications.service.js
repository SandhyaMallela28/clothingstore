'use strict';

const Notification = require('./notifications.model');
const { emitToUser } = require('../../sockets');
const { getPagination, buildPaginatedResult } = require('../../helpers/pagination.helper');

async function createNotification(data) {
  const notification = await Notification.create(data);
  emitToUser(data.user.toString(), 'notification', notification);
  return notification;
}

async function processNotification(data) {
  const { userId, type, title, body, actionUrl, imageUrl, channels = ['in_app'], priority = 'medium', meta } = data;

  await createNotification({
    user: userId,
    type,
    title,
    body,
    actionUrl,
    imageUrl,
    channel: channels,
    priority,
    data: meta,
  });

  if (channels.includes('email') && data.email) {
    const { addEmailJob } = require('../../queues');
    await addEmailJob({ to: data.email, subject: title, html: `<p>${body}</p>` });
  }

  if (channels.includes('sms') && data.phone) {
    const { addSmsJob } = require('../../queues');
    await addSmsJob(data.phone, body);
  }
}

async function getNotifications(userId, query) {
  const { page, limit, skip } = getPagination(query);
  const filter = { user: userId };
  if (query.isRead !== undefined) filter.isRead = query.isRead === 'true';

  const [docs, total] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
  ]);

  const unreadCount = await Notification.countDocuments({ user: userId, isRead: false });
  return { ...buildPaginatedResult(docs, total, page, limit), unreadCount };
}

async function markAsRead(userId, notificationId) {
  await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true, readAt: new Date() }
  );
}

async function markAllAsRead(userId) {
  await Notification.updateMany({ user: userId, isRead: false }, { isRead: true, readAt: new Date() });
}

async function deleteNotification(userId, notificationId) {
  await Notification.findOneAndDelete({ _id: notificationId, user: userId });
}

module.exports = { createNotification, processNotification, getNotifications, markAsRead, markAllAsRead, deleteNotification };
