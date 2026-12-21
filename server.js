'use strict';
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const PUBLIC = path.resolve(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8' };
function send(res, code, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' });
  res.end(body);
}
function createAppServer() {
  return http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method Not Allowed');
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/health') return send(res, 200, JSON.stringify({ status: 'ok' }), 'application/json');
    let dec;
    try { dec = decodeURIComponent(urlPath); } catch { return send(res, 400, 'Bad Request'); }
    if (dec.includes('\0')) return send(res, 400, 'Bad Request');
    const file = path.resolve(PUBLIC, dec === '/' ? 'index.html' : dec.replace(/^\/+/, ''));
    if (file !== PUBLIC && !file.startsWith(PUBLIC + path.sep)) return send(res, 403, 'Forbidden');
    fs.readFile(file, (err, data) => {
      if (err) return send(res, 404, 'Not Found');
      send(res, 200, req.method === 'HEAD' ? undefined : data, MIME[path.extname(file)] || 'application/octet-stream');
    });
  });
}
if (require.main === module) {
  const port = Number.parseInt(process.env.PORT || '3000', 10);
  createAppServer().listen(port, '0.0.0.0', () => console.log(`Serving on :${port}`));
}
module.exports = { createAppServer };
