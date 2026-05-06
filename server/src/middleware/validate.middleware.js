'use strict';

const { ValidationError } = require('./error.middleware');

function validate(schema) {
  return (req, _res, next) => {
    const { error, value } = schema.validate(
      { body: req.body, params: req.params, query: req.query },
      { abortEarly: false, stripUnknown: true }
    );

    if (error) {
      const errors = error.details.map((d) => ({
        field: d.path.slice(1).join('.'),
        message: d.message.replace(/['"]/g, ''),
      }));
      throw new ValidationError(errors);
    }

    req.body = value.body || req.body;
    req.params = value.params || req.params;
    req.query = value.query || req.query;
    next();
  };
}

function validateZod(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse({ body: req.body, params: req.params, query: req.query });
    if (!result.success) {
      const errors = result.error.issues.map((i) => ({
        field: i.path.slice(1).join('.'),
        message: i.message,
      }));
      throw new ValidationError(errors);
    }
    const data = result.data;
    if (data.body) req.body = data.body;
    if (data.params) req.params = data.params;
    if (data.query) req.query = data.query;
    next();
  };
}

module.exports = { validate, validateZod };
