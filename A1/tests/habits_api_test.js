const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// the tests work with a copy of the seed file, the real data is not changed
process.env.NODE_ENV = 'test';
process.env.HABITS_FILE = path.join(os.tmpdir(), `habits-test-${process.pid}.json`);
fs.copyFileSync(path.join(__dirname, '..', 'data', 'habits.json'), process.env.HABITS_FILE);

const request = require('supertest');
const app = require('../app');

test.after(() => fs.rmSync(process.env.HABITS_FILE, { force: true }));

test('GET /api/habits returns an array with at least 8 records', async () => {
  const res = await request(app).get('/api/habits');
  assert.strictEqual(res.status, 200);
  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length >= 8);
});

test('GET /api/habits?q=RUN searches case-insensitively', async () => {
  const res = await request(app).get('/api/habits?q=RUN');
  assert.strictEqual(res.status, 200);
  assert.ok(res.body.length >= 1);
  assert.ok(res.body.every((h) => h.name.toLowerCase().includes('run')));
});

test('GET /api/habits?category=study filters by category', async () => {
  const res = await request(app).get('/api/habits?category=study');
  assert.strictEqual(res.status, 200);
  assert.ok(res.body.length >= 1);
  assert.ok(res.body.every((h) => h.category === 'study'));
});

test('GET /api/habits?sort=targetPerWeek&order=desc sorts the result', async () => {
  const res = await request(app).get('/api/habits?sort=targetPerWeek&order=desc');
  const values = res.body.map((h) => h.targetPerWeek);
  assert.deepStrictEqual(values, [...values].sort((a, b) => b - a));
});

test('GET /api/habits with invalid sort or order returns 400 JSON', async () => {
  const res1 = await request(app).get('/api/habits?sort=password');
  assert.strictEqual(res1.status, 400);
  assert.strictEqual(res1.body.error, 'ValidationError');
  const res2 = await request(app).get('/api/habits?order=up');
  assert.strictEqual(res2.status, 400);
});

test('GET /api/habits/:id returns one habit, unknown id returns 404 JSON', async () => {
  const list = await request(app).get('/api/habits');
  const one = await request(app).get(`/api/habits/${list.body[0].id}`);
  assert.strictEqual(one.status, 200);
  assert.strictEqual(one.body.id, list.body[0].id);

  const missing = await request(app).get('/api/habits/does-not-exist');
  assert.strictEqual(missing.status, 404);
  assert.strictEqual(missing.body.error, 'NotFound');
});

test('GET /api/calculate returns the calculator result, invalid input returns 400', async () => {
  const ok = await request(app).get('/api/calculate?wakeTime=07:00&fallAsleepMinutes=15');
  assert.strictEqual(ok.status, 200);
  assert.strictEqual(ok.body.result.bedtimes[0].bedtime, '21:45');

  const bad = await request(app).get('/api/calculate?wakeTime=25:00');
  assert.strictEqual(bad.status, 400);
  assert.ok(bad.body.details.wakeTime);
});

test('unknown /api path returns 404 JSON, unknown page returns 404 HTML', async () => {
  const api = await request(app).get('/api/nothing');
  assert.strictEqual(api.status, 404);
  assert.strictEqual(api.body.error, 'NotFound');

  const page = await request(app).get('/nothing');
  assert.strictEqual(page.status, 404);
  assert.match(page.headers['content-type'], /html/);
});

test('POST /habits: 303 redirect, 400 with form, 409 for a duplicate name', async () => {
  const data = { name: 'Stretching', frequency: 'daily', targetPerWeek: '7', category: 'health', startDate: '2026-12-01' };

  const created = await request(app).post('/habits').type('form').send(data);
  assert.strictEqual(created.status, 303);
  assert.match(created.headers.location, /^\/habits\/.+\?msg=created$/);

  const invalid = await request(app).post('/habits').type('form').send({ ...data, name: 'x' });
  assert.strictEqual(invalid.status, 400);
  assert.match(invalid.text, /value="x"/);

  const duplicate = await request(app).post('/habits').type('form').send({ ...data, name: 'stretching' });
  assert.strictEqual(duplicate.status, 409);
});

test('user input is escaped: <script> in the name is not executed', async () => {
  const xss = '<script>alert(1)</script>';
  const created = await request(app)
    .post('/habits')
    .type('form')
    .send({ name: xss, frequency: 'weekly', targetPerWeek: '1', category: 'other', startDate: '2026-12-01' });
  assert.strictEqual(created.status, 303);

  const page = await request(app).get(created.headers.location.split('?')[0]);
  assert.ok(!page.text.includes(xss));
  assert.ok(page.text.includes('&lt;script&gt;'));
});
