const { AppError } = require('../lib/errors');

function rangeMessage(label, min, max, unit) {
  if (min !== undefined && max !== undefined) return `${label} must be between ${min} and ${max}${unit}`;
  if (min !== undefined) return `${label} must be at least ${min}${unit}`;
  return `${label} must be at most ${max}${unit}`;
}

function checkValue(rule, text, label) {
  const { type, min, max } = rule;

  if (type === 'string') {
    if ((min !== undefined && text.length < min) || (max !== undefined && text.length > max)) {
      return { error: rangeMessage(label, min, max, ' characters') };
    }
    return { value: text };
  }

  if (type === 'number' || type === 'integer') {
    const pattern = type === 'integer' ? /^-?\d+$/ : /^-?\d+(\.\d+)?$/;
    if (!pattern.test(text)) {
      return { error: `${label} must be ${type === 'integer' ? 'a whole number' : 'a number'}` };
    }
    const number = Number(text);
    if ((min !== undefined && number < min) || (max !== undefined && number > max)) {
      return { error: rangeMessage(label, min, max, '') };
    }
    return { value: number };
  }

  if (type === 'date') {
    const date = new Date(`${text}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
      return { error: `${label} must be a valid date (YYYY-MM-DD)` };
    }
    return { value: text };
  }

  if (type === 'enum') {
    if (!rule.values.includes(text)) {
      return { error: `${label} must be one of: ${rule.values.join(', ')}` };
    }
    return { value: text };
  }

  throw new Error(`Unknown type in schema: ${type}`);
}

function checkSchema(schema, body) {
  const errors = {};
  const values = {};

  for (const [field, rule] of Object.entries(schema)) {
    const raw = body[field];

    if (rule.type === 'boolean') {
      values[field] = raw === 'on' || raw === 'true' || raw === true;
      continue;
    }

    if (Array.isArray(raw)) {
      errors[field] = `${rule.label || field} must be a single value`;
      continue;
    }

    const text = raw === undefined || raw === null ? '' : String(raw).trim();
    if (text === '') {
      if (rule.required) errors[field] = `${rule.label || field} is required`;
      continue;
    }

    const result = checkValue(rule, text, rule.label || field);
    if (result.error) errors[field] = result.error;
    else values[field] = result.value;
  }

  return { errors, values };
}

function validate(schema, view) {
  return (req, res, next) => {
    if (view) {
      res.locals.formView = view;
      res.locals.formValues = { ...req.body, id: req.params.id };
    }

    const { errors, values } = checkSchema(schema, req.body || {});
    if (Object.keys(errors).length > 0) {
      return next(new AppError('validation', 'Please fix the errors below', errors));
    }

    req.body = values;
    next();
  };
}

module.exports = { validate, checkSchema };
