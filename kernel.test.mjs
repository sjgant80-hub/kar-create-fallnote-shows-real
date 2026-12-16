import { test, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as K from './kernel.mjs';
import { makeHealthUrl, parseHealthResponse, getStatus, combine } from './kernel.mjs';

// kernel.test.mjs
// The test harness (node:test) and assert (node:assert/strict) are provided automatically.
// All exported symbols from kernel.mjs are also injected into the global scope.

test('makeHealthUrl – happy path', () => {
  const res = makeHealthUrl('https://example.com/api');
  assert.equal(res.ok, true);
  assert.equal(res.url, 'https://example.com/api/health');
});

test('makeHealthUrl – trims slashes', () => {
  const res = makeHealthUrl('https://example.com/api/');
  assert.equal(res.ok, true);
  assert.equal(res.url, 'https://example.com/api/health');
});

test('makeHealthUrl – bad input', () => {
  const res = makeHealthUrl('');
  assert.equal(res.ok, false);
  assert.equal(res.why, 'base must be a non‑empty string');
});

test('parseHealthResponse – valid JSON', () => {
  const json = '{"status":"ok","uptime":123}';
  const res = parseHealthResponse(json);
  assert.equal(res.ok, true);
  assert.deepEqual(res.data, { status: 'ok', uptime: 123 });
});

test('parseHealthResponse – invalid JSON', () => {
  const res = parseHealthResponse('not a json');
  assert.equal(res.ok, false);
  assert.equal(res.why, 'invalid JSON');
});

test('combine – full success', () => {
  const base = 'https://host/';
  const txt = '{"status":"green"}';
  const res = combine(base, txt);
  assert.equal(res.ok, true);
  assert.equal(res.url, 'https://host/health');
  assert.equal(res.status, 'green');
});

test('combine – propagates first error (bad base)', () => {
  const res = combine('', '{"status":"ok"}');
  assert.equal(res.ok, false);
  assert.equal(res.why, 'base must be a non‑empty string');
});

test('combine – propagates second error (bad JSON)', () => {
  const res = combine('https://h/', 'not json');
  assert.equal(res.ok, false);
  assert.equal(res.why, 'invalid JSON');
});

test('combine – propagates third error (missing status)', () => {
  const res = combine('https://h/', '{"foo":1}');
  assert.equal(res.ok, false);
  assert.equal(res.why, 'missing or non‑string status field');
});

/* New tests to catch the && mutation in getStatus */
test('getStatus – rejects null (object check)', () => {
  const res = getStatus(null);
  assert.equal(res.ok, false);
  assert.equal(res.why, 'payload must be an object');
});

test('getStatus – rejects primitive (object check)', () => {
  const res = getStatus(42);
  assert.equal(res.ok, false);
  assert.equal(res.why, 'payload must be an object');
});
