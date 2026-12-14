const test = require('node:test');
const assert = require('node:assert');
const { calculate } = require('../lib/calculator');

function bedtimes(wakeTime, fallAsleepMinutes) {
  return calculate({ wakeTime, fallAsleepMinutes }).bedtimes.map((b) => b.bedtime);
}

//typical inputs
  // 07:00 - 9h = 22:00, - 15m = 21:45
  // 07:00 - 7.5h = 23:30, - 15m = 23:15
  // 07:00 - 6h = 01:00, - 15m = 00:45
test('wake 07:00, fall asleep 15 min', () => {
  assert.deepStrictEqual(bedtimes('07:00', 15), ['21:45', '23:15', '00:45']);
});

// 21:30 - 20 = 21:10; 23:00 - 20 = 22:40; 00:30 - 20 = 00:10
test('wake 06:30, fall asleep 20 min', () => {
  assert.deepStrictEqual(bedtimes('06:30', 20), ['21:10', '22:40', '00:10']);
});

//boundary

test('boundary: wake 00:00, fall asleep 0 min', () => {
  assert.deepStrictEqual(bedtimes('00:00', 0), ['15:00', '16:30', '18:00']);
});

test('boundary: bedtime exactly at midnight (wake 06:00, fall asleep 0)', () => {
  assert.strictEqual(bedtimes('06:00', 0)[2], '00:00');
});

test('boundary: maximum fall asleep time 120 min, wake 23:59', () => {
  assert.strictEqual(bedtimes('23:59', 120)[0], '12:59');
});

test('bedtime goes to the previous day (wake 05:00, fall asleep 15)', () => {
  assert.strictEqual(bedtimes('05:00', 15)[2], '22:45');
});

//categories

test('6 cycles: category full, 9 hours', () => {
  const option = calculate({ wakeTime: '07:00', fallAsleepMinutes: 15 }).bedtimes[0];
  assert.strictEqual(option.cycles, 6);
  assert.strictEqual(option.category, 'full');
  assert.strictEqual(option.sleepHours, 9);
});

test('5 cycles: category good, 7.5 hours', () => {
  const option = calculate({ wakeTime: '07:00', fallAsleepMinutes: 15 }).bedtimes[1];
  assert.strictEqual(option.cycles, 5);
  assert.strictEqual(option.category, 'good');
  assert.strictEqual(option.sleepHours, 7.5);
});

test('4 cycles: category minimum, 6 hours', () => {
  const option = calculate({ wakeTime: '07:00', fallAsleepMinutes: 15 }).bedtimes[2];
  assert.strictEqual(option.cycles, 4);
  assert.strictEqual(option.category, 'minimum');
  assert.strictEqual(option.sleepHours, 6);
});
