'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createAppServer } = require('../server');

test('serves health, index, assets and blocks traversal', async (t) => {
  const server = createAppServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const h = await fetch(`${base}/health`);
  assert.equal(h.status, 200);
  assert.deepEqual(await h.json(), { status: 'ok' });
  const idx = await fetch(`${base}/`);
  assert.equal(idx.status, 200);
  assert.match(await idx.text(), /PulsePlay/);
  const css = await fetch(`${base}/styles.css`);
  assert.equal(css.status, 200);
  const js = await fetch(`${base}/app.js`);
  assert.equal(js.status, 200);
  const bad = await fetch(`${base}/%2e%2e/package.json`);
  assert.equal(bad.status, 403);
});
