'use strict';

const usersService = require('./users.service');
const { success, created, paginated, noContent } = require('../../helpers/response.helper');

async function getProfile(req, res) {
  const user = await usersService.getUserById(req.user.id);
  success(res, user, 'Profile fetched');
}

async function updateProfile(req, res) {
  const user = await usersService.updateUser(req.user.id, req.body);
  success(res, user, 'Profile updated');
}

async function updateAvatar(req, res) {
  const data = await usersService.updateAvatar(req.user.id, req.file);
  success(res, data, 'Avatar updated');
}

async function getUsers(req, res) {
  const result = await usersService.getUsers(req.query);
  paginated(res, result, 'Users fetched');
}

async function getUserById(req, res) {
  const user = await usersService.getUserById(req.params.id);
  success(res, user, 'User fetched');
}

async function updateUser(req, res) {
  const user = await usersService.updateUser(req.params.id, req.body);
  success(res, user, 'User updated');
}

async function deactivateUser(req, res) {
  await usersService.deactivateUser(req.params.id, req.user.id);
  success(res, {}, 'User deactivated');
}

async function activateUser(req, res) {
  await usersService.activateUser(req.params.id);
  success(res, {}, 'User activated');
}

async function deleteUser(req, res) {
  await usersService.deleteUser(req.params.id, req.user.id);
  noContent(res);
}

async function getUserStats(req, res) {
  const stats = await usersService.getUserStats();
  success(res, stats, 'User stats fetched');
}

module.exports = {
  getProfile,
  updateProfile,
  updateAvatar,
  getUsers,
  getUserById,
  updateUser,
  deactivateUser,
  activateUser,
  deleteUser,
  getUserStats,
};
