import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { createMetricsHandlers } from '../lib/server/metrics.mjs';
import { hashDashboardPassword } from '../lib/server/metrics-password.mjs';

test('PostgreSQL metrics serialize concurrent writes, enforce rates, prune and protect dashboard', {
  skip: !process.env.PD_TEST_DATABASE_URL && 'Set PD_TEST_DATABASE_URL to run isolated real PostgreSQL verification.',
}, async () => {
  const schema = `pd_metrics_test_${randomBytes(8).toString('hex')}`;
  const admin = new pg.Pool({ connectionString: process.env.PD_TEST_DATABASE_URL, max: 1 });
  let pool;
  try {
    await admin.query(`CREATE SCHEMA ${schema}`);
    pool = new pg.Pool({ connectionString: process.env.PD_TEST_DATABASE_URL, max: 8, options: `-csearch_path=${schema}` });
    await pool.query(await readFile(new URL('../server/migrations/002-metrics.sql', import.meta.url), 'utf8'));
    await pool.query(await readFile(new URL('../server/migrations/003-legacy-import.sql', import.meta.url), 'utf8'));
    const env = { PD_RATE_SECRET: 'synthetic-rate-secret'.repeat(4), PD_METRICS_USER: 'synthetic',
      PD_METRICS_PASSWORD_HASH: await hashDashboardPassword('synthetic-password-only') };
    const now = Date.parse('2026-11-17T12:00:00Z');
    const transaction = async callback => {
      const client = await pool.connect();
      try { await client.query('BEGIN'); const result = await callback(client); await client.query('COMMIT'); return result; }
      catch (error) { await client.query('ROLLBACK'); throw error; }
      finally { client.release(); }
    };
    const service = createMetricsHandlers({ env, now: () => now, transaction, pages: ['/'],
      requestIdentity: () => ({ origin: 'https://portfolio.example', ip: '192.0.2.30' }) });
    const request = (headers = {}, path = '/api/metricas/', method = 'POST') => new Request(`https://portfolio.example${path}`, {
      method, headers: { Origin: 'https://portfolio.example', 'Content-Type': 'application/json', ...headers },
      ...(method === 'POST' ? { body: JSON.stringify({ page: '/', events: [{ name: 'page_view', target: '' }] }) } : {}),
    });

    await pool.query("INSERT INTO pd_metrics_totals VALUES ('2026-08-19', '/', 'page_view', '', 999), ('2026-08-20', '/', 'page_view', '', 2)");
    await pool.query("INSERT INTO pd_metrics_throttles VALUES ('expired-hmac', 0, 10)");
    await pool.query("INSERT INTO pd_legacy_import_ledger VALUES ('synthetic','metric','expired-bucket',999,0)");
    const responses = await Promise.all(Array.from({ length: 70 }, () => service.ingest(request())));
    assert.equal(responses.filter(response => response.status === 202).length, 60);
    assert.equal(responses.filter(response => response.status === 429).length, 10);
    assert.deepEqual((await pool.query("SELECT day::text, total::text FROM pd_metrics_totals ORDER BY day")).rows, [
      { day: '2026-08-20', total: '2' }, { day: '2026-11-17', total: '60' },
    ]);
    const throttle = (await pool.query('SELECT key, total FROM pd_metrics_throttles')).rows;
    assert.equal(throttle.length, 1);
    assert.match(throttle[0].key, /^[a-f0-9]{64}$/);
    assert.equal(throttle[0].total, 70);
    assert.equal((await pool.query('SELECT count(*) FROM pd_legacy_import_ledger')).rows[0].count, '0');

    await service.accepted(request({ 'X-PD-Metrics': '1', DNT: '1' }));
    assert.equal((await pool.query("SELECT total FROM pd_metrics_totals WHERE event='form_accepted'")).rowCount, 0);
    await service.accepted(request({ 'X-PD-Metrics': '1' }));
    assert.equal((await pool.query("SELECT total FROM pd_metrics_totals WHERE event='form_accepted'")).rows[0].total, '1');

    assert.equal((await service.dashboard(request({}, '/metricas/', 'GET'))).status, 401);
    const auth = { Authorization: `Basic ${Buffer.from('synthetic:synthetic-password-only').toString('base64')}` };
    const dashboard = await service.dashboard(request(auth, '/metricas/?dias=7', 'GET'));
    assert.equal(dashboard.status, 200);
    assert.match(await dashboard.text(), /60 visualizações · 1 solicitações aceitas/);
    assert.equal(dashboard.headers.get('set-cookie'), null);
    assert.match(dashboard.headers.get('cache-control'), /no-store/);

    // At the global cap a full batch is rejected atomically.
    await pool.query('DELETE FROM pd_metrics_throttles');
    await pool.query("UPDATE pd_metrics_totals SET total=99999 WHERE day='2026-11-17' AND event='page_view'");
    assert.equal((await service.ingest(request())).status, 429);
    assert.equal((await pool.query("SELECT total FROM pd_metrics_totals WHERE day='2026-11-17' AND event='page_view'")).rows[0].total, '99999');
  } finally {
    if (pool) await pool.end();
    await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await admin.end();
  }
});
