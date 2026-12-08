module.exports = function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = 500;
  let message = 'Internal server error.';
  let errors;
  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed.';
    errors = Object.values(err.errors).map(field => field.message);
  } else if (err.code === 11000) {
    status = 409;
    message = err.keyPattern?.email ? 'Email already registered.' : 'Record already exists.';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid identifier or field value.';
  } else if (err.status >= 400 && err.status < 500) {
    status = err.status;
    message = err.type === 'entity.parse.failed' ? 'Invalid JSON body.' : err.message;
  } else {
    console.error('[API]', err.name);
  }
  res.status(status).json({ success: false, message, ...(errors && { errors }) });
};
