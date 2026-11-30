import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../../src/server.js';

test('VC-2 BAC-4: a second scheduled QBR is refused', async () => {
  const app = await startServer(0);
  try {
    const first = await fetch(`${app.url}/accounts/acme/qbrs`, { method: 'POST', body: JSON.stringify({ date: '2026-03-20' }) });
    assert.equal(first.status, 201);
    const second = await fetch(`${app.url}/accounts/acme/qbrs`, { method: 'POST', body: JSON.stringify({ date: '2026-03-27' }) });
    assert.equal(second.status, 409);
    const view = await (await fetch(`${app.url}/accounts/acme`)).json();
    assert.equal(view.scheduled, '2026-03-20');
  } finally {
    await app.close();
  }
});
