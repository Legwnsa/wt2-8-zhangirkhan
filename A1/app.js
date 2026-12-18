const path = require('node:path');
const express = require('express');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms.toFixed(1)}ms`);
  });
  next();
});

app.get('/', (req, res) => res.status(200).send('Habit Tracker A2 scaffold'));
app.get('/about', (req, res) => res.status(200).send('Temirlan Zhangirkhan · 253165 · Variant 8'));

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'NotFound', message: 'Not found' });
  }
  return res.status(404).send('404 Not Found');
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err.stack || err);
  if (req.path.startsWith('/api/')) {
    return res.status(status).json({ error: err.name || 'Error', message: err.message || 'Server error' });
  }
  return res.status(status).send(`${status} ${err.message || 'Error'}`);
});

module.exports = app;