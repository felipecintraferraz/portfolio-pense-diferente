import test from 'node:test';
import assert from 'node:assert/strict';
import { createMetricsHandlers } from '../lib/server/metrics.mjs';
import { hashDashboardPassword, validPasswordHash, verifyDashboardPassword } from '../lib/server/metrics-password.mjs';

const password = 'synthetic-password-only';
const hash = await hashDashboardPassword(password);
const env = { PD_RATE_SECRET: 's'.repeat(64), PD_METRICS_USER: 'synthetic', PD_METRICS_PASSWORD_HASH: hash };
const timestamp = Date.parse('2026-11-17T12:00:00Z');
const identity = { origin: 'https://portfolio.example', hostname: 'portfolio.example', ip: '192.0.2.3', local: false };
function request(data = { page: '/', events: [{ name: 'page_view', target: '' }] }, options = {}) {
  return new Request(`https://portfolio.example${options.path || '/api/metricas/'}`, {
    method: options.method || 'POST',
    headers: { Origin: identity.origin, 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin', ...options.headers },
    ...((options.method || 'POST') === 'POST' ? { body: options.raw ?? JSON.stringify(data) } : {}),
  });
}
function setup(options = {}) {
  const calls = [];
  const client = { async query(sql, values = []) {
    calls.push({ sql, values });
    if (sql.includes('RETURNING total')) return { rows: [{ total: options.throttle ?? 1 }] };
    if (sql.includes('COALESCE(SUM')) return { rows: [{ total: options.daily ?? 0 }] };
    if (sql.includes('GROUP BY')) return { rows: options.rows || [] };
    return { rows: [] };
  } };
  let transactions = 0;
  const handlers = createMetricsHandlers({ env, pages: ['/', '/projetos/teste/'], now: () => timestamp,
    requestIdentity: () => identity, transaction: async work => { transactions++; return work(client); },
    query: client.query, ...options.dependencies });
  return { ...handlers, calls, transactions: () => transactions };
}

test('privacy signals discard metrics before configuration, identity or storage', async () => {
  const service = setup({ dependencies: { env: {}, requestIdentity: () => { throw new Error('must not identify'); } } });
  for (const headers of [{ DNT: '1' }, { 'Sec-GPC': '1' }]) {
    const response = await service.ingest(request(undefined, { headers }));
    assert.equal(response.status, 204);
    assert.equal(await response.text(), '');
    assert.equal(response.headers.get('set-cookie'), null);
  }
  assert.equal(service.transactions(), 0);
});

test('unknown paths, private fields and forged SMTP success never reach storage', async () => {
  const service = setup();
  for (const payload of [
    { page: '/?email=private@example.com', events: [{ name: 'page_view', target: '' }] },
    { page: '/', email: 'private@example.com', events: [{ name: 'page_view', target: '' }] },
    { page: '/', events: [{ name: 'form_accepted', target: '' }] },
    { page: '/', events: [{ name: 'nav_click', target: '/unknown/' }] },
    { page: '/', events: [{ name: 'page_view', target: '', message: 'private' }] },
    { page: '/', events: [{ name: 'page_view' }] },
    { page: '/', events: [] },
  ]) assert.equal((await service.ingest(request(payload))).status, 422);
  assert.equal(service.transactions(), 0);
});

test('ingest rejects methods, foreign origins, malformed JSON and excessive bodies', async () => {
  const service = setup();
  for (const [options, status] of [
    [{ method: 'GET' }, 405], [{ headers: { Origin: 'https://foreign.example' } }, 403],
    [{ headers: { 'Sec-Fetch-Site': 'same-site' } }, 403], [{ headers: { 'Content-Type': 'text/plain' } }, 415],
    [{ raw: 'x'.repeat(2049) }, 413], [{ raw: '{broken' }, 400],
  ]) assert.equal((await service.ingest(request(undefined, options))).status, status);
  assert.equal(service.transactions(), 0);
});

test('counters contain only allowlisted aggregates and separate short lived HMACs', async () => {
  const service = setup();
  const response = await service.ingest(request({ page: '/', events: [{ name: 'page_view', target: '' }, { name: 'case_click', target: '/projetos/teste/' }] }));
  assert.equal(response.status, 202);
  assert.match(response.headers.get('cache-control'), /no-store/);
  assert.equal(response.headers.get('set-cookie'), null);
  const throttle = service.calls.find(call => call.sql.includes('RETURNING total'));
  assert.match(throttle.values[0], /^[a-f0-9]{64}$/);
  assert.ok(!JSON.stringify(service.calls).includes(identity.ip));
  const increments = service.calls.filter(call => call.sql.includes('INSERT INTO pd_metrics_totals'));
  assert.deepEqual(increments.map(call => call.values), [
    ['2026-11-17', '/', 'page_view', ''], ['2026-11-17', '/', 'case_click', '/projetos/teste/'],
  ]);
  assert.ok(service.calls.some(call => call.sql.includes('pg_advisory_xact_lock')));
  assert.equal(service.calls.find(call => call.sql.includes('DELETE FROM pd_metrics_totals')).values[0], '2026-08-20');
});

test('per-IP rate and daily cap reject without partially recording a batch', async () => {
  for (const options of [{ throttle: 61 }, { daily: 100000 }, { daily: 99999 }]) {
    const service = setup(options);
    const response = await service.ingest(request({ page: '/', events: [{ name: 'page_view', target: '' }, { name: 'scroll_25', target: '' }] }));
    assert.equal(response.status, 429);
    assert.equal(response.headers.get('retry-after'), '900');
    assert.equal(service.calls.filter(call => call.sql.includes('INSERT INTO pd_metrics_totals')).length, 0);
  }
});

test('only server-confirmed contact acceptance with current consent increments success', async () => {
  const service = setup();
  for (const headers of [{}, { 'X-PD-Metrics': '1', DNT: '1' }, { 'X-PD-Metrics': '1', 'Sec-GPC': '1' }]) {
    await service.accepted(request(undefined, { headers }));
  }
  assert.equal(service.transactions(), 0);
  await service.accepted(request(undefined, { headers: { 'X-PD-Metrics': '1' } }));
  assert.deepEqual(service.calls.find(call => call.sql.includes('INSERT INTO pd_metrics_totals')).values, ['2026-11-17', '/', 'form_accepted', '']);
  let logged = false;
  const failure = setup({ dependencies: { transaction: async () => { throw new Error('unavailable'); }, log: () => { logged = true; } } });
  await failure.accepted(request(undefined, { headers: { 'X-PD-Metrics': '1' } }));
  assert.equal(logged, true);
});

test('private dashboard authenticates, limits password attempts and escapes stored values', async () => {
  const service = setup({ rows: [{ page: '<script>alert(1)</script>', event: 'page_view', target: '<img>', total: '3' }] });
  const unauthenticated = await service.dashboard(request(undefined, { method: 'GET', path: '/metricas/' }));
  assert.equal(unauthenticated.status, 401);
  assert.match(unauthenticated.headers.get('www-authenticate'), /^Basic/);
  const blocked = setup({ throttle: 21 });
  assert.equal((await blocked.dashboard(request(undefined, { method: 'GET', path: '/metricas/' }))).status, 429);
  const authorization = `Basic ${Buffer.from(`synthetic:${password}`).toString('base64')}`;
  const response = await service.dashboard(request(undefined, { method: 'GET', path: '/metricas/?dias=7', headers: { Authorization: authorization } }));
  assert.equal(response.status, 200);
  assert.match(response.headers.get('x-robots-tag'), /noindex/);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const html = await response.text();
  assert.match(html, /3 visualizações/);
  assert.match(html, /de 2026-11-11 até 2026-11-17/);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!html.includes('<script>'));
  assert.equal(service.calls.find(call => call.sql.includes('GROUP BY')).values[0], '2026-11-11');
});

test('dashboard password stores only a salted scrypt hash with bounded parameters', async () => {
  assert.equal(validPasswordHash(hash), true);
  assert.equal(await verifyDashboardPassword(password, hash), true);
  assert.equal(await verifyDashboardPassword('incorrect-password', hash), false);
  assert.equal(await verifyDashboardPassword(password, hash.replace('$32768$', '$999999999$')), false);
  await assert.rejects(hashDashboardPassword('short'));
  await assert.rejects(hashDashboardPassword('a'.repeat(513)));
  await assert.rejects(hashDashboardPassword('password\nwith-newline'));
});
