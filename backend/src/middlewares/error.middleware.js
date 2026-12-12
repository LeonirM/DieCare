const { sendError } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error('[DiaCare Error]', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  // Handle Mongoose / Mongo bulk duplicate key error
  if (err.code === 11000) {
    statusCode = 400;
    const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'record';
    message = `A duplicate ${field} already exists.`;
  }


  // Handle Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    errors = Object.values(err.errors).reduce((acc, el) => {
      acc[el.path] = el.message;
      return acc;
    }, {});
  }

  return sendError(res, message, errors, statusCode);
};

module.exports = errorHandler;
