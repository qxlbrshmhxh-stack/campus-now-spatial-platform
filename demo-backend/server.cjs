'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'demo-data/campus.json'), 'utf8'));
const resources = new Map([
  ['/', ['web-demo/index.html', 'text/html']],
  ['/app.css', ['web-demo/app.css', 'text/css']],
  ['/app.js', ['web-demo/app.js', 'text/javascript']],
  ['/places-model.js', ['miniprogram/lib/places.js', 'text/javascript']]
]);

function createServer() {
  return http.createServer((req, res) => {
    res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    function json(status, payload) {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(payload));
    }

    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return json(405, { error: 'This demonstration is read-only.' });
    }

    const requestPath = req.url.split('?')[0];
    if (requestPath === '/api/campus') return json(200, data);
    if (requestPath.startsWith('/api/places/')) {
      const id = requestPath.slice('/api/places/'.length);
      const place = data.places.find((item) => item.id === id);
      if (!place) return json(404, { error: 'Place not found.' });
      return json(200, {
        place,
        activities: data.activities.filter((item) => item.placeId === id),
        services: data.services.filter((item) => item.placeId === id)
      });
    }

    const resource = resources.get(requestPath);
    if (!resource) return json(404, { error: 'Route not found.' });
    fs.readFile(path.join(root, resource[0]), (error, content) => {
      if (error) return json(500, { error: 'Demo resource unavailable.' });
      res.writeHead(200, { 'Content-Type': resource[1] + '; charset=utf-8' });
      res.end(content);
    });
  });
}

if (require.main === module) {
  const port = Number(process.argv[2] ?? '4173');
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('Use a local port number between 1 and 65535.');
    process.exitCode = 1;
  } else {
    createServer().listen(port, '127.0.0.1', () => console.log('Campus Now demo: http://127.0.0.1:' + port));
  }
}

module.exports = { createServer };
