const MAX_BODY_BYTES = 10 * 1024; // 10 KB

function sendHtml(res, status, html, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', ...headers });
  res.end(html);
}

function sendJson(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(data));
}

function readBody(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    function onData(chunk) {
      size += chunk.length;
      if (size > limit) {
        req.off('data', onData);
        req.resume();
        const err = new Error('Payload too large');
        err.status = 413;
        reject(err);
        return;
      }
      chunks.push(chunk);
    }

    req.on('data', onData);
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

function parseQuery(searchParams) {
  const result = {};
  for (const [key, value] of searchParams) {
    if (!(key in result)) result[key] = value;
  }
  return result;
}

module.exports = { sendHtml, sendJson, readBody, parseQuery, MAX_BODY_BYTES };
