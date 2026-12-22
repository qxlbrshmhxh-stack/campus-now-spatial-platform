'use strict';

const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test, before, after } = require('node:test');
const { createServer } = require('../demo-backend/server.cjs');
const { filterPlaces, indexMarkers, markerPlace, toScreenPosition } = require('../miniprogram/lib/places');
const data = require('../demo-data/campus.json');
const server = createServer();
let url;

before(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  url = 'http://127.0.0.1:' + server.address().port;
});
after(() => new Promise((resolve) => server.close(resolve)));

test('fixture IDs, relations and grid extents are consistent', () => {
  const ids = new Set(data.places.map((place) => place.id));
  assert.equal(ids.size, data.places.length);
  assert.equal(new Set(data.places.map((place) => place.markerId)).size, data.places.length);
  for (const row of [...data.activities, ...data.services]) assert(ids.has(row.placeId));
  for (const place of data.places) {
    assert(place.x >= 0 && place.x <= data.campus.width);
    assert(place.y >= 0 && place.y <= data.campus.height);
  }
});

test('filtering, marker lookup and north-up projection resolve the same place', () => {
  const filtered = filterPlaces(data.places, 'Photography');
  assert.equal(filtered.length, 2);
  const markers = indexMarkers(filtered);
  const library = markerPlace(markers, '101');
  assert.equal(library.id, 'library-steps');
  assert.equal(markerPlace(markers, 102), null);
  assert.equal(markerPlace(markers, 'toString'), null);
  assert.deepEqual(toScreenPosition(data.campus, { x: 0, y: 460 }), { left: 0, top: 0 });
  assert.deepEqual(toScreenPosition(data.campus, { x: 800, y: 0 }), { left: 100, top: 100 });
});

test('loopback API returns the catalogue and resolves place-linked records', async () => {
  assert.deepEqual(await (await fetch(url + '/api/campus')).json(), data);
  const response = await fetch(url + '/api/places/library-steps');
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.place.id, 'library-steps');
  assert.equal(result.activities[0].id, 'photo-walk');
  assert.deepEqual(result.services, []);
  const service = await (await fetch(url + '/api/places/garden-pavilion')).json();
  assert.equal(service.services[0].id, 'portrait');
});

test('unknown, private and non-read routes return errors', async () => {
  for (const route of ['/api/places/unknown', '/demo-data/campus.json', '/.git/config', '/project.config.json']) {
    assert.equal((await fetch(url + route)).status, 404);
  }
  const response = await fetch(url + '/api/campus', { method: 'POST', body: '{}' });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET');
});

test('browser resources are served locally with a same-origin content policy', async () => {
  for (const route of ['/', '/app.js', '/app.css', '/places-model.js']) {
    const response = await fetch(url + route);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-security-policy'), /connect-src 'self'/);
    assert((await response.text()).length > 100);
  }
});
