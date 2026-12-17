/** Sends the server's time in a header, so the panel can tell a slow connection from a slow server. */
export function serverTiming(_req, res, next) {
  const start = process.hrtime.bigint();
  const { writeHead } = res;
  res.writeHead = function writeHeadWithTiming(...args) {
    if (!res.headersSent) {
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      res.setHeader('Server-Timing', `app;dur=${ms.toFixed(1)}`);
    }
    return writeHead.apply(this, args);
  };
  next();
}
