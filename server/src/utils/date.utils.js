'use strict';

const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
const relativeTime = require('dayjs/plugin/relativeTime');

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);

const DEFAULT_TZ = 'Asia/Kolkata';

function now() {
  return dayjs().toDate();
}

function addMinutes(date, minutes) {
  return dayjs(date).add(minutes, 'minute').toDate();
}

function addHours(date, hours) {
  return dayjs(date).add(hours, 'hour').toDate();
}

function addDays(date, days) {
  return dayjs(date).add(days, 'day').toDate();
}

function addMonths(date, months) {
  return dayjs(date).add(months, 'month').toDate();
}

function isExpired(date) {
  return dayjs(date).isBefore(dayjs());
}

function isAfter(date, ref) {
  return dayjs(date).isAfter(dayjs(ref));
}

function isBefore(date, ref) {
  return dayjs(date).isBefore(dayjs(ref));
}

function formatDate(date, format = 'DD MMM YYYY') {
  return dayjs(date).tz(DEFAULT_TZ).format(format);
}

function formatDateTime(date) {
  return dayjs(date).tz(DEFAULT_TZ).format('DD MMM YYYY, hh:mm A');
}

function fromNow(date) {
  return dayjs(date).fromNow();
}

function diffInDays(from, to) {
  return dayjs(to || new Date()).diff(dayjs(from), 'day');
}

function diffInMinutes(from, to) {
  return dayjs(to || new Date()).diff(dayjs(from), 'minute');
}

function startOfDay(date) {
  return dayjs(date).startOf('day').toDate();
}

function endOfDay(date) {
  return dayjs(date).endOf('day').toDate();
}

function startOfMonth(date) {
  return dayjs(date).startOf('month').toDate();
}

function endOfMonth(date) {
  return dayjs(date).endOf('month').toDate();
}

function getDateRange(period) {
  const ranges = {
    today: { from: startOfDay(new Date()), to: endOfDay(new Date()) },
    yesterday: { from: startOfDay(addDays(new Date(), -1)), to: endOfDay(addDays(new Date(), -1)) },
    last7days: { from: addDays(startOfDay(new Date()), -6), to: endOfDay(new Date()) },
    last30days: { from: addDays(startOfDay(new Date()), -29), to: endOfDay(new Date()) },
    thisMonth: { from: startOfMonth(new Date()), to: endOfMonth(new Date()) },
    lastMonth: {
      from: startOfMonth(addMonths(new Date(), -1)),
      to: endOfMonth(addMonths(new Date(), -1)),
    },
  };
  return ranges[period] || null;
}

module.exports = {
  now,
  addMinutes,
  addHours,
  addDays,
  addMonths,
  isExpired,
  isAfter,
  isBefore,
  formatDate,
  formatDateTime,
  fromNow,
  diffInDays,
  diffInMinutes,
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  getDateRange,
};
