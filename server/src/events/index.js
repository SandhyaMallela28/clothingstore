'use strict';

const EventEmitter = require('events');
const logger = require('../config/logger');

class AppEventEmitter extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(50);
  }

  safeEmit(event, ...args) {
    try {
      this.emit(event, ...args);
    } catch (err) {
      logger.error(`Event handler error [${event}]:`, err);
    }
  }
}

const emitter = new AppEventEmitter();

// Register all event listeners
require('./order.events')(emitter);
require('./user.events')(emitter);
require('./vendor.events')(emitter);
require('./payment.events')(emitter);
require('./notification.events')(emitter);

module.exports = emitter;
