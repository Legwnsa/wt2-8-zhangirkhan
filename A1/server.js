const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const { calculate } = require('./lib/calculator');
const { validate } = require('./lib/validate');
const storage = require('./lib/storage');
const { sendHtml, sendJson, readBody, parseQuery } = require('./lib/http-utils');
const views = require('./lib/views');
const { STUDENT_NAME, STUDENT_ID } = require('./lib/config');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

function makeEntry(values) {
  return {
    id: crypto.randomUUID(),
    input: values,
    result: calculate(values),
    createdAt: new Date().toISOString(),
  };
}


async function showForm(req, res) {
  sendHtml(res, 200, await views.renderForm());
}

async function showStyle(req, res) {
  const css = await fs.readFile(path.join(PUBLIC_DIR, 'style.css'));
  res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
  res.end(css);
}

async function showAbout(req, res) {
  sendHtml(res, 200, views.renderAbout());
}

async function calculateForm(req, res) {
  let body;
  try {
    body = await readBody(req);
  } catch (err) {
    if (err.status === 413) {
      sendHtml(res, 413, views.renderError(413, 'Payload Too Large', 'The request body is larger than 10 KB.'), {
        Connection: 'close',
      });
      return;
    }
    throw err;
  }

  const raw = Object.fromEntries(new URLSearchParams(body));
  const { ok, values, errors } = validate(raw);

  if (!ok) {
    sendHtml(res, 400, await views.renderForm(raw, errors));
    return;
  }

  const entry = makeEntry(values);
  await storage.append(entry);
  const recent = await storage.getLatest(10);
  sendHtml(res, 200, views.renderResult(entry, recent));
}

async function calculateApi(req, res, url) {
  const { ok, values, errors } = validate(parseQuery(url.searchParams));

  if (!ok) {
    sendJson(res, 400, { error: 'ValidationError', details: errors });
    return;
  }

  const entry = makeEntry(values);
  await storage.append(entry);
  sendJson(res, 200, { input: entry.input, result: entry.result, calculatedAt: entry.createdAt });
}

async function getHistory(req, res, url) {
  const rawLimit = url.searchParams.get('limit');
  let limit = 20;

  if (rawLimit !== null) {
    if (!/^\d+$/.test(rawLimit) || Number(rawLimit) < 1 || Number(rawLimit) > 100) {
      sendJson(res, 400, {
        error: 'ValidationError',
        details: { limit: 'Limit must be a whole number between 1 and 100' },
      });
      return;
    }
    limit = Number(rawLimit);
  }

  sendJson(res, 200, await storage.getLatest(limit));
}

async function deleteHistory(req, res) {
  await storage.clear();
  res.writeHead(204);
  res.end();
}


const routes = new Map([
  ['GET /', showForm],
  ['GET /style.css', showStyle],
  ['GET /about', showAbout],
  ['POST /calculate', calculateForm],
  ['GET /api/calculate', calculateApi],
  ['GET /api/history', getHistory],
  ['DELETE /api/history', deleteHistory],
]);

function isApi(pathname) {
  return pathname.startsWith('/api/');
}

async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const handler = routes.get(`${req.method} ${url.pathname}`);

  if (handler) {
    await handler(req, res, url);
    return;
  }

  const allowed = [...routes.keys()]
    .filter((key) => key.split(' ')[1] === url.pathname)
    .map((key) => key.split(' ')[0]);

  if (allowed.length > 0) {
    const headers = { Allow: allowed.join(', ') };
    if (isApi(url.pathname)) {
      sendJson(res, 405, { error: 'MethodNotAllowed' }, headers);
    } else {
      sendHtml(res, 405, views.renderError(405, 'Method Not Allowed', 'Use: ' + allowed.join(', ')), headers);
    }
    return;
  }

  if (isApi(url.pathname)) {
    sendJson(res, 404, { error: 'NotFound' });
  } else {
    sendHtml(res, 404, views.renderError(404, 'Not Found', 'This page does not exist.'));
  }
}


const server = http.createServer(async (req, res) => {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${ms.toFixed(1)}ms`);
  });

  try {
    await handleRequest(req, res);
  } catch (err) {
    console.error('Error:', err.message);
    if (res.headersSent) return;
    if (isApi(req.url)) {
      sendJson(res, 500, { error: 'InternalServerError', message: 'Something went wrong' });
    } else {
      sendHtml(res, 500, views.renderError(500, 'Internal Server Error', 'Something went wrong.'));
    }
  }
});

async function start() {
  const seedValues = { wakeTime: '07:00', fallAsleepMinutes: 15 };
  const seed = makeEntry(seedValues);
  seed.owner = `${STUDENT_NAME}, ID ${STUDENT_ID}`;
  await storage.init(seed);

  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

start();
