import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueDate } from '../../src/due.js';

test('tier 1 is three months after the held date', () => {
  assert.equal(dueDate('2026-01-10', 1), '2026-04-10');
});
