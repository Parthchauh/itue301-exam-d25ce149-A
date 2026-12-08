const { performance } = require('node:perf_hooks');

module.exports = function requestLogger(req, res, next) {
  const started = performance.now();
  res.on('finish', () => {
    const duration = (performance.now() - started).toFixed(2);
    console.log(`[${req.method}] [${req.originalUrl.split('?')[0]}] [${res.statusCode}] [${duration} ms]`);
  });
  next();
};
