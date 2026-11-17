import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import pg from 'pg';
import { createContactHandler, contactContext, validateContact, contactPayloadString } from '../lib/server/contact.mjs';
import { createContactStore } from '../lib/server/contact-store.mjs';
import { contactMailSettings, sendContactMail } from '../lib/server/mail.mjs';
import { turnstileSettings, verifyTurnstile, verificationId } from '../lib/server/turnstile.mjs';

const env = { PD_SITE_ORIGIN: 'http://localhost:3000', PD_RATE_SECRET: 'test-only-secret-'.repeat(4),
  PD_SMTP_HOST: 'localhost', PD_SMTP_PORT: '587', PD_SMTP_ENCRYPTION: 'tls',
  PD_SMTP_USER: 'synthetic', PD_SMTP_PASSWORD: 'synthetic-only', PD_SMTP_FROM: 'sender@example.test' };
const payload = { nome: 'Pessoa de teste', email: 'pessoa@example.test', telefone: '',
  interesse: 'Automação ou integração', mensagem: 'Mensagem sintética de teste do formulário.', website: '' };
const request = (method = 'POST', data = payload, headers = {}) => new Request('http://localhost:3000/api/contato/', {
  method, headers: { 'Content-Type': 'application/json', Origin: env.PD_SITE_ORIGIN,
    Cookie: `pd_contact=${'a'.repeat(64)}`, 'X-CSRF-Token': 'csrf-synthetic', 'X-Request-ID': randomUUID(), ...headers },
  ...(method === 'GET' ? {} : { body: typeof data === 'string' ? data : JSON.stringify(data) }),
});
function fixture(overrides = {}) {
  const state = { deliveries: [], accepted: 0, claims: [], statuses: [], session: { cookie: 'a'.repeat(64), csrf: 'csrf-synthetic', issued: 1 } };
  const store = { async session() { return state.session; }, async claim(data) { state.claims.push(data); return null; }, async status(id, value) { state.statuses.push(value); } };
  const handler = createContactHandler({ env, store, now: () => 10,
    sendMail: async value => { state.deliveries.push(value); }, acceptedContact: async () => { state.accepted++; }, ...overrides });
  return { handler, state, store };
}
test('GET returns session CSRF and safe cookie; no delivery is attempted', async () => {
  const { handler, state } = fixture();
  const response = await handler(request('GET'));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).token, 'csrf-synthetic');
  assert.match(response.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
  assert.match(response.headers.get('cache-control'), /no-store/);
  assert.equal(state.deliveries.length, 0);
});
test('request origin, CSRF, JSON limits and validation reject before claiming SMTP', async () => {
  const { handler, state } = fixture();
  for (const [input, headers, expected] of [
    [payload, { Origin: 'https://attacker.example' }, 403],
    [payload, { 'X-CSRF-Token': 'invalid' }, 403],
    [payload, { 'Content-Type': 'text/plain' }, 415],
    ['{invalid', {}, 400], ['a'.repeat(18001), {}, 413],
    [{ ...payload, nome: '' }, {}, 422], [{ ...payload, email: 'x\r\nBcc:evil@example.test' }, {}, 422],
    [{ ...payload, telefone: 'not-phone' }, {}, 422], [{ ...payload, interesse: 'unknown' }, {}, 422],
    [{ ...payload, mensagem: 'short' }, {}, 422], [{ ...payload, mensagem: 'x'.repeat(3001) }, {}, 422],
    [{ ...payload, website: 'spam.example' }, {}, 422], [payload, { 'X-Request-ID': 'invalid' }, 422],
  ]) assert.equal((await handler(request('POST', input, headers))).status, expected);
  assert.equal(state.claims.length, 0);
  assert.equal(state.deliveries.length, 0);
});
test('commercial values are validated independently of editable labels', () => {
  assert.equal(validateContact(payload).service, payload.interesse);
  assert.throws(() => validateContact({ ...payload, nome: '\ud800' }), /Revise/);
  assert.throws(() => validateContact([]), /Revise/);
  assert.throws(() => validateContact(null), /Revise/);
});
test('delivery fingerprint preserves PHP escaping for imported idempotency state', () => {
  const fields = { name: 'João', email: 'a@example.test', phone: '', service: 'Automação ou integração', message: 'https://example.test/a\u2028b\u2029c' };
  assert.equal(contactPayloadString(fields), '["João","a@example.test","","Automação ou integração","https:\\/\\/example.test\\/a\\u2028b\\u2029c"]');
});
test('accepted SMTP is persisted before optional metrics and response', async () => {
  const { handler, state } = fixture();
  const response = await handler(request());
  assert.equal(response.status, 200);
  assert.deepEqual(state.statuses, ['sent']);
  assert.equal(state.accepted, 1);
  assert.equal(state.deliveries.length, 1);
  const message = state.deliveries[0].message;
  assert.equal(message.to, 'contato@pensediferente.tec.br');
  assert.equal(message.replyTo.address, payload.email);
  assert.match(message.text, /Mensagem sintética/);
  assert.equal(message.disableFileAccess, true);
});
test('SMTP failure remains retryable; uncertain transmission blocks retries', async () => {
  for (const [deliveryState, status] of [['failed', 503], ['uncertain', 409], [undefined, 409]]) {
    const { handler, state } = fixture({ sendMail: async () => { const error = new Error('synthetic'); error.deliveryState = deliveryState; throw error; } });
    assert.equal((await handler(request())).status, status);
    assert.deepEqual(state.statuses, [deliveryState || 'uncertain']);
    assert.equal(state.accepted, 0);
  }
});
test('failure persisting acceptance stays fail-closed and metrics failure cannot fail delivery', async () => {
  const broken = fixture(); broken.store.status = async () => { throw new Error('db down'); };
  assert.equal((await broken.handler(request())).status, 409);
  assert.equal(broken.state.deliveries.length, 1);
  assert.equal(broken.state.accepted, 0);
  const optional = fixture({ acceptedContact: async () => { throw new Error('metrics down'); } });
  assert.equal((await optional.handler(request())).status, 200);
});
test('store duplicate/rate decisions prevent external verification and SMTP', async () => {
  const { handler, state, store } = fixture();
  store.claim = async () => ({ status: 429, message: 'limited', headers: { 'Retry-After': '3600' } });
  const response = await handler(request());
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('retry-after'), '3600');
  assert.equal(state.deliveries.length, 0);
});
test('context requires current consent and only includes known paths', () => {
  const context = { version: 1, events: [{ kind: 'page', path: '/servicos/' }, { kind: 'project', path: '/projetos/known/' },
    { kind: 'page', path: '/?email=private@example.test' }, { kind: 'project', path: '/servicos/' }, { kind: 'page', path: '/', extra: 'secret' }] };
  const pages = new Set(['/', '/servicos/', '/projetos/known/']);
  assert.equal(contactContext({ context }, pages), '');
  const text = contactContext({ contextConsent: true, context }, pages);
  assert.match(text, /Página: \/servicos\//);
  assert.match(text, /Ficha: \/projetos\/known\//);
  assert.doesNotMatch(text, /private|secret|Ficha: \/servicos\//);
  assert.equal(contactContext({ contextConsent: true, context: { version: 1, events: Array(21).fill(context.events[0]) } }, pages), '');
});
test('production requires real Turnstile keys and complete SMTP configuration', () => {
  assert.throws(() => turnstileSettings({}, false));
  assert.throws(() => turnstileSettings({ TURNSTILE_SITE_KEY: '1x00000000000000000000AA', TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA' }, false));
  assert.equal(turnstileSettings({}, true).enabled, false);
  assert.throws(() => contactMailSettings({ ...env, PD_SMTP_ENCRYPTION: 'none' }));
  assert.throws(() => contactMailSettings({ ...env, PD_RATE_SECRET: 'short' }));
});
test('Turnstile validates hostname/action, local replay claims, fixed HTTPS transport and bounded errors', async () => {
  const settings = { enabled: true, siteKey: 'site-key-real', secretKey: 'secret-key-real', action: 'contact' };
  const args = { token: 'synthetic-token', settings, hostname: 'site.example', ip: '127.0.0.1', requestId: randomUUID() };
  let sent;
  const transport = async (url, options) => { sent = { url, options }; return Response.json({ success: true, hostname: 'site.example', action: 'contact' }); };
  assert.deepEqual(await verifyTurnstile(args, transport), { ok: true, retryable: false });
  assert.equal(sent.url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  assert.equal(sent.options.redirect, 'error');
  assert.equal(sent.options.body.get('remoteip'), '127.0.0.1');
  assert.match(sent.options.body.get('idempotency_key'), /^[a-f0-9-]{36}$/);
  assert.notEqual(verificationId(args.requestId, args.token), verificationId(args.requestId, 'new-token'));
  assert.equal((await verifyTurnstile(args, async () => Response.json({ success: true, hostname: 'attacker.example', action: 'contact' }))).ok, false);
  assert.equal((await verifyTurnstile(args, async () => Response.json({ success: true, hostname: 'site.example', action: 'other' }))).ok, false);
  assert.deepEqual(await verifyTurnstile(args, async () => new Response('x'.repeat(16385))), { ok: false, retryable: true });
  assert.deepEqual(await verifyTurnstile(args, async () => Response.json({ success: false, 'error-codes': ['timeout-or-duplicate'] })), { ok: false, retryable: false });
  assert.deepEqual(await verifyTurnstile(args, async () => { throw new Error('offline'); }), { ok: false, retryable: true });
});
test('SMTP uses verified TLS/auth and distinguishes failure before/after DATA without logging', async () => {
  const config = contactMailSettings(env);
  let options;
  const factory = mode => settings => { options = settings; return { async sendMail() {
    if (mode === 'accepted') return { accepted: [config.to] };
    if (mode === 'after-data') settings.logger.debug({ tnx: 'client' }, 'DATA');
    throw new Error('synthetic only');
  }, close() {} }; };
  assert.deepEqual(await sendContactMail({ config, message: {} }, factory('accepted')), { accepted: true });
  assert.equal(options.requireTLS, true);
  assert.equal(options.forceAuth, true);
  assert.equal(options.tls.rejectUnauthorized, true);
  await assert.rejects(() => sendContactMail({ config, message: {} }, factory('before-data')), error => error.deliveryState === 'failed');
  await assert.rejects(() => sendContactMail({ config, message: {} }, factory('after-data')), error => error.deliveryState === 'uncertain');
});

test('real PostgreSQL: shared sessions, concurrency, payload conflicts, replay, timing and rate limits', { skip: !process.env.PD_TEST_DATABASE_URL }, async t => {
  const schema = `pd_contact_test_${randomBytes(8).toString('hex')}`;
  const admin = new pg.Pool({ connectionString: process.env.PD_TEST_DATABASE_URL });
  await admin.query(`CREATE SCHEMA ${schema}`);
  const pool = new pg.Pool({ connectionString: process.env.PD_TEST_DATABASE_URL, options: `-c search_path=${schema}`, max: 8 });
  const db = { query: (text, values) => pool.query(text, values), transaction: async callback => {
    const client = await pool.connect();
    try { await client.query('BEGIN'); const value = await callback(client); await client.query('COMMIT'); return value; }
    catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  } };
  try {
    await pool.query(await fs.readFile(new URL('../server/migrations/001-contact.sql', import.meta.url), 'utf8'));
    const store = createContactStore(db);
    const session = await store.session('', env.PD_RATE_SECRET, 100, true);
    const anotherInstance = createContactStore(db);
    assert.equal((await anotherInstance.session(session.cookie, env.PD_RATE_SECRET, 101)).csrf, session.csrf);
    assert.equal(await store.session(session.cookie, env.PD_RATE_SECRET, 86501), null);
    const claim = { requestId: randomUUID(), payloadHash: 'payload', ipHash: 'ip', now: 105, issued: 100, tokenHash: null };
    const concurrent = await Promise.all([store.claim(claim), anotherInstance.claim(claim)]);
    assert.equal(concurrent.filter(item => item === null).length, 1);
    assert.equal(concurrent.find(item => item)?.status, 409);
    await store.status(claim.requestId, 'sent');
    assert.equal((await store.claim(claim)).status, 200);
    assert.equal((await store.claim({ ...claim, requestId: randomUUID() })).status, 200);
    assert.equal((await store.claim({ ...claim, payloadHash: 'changed' })).status, 409);
    await t.test('failed old IDs cannot mask later accepted or pending identical payloads', async () => {
      await pool.query('TRUNCATE pd_contact_attempts,pd_contact_submissions,pd_contact_security_tokens');
      const first = { ...claim, requestId: randomUUID() };
      const second = { ...claim, requestId: randomUUID() };
      assert.equal(await store.claim(first), null);
      await store.status(first.requestId, 'failed');
      assert.equal(await store.claim(second), null);
      assert.equal((await store.claim(first)).status, 409);
      await store.status(second.requestId, 'sent');
      assert.equal((await store.claim(first)).status, 200);
    });
    await t.test('two real handlers dispatch only one concurrent SMTP call', async () => {
      await pool.query('TRUNCATE pd_contact_attempts,pd_contact_submissions,pd_contact_security_tokens');
      let deliveries = 0;
      const handler = createContactHandler({ env, store, now: () => 105, sendMail: async () => { deliveries++; await new Promise(resolve => setTimeout(resolve, 30)); }, acceptedContact: async () => {} });
      const headers = { Cookie: `pd_contact=${session.cookie}`, 'X-CSRF-Token': session.csrf, 'X-Request-ID': randomUUID() };
      const results = await Promise.all([handler(request('POST', payload, headers)), handler(request('POST', payload, headers))]);
      assert.equal(deliveries, 1);
      assert.ok(results.some(response => response.status === 200));
      assert.ok(results.every(response => [200, 409].includes(response.status)));
      assert.equal((await handler(request('POST', payload, headers))).status, 200);
      assert.equal(deliveries, 1);
    });
    await t.test('replay protection survives failed verification and pending SMTP uncertainty', async () => {
      await pool.query('TRUNCATE pd_contact_attempts,pd_contact_submissions,pd_contact_security_tokens');
      const secured = { ...claim, requestId: randomUUID(), tokenHash: 'single-use' };
      assert.equal(await store.claim(secured), null);
      await store.status(secured.requestId, 'failed');
      assert.equal((await store.claim(secured)).status, 422);
      assert.equal(await store.claim({ ...secured, tokenHash: 'renewed' }), null);
      await store.status(secured.requestId, 'uncertain');
      assert.equal((await store.claim({ ...secured, tokenHash: 'newer' })).status, 409);
    });
    await t.test('minimum age and global/per-IP limits are shared and bounded', async () => {
      await pool.query('TRUNCATE pd_contact_attempts,pd_contact_submissions,pd_contact_security_tokens');
      assert.equal((await store.claim({ ...claim, issued: 105 })).status, 429);
      for (let i = 0; i < 4; i++) assert.equal(await store.claim({ ...claim, requestId: randomUUID(), payloadHash: `unique-${i}` }), null);
      const limit = await store.claim({ ...claim, requestId: randomUUID(), payloadHash: 'one-more' });
      assert.equal(limit.status, 429);
      assert.equal(limit.headers['Retry-After'], '3600');
      await pool.query('TRUNCATE pd_contact_attempts,pd_contact_submissions,pd_contact_security_tokens');
      await pool.query('INSERT INTO pd_contact_attempts(ip_hash,at) SELECT \'other-\'||n,105 FROM generate_series(1,60) n');
      assert.equal((await store.claim({ ...claim, ipHash: 'new-ip' })).status, 429);
      assert.equal(await store.claim({ ...claim, now: 4000 }), null);
    });
    const columns = (await pool.query("SELECT column_name FROM information_schema.columns WHERE table_schema=$1 AND table_name LIKE 'pd_contact_%'", [schema])).rows.map(row => row.column_name);
    assert.ok(!columns.some(name => ['nome', 'email', 'telefone', 'mensagem', 'name', 'phone', 'message', 'context'].includes(name)));
  } finally { await pool.end(); await admin.query(`DROP SCHEMA ${schema} CASCADE`); await admin.end(); }
});
