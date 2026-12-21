const { calculate } = require('../lib/calculator');
const { validate: validateInput } = require('../lib/validate');
const { AppError } = require('../lib/errors');

function showCalculator(req, res) {
  const hasInput = 'wakeTime' in req.query || 'fallAsleepMinutes' in req.query;

  if (!hasInput) {
    res.render('calculator', {
      title: 'Sleep cycles calculator',
      values: { wakeTime: '', fallAsleepMinutes: 15 },
      errors: {},
      result: null,
    });
    return;
  }

  const { ok, values, errors } = validateInput(req.query);
  if (!ok) {
    res.status(400).render('calculator', {
      title: 'Sleep cycles calculator',
      values: req.query,
      errors,
      result: null,
    });
    return;
  }

  res.render('calculator', {
    title: 'Sleep cycles calculator',
    values,
    errors: {},
    result: calculate(values),
  });
}

function calculateJson(req, res) {
  const { ok, values, errors } = validateInput(req.query);
  if (!ok) {
    throw new AppError('validation', 'Invalid input', errors);
  }
  res.json({ input: values, result: calculate(values), calculatedAt: new Date().toISOString() });
}

module.exports = { showCalculator, calculateJson };
