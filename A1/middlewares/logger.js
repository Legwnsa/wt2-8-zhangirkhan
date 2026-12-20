function logger(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    if (process.env.NODE_ENV === 'test') return; // keep the test output clean
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${ms.toFixed(1)}ms`);
  });

  next();
}

module.exports = logger;
