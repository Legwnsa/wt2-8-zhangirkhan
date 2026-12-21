const test = require('node:test');
const assert = require('node:assert');
const { checkSchema } = require('../middlewares/validate');
const { habitSchema } = require('../lib/habit-schema');

const valid = {
  name: 'Morning run',
  frequency: 'daily',
  targetPerWeek: '5',
  category: 'sport',
  startDate: '2026-09-01',
};

test('valid body: no errors and values have the right types', () => {
  const { errors, values } = checkSchema(habitSchema, valid);
  assert.deepStrictEqual(errors, {});
  assert.strictEqual(values.targetPerWeek, 5);
  assert.strictEqual(values.archived, false);
});

test('required fields: all errors are collected at once', () => {
  const { errors } = checkSchema(habitSchema, {});
  assert.deepStrictEqual(Object.keys(errors).sort(), ['category', 'frequency', 'name', 'startDate', 'targetPerWeek']);
});

test('string: too short name', () => {
  const { errors } = checkSchema(habitSchema, { ...valid, name: 'a' });
  assert.ok(errors.name);
});

test('integer: not a whole number and out of range', () => {
  assert.ok(checkSchema(habitSchema, { ...valid, targetPerWeek: '2.5' }).errors.targetPerWeek);
  assert.ok(checkSchema(habitSchema, { ...valid, targetPerWeek: '8' }).errors.targetPerWeek);
  assert.ok(checkSchema(habitSchema, { ...valid, targetPerWeek: '0' }).errors.targetPerWeek);
});

test('enum: value that is not allowed', () => {
  const { errors } = checkSchema(habitSchema, { ...valid, category: 'magic' });
  assert.ok(errors.category);
});

test('date: invalid date', () => {
  assert.ok(checkSchema(habitSchema, { ...valid, startDate: '2026-02-31' }).errors.startDate);
  assert.ok(checkSchema(habitSchema, { ...valid, startDate: 'tomorrow' }).errors.startDate);
});
