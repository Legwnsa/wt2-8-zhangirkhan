const STATUS = { validation: 400, not_found: 404, conflict: 409 };
const NAMES = { validation: 'ValidationError', not_found: 'NotFound', conflict: 'Conflict' };
const TITLES = { 400: 'Bad Request', 404: 'Not Found', 409: 'Conflict', 500: 'Internal Server Error' };

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = STATUS[err.type] || err.status || err.statusCode || 500;
  if (status < 400 || status > 599) status = 500;

  const isApi = req.originalUrl.startsWith('/api/');
  let message = err.message;

  if (status === 500) {
    console.error(err.stack);
    message = 'Something went wrong on the server';
  }

  if (isApi) {
    const body = { error: NAMES[err.type] || TITLES[status] || 'Error', message };
    if (err.details) body.details = err.details;
    return res.status(status).json(body);
  }

  if ((err.type === 'validation' || err.type === 'conflict') && res.locals.formView) {
    return res.status(status).render(res.locals.formView, {
      title: 'Habit form',
      habit: res.locals.formValues,
      errors: err.details || {},
      formError: err.details ? '' : message,
    });
  }

  res.status(status).render('error', {
    title: TITLES[status] || 'Error',
    status,
    message,
    details: err.details || {},
  });
}

module.exports = errorHandler;
