import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.js';

test('serves health and index', async () => {
  const server = createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try {
    const h = await fetch(`http://127.0.0.1:${port}/health`);
    assert.equal(h.status, 200);
    assert.deepEqual(await h.json(), { status: 'ok' });
    const p = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(p.status, 200);
    assert.match(await p.text(), /PulseLab/);
  } finally {
    server.close();
  }
});
