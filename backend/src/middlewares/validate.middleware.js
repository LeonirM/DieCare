const { sendError } = require('../utils/response');

const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.body);
    req.body = parsed;
    next();
  } catch (error) {
    if (error.errors) {
      const formattedErrors = error.errors.reduce((acc, err) => {
        const field = err.path.join('.');
        acc[field] = err.message;
        return acc;
      }, {});
      return sendError(res, 'Validation failed', formattedErrors, 400);
    }
    return sendError(res, error.message || 'Validation error', null, 400);
  }
};

module.exports = validate;
