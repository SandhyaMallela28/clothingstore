'use strict';

const ROLE_PERMISSIONS = {
  super_admin: ['*'],
  admin: [
    'user.view', 'user.update', 'user.deactivate',
    'vendor.view', 'vendor.approve', 'vendor.reject', 'vendor.suspend',
    'product.view', 'product.approve', 'product.reject', 'product.delete',
    'order.view', 'order.manage', 'order.cancel',
    'payment.view', 'refund.approve',
    'coupon.create', 'coupon.update', 'coupon.delete',
    'analytics.view', 'audit-logs.view',
    'settings.view', 'settings.update',
    'category.create', 'category.update', 'category.delete',
    'brand.create', 'brand.update', 'brand.delete',
    'banner.create', 'banner.update', 'banner.delete',
    'blog.create', 'blog.update', 'blog.delete',
  ],
  vendor: [
    'product.create', 'product.update', 'product.delete',
    'order.view', 'order.manage',
    'analytics.view',
    'wallet.view', 'withdrawal.request',
    'coupon.create',
    'chat.create', 'chat.view',
  ],
  customer: [
    'order.create', 'order.view', 'order.cancel',
    'review.create', 'review.update',
    'cart.manage', 'wishlist.manage',
    'wallet.view',
    'profile.update', 'address.manage',
    'chat.create', 'chat.view',
    'support.create',
  ],
  support: [
    'user.view', 'order.view', 'ticket.view', 'ticket.update',
    'dispute.view', 'dispute.update',
    'chat.view',
  ],
  manager: [
    'user.view', 'vendor.view', 'product.view', 'order.view', 'order.manage',
    'analytics.view', 'report.view',
    'category.create', 'category.update',
    'brand.create', 'brand.update',
  ],
};

async function hasPermission(role, permission) {
  const rolePerms = ROLE_PERMISSIONS[role] || [];
  if (rolePerms.includes('*')) return true;
  return rolePerms.includes(permission) || rolePerms.includes(permission.split('.')[0] + '.*');
}

async function getRolePermissions(role) {
  return ROLE_PERMISSIONS[role] || [];
}

async function getAllPermissions() {
  return ROLE_PERMISSIONS;
}

module.exports = { hasPermission, getRolePermissions, getAllPermissions };
