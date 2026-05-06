'use strict';

function chunk(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

function unique(array, key) {
  if (!key) return [...new Set(array)];
  const seen = new Set();
  return array.filter((item) => {
    const k = typeof key === 'function' ? key(item) : item[key];
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function groupBy(array, key) {
  return array.reduce((acc, item) => {
    const k = typeof key === 'function' ? key(item) : item[key];
    if (!acc[k]) acc[k] = [];
    acc[k].push(item);
    return acc;
  }, {});
}

function flatten(array) {
  return array.flat(Infinity);
}

function sortBy(array, key, direction = 'asc') {
  return [...array].sort((a, b) => {
    const aVal = typeof key === 'function' ? key(a) : a[key];
    const bVal = typeof key === 'function' ? key(b) : b[key];
    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });
}

function sumBy(array, key) {
  return array.reduce((sum, item) => {
    const val = typeof key === 'function' ? key(item) : item[key];
    return sum + (Number(val) || 0);
  }, 0);
}

function intersect(a, b) {
  const setB = new Set(b.map(String));
  return a.filter((item) => setB.has(String(item)));
}

function difference(a, b) {
  const setB = new Set(b.map(String));
  return a.filter((item) => !setB.has(String(item)));
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function paginate(array, page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  return array.slice(offset, offset + limit);
}

module.exports = {
  chunk,
  unique,
  groupBy,
  flatten,
  sortBy,
  sumBy,
  intersect,
  difference,
  shuffle,
  paginate,
};
