import test from 'node:test';
import assert from 'node:assert/strict';
import { requestIdentity, readJson, constantTimeEqual, HttpError } from '../lib/server/http.mjs';

test('production origin and IP come from configured Vercel context', () => {
  const env = { VERCEL: '1', PD_SITE_ORIGIN: 'https://portfolio.example', VERCEL_URL: 'deployment.example.vercel.app' };
  const request = headers => new Request('https://portfolio.example/api/contato', { headers });
  const identity = requestIdentity(request({ 'x-vercel-forwarded-for': '192.0.2.44', 'x-forwarded-for': '198.51.100.7', Origin: 'https://portfolio.example' }), env);
  assert.equal(identity.ip, '192.0.2.44');
  assert.equal(identity.hostname, 'portfolio.example');
  assert.equal(identity.local, false);
  assert.throws(() => requestIdentity(request({ Origin: 'https://evil.example' }), env), error => error.status === 403);
  assert.throws(() => requestIdentity(request({ 'x-forwarded-host': 'evil.example' }), env), error => error.status === 403);
  assert.throws(() => requestIdentity(request({ 'x-forwarded-proto': 'http' }), env), error => error.status === 400);
  assert.throws(() => requestIdentity(request({ 'sec-fetch-site': 'same-site' }), env), error => error.status === 403);
  assert.equal(requestIdentity(new Request('https://deployment.example.vercel.app/api/contato'), env).origin, 'https://deployment.example.vercel.app');
  assert.throws(() => requestIdentity(new Request('https://other.example.vercel.app/api/contato'), env), error => error.status === 403);
  assert.equal(requestIdentity(request({ 'x-vercel-forwarded-for': 'spoof,192.0.2.44' }), env).ip, 'unknown');
});
test('local development ignores spoofable forwarded headers', () => {
  const identity = requestIdentity(new Request('http://127.0.0.1:8081/api/contato', { headers: { 'x-vercel-forwarded-for': '192.0.2.44' } }), {});
  assert.equal(identity.local, true);
  assert.equal(identity.ip, '127.0.0.1');
  const nextLocal = new Request('http://localhost:8081/api/contato', { headers: { Host: '127.0.0.1:8081', Origin: 'http://127.0.0.1:8081' } });
  assert.equal(requestIdentity(nextLocal, {}).origin, 'http://127.0.0.1:8081');
  assert.throws(() => requestIdentity(new Request('http://localhost:8081/api/contato', { headers: { Host: 'evil.example:8081' } }), {}), error => error.status === 403);
  assert.throws(() => requestIdentity(new Request('http://portfolio.example/api/contato'), { PD_SITE_ORIGIN: 'https://portfolio.example' }), error => error.status === 400);
});
test('JSON reads enforce actual streamed bytes and valid UTF8, regardless of content-length', async () => {
  const request = (body, headers = {}) => new Request('http://localhost', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body });
  assert.deepEqual(await readJson(request('{"nome":"João"}'), 40), { nome: 'João' });
  await assert.rejects(readJson(request(' '.repeat(41), { 'Content-Length': '1' }), 40), error => error instanceof HttpError && error.status === 413);
  await assert.rejects(readJson(request('{"a":', {}), 40), error => error.status === 400);
  await assert.rejects(readJson(request(new Uint8Array([0xff])), 40), error => error.status === 400);
  await assert.rejects(readJson(request('{}', { 'Content-Type': 'text/plain' }), 40), error => error.status === 415);
  assert.equal(constantTimeEqual('token', 'token'), true);
  assert.equal(constantTimeEqual('token', 'other'), false);
});
