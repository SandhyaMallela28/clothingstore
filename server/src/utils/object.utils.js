'use strict';

function pick(obj, keys) {
  return keys.reduce((acc, key) => {
    if (Object.prototype.hasOwnProperty.call(obj, key)) acc[key] = obj[key];
    return acc;
  }, {});
}

function omit(obj, keys) {
  const keysSet = new Set(keys);
  return Object.fromEntries(Object.entries(obj).filter(([k]) => !keysSet.has(k)));
}

function deepMerge(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

function removeUndefined(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
}

function flattenObject(obj, prefix = '') {
  return Object.keys(obj).reduce((acc, key) => {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
      Object.assign(acc, flattenObject(obj[key], fullKey));
    } else {
      acc[fullKey] = obj[key];
    }
    return acc;
  }, {});
}

function toObject(map) {
  return Object.fromEntries(map);
}

function isEmpty(obj) {
  if (!obj) return true;
  if (Array.isArray(obj)) return obj.length === 0;
  return Object.keys(obj).length === 0;
}

function safeGet(obj, path, defaultValue = undefined) {
  return path.split('.').reduce((acc, key) => {
    return acc && Object.prototype.hasOwnProperty.call(acc, key) ? acc[key] : defaultValue;
  }, obj);
}

function invertObject(obj) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k]));
}

module.exports = {
  pick,
  omit,
  deepMerge,
  removeUndefined,
  flattenObject,
  toObject,
  isEmpty,
  safeGet,
  invertObject,
};
