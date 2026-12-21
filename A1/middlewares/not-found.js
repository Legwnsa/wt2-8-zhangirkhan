const { AppError } = require('../lib/errors');

function notFound(req, res, next) {
  next(new AppError('not_found', `Route ${req.method} ${req.originalUrl} was not found`));
}

module.exports = notFound;
