import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { importLegacyState } from '../scripts/import-legacy-state.mjs';

const now = Math.floor(Date.now() / 1000);
const id = '01234567-89ab-4cde-8abc-0123456789ab';
const env = { PD_LEGACY_IMPORT: '1', PD_LEGACY_SOURCE_ID: 'synthetic-apache' };
const empty = () => ({ version: 1, exportedAt: now, contact: { attempts: [], submissions: [], security_tokens: [] }, metrics: { totals: [], throttles: [] } });
const run = (command, args) => {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
};

test('export reads SQLite snapshots only, excludes expired data and never exports extra private columns', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'pd-legacy-fixture-'));
  const contact = path.join(directory, 'contact.sqlite'), metrics = path.join(directory, 'metrics.sqlite');
  try {
    run('python3', ['-c', `import sqlite3,sys,time,datetime
now=int(time.time()); contact=sqlite3.connect(sys.argv[1]); metrics=sqlite3.connect(sys.argv[2])
contact.executescript('CREATE TABLE attempts(ip_hash TEXT,at INTEGER); CREATE TABLE submissions(id TEXT,payload_hash TEXT,ip_hash TEXT,status TEXT,at INTEGER,private_message TEXT); CREATE TABLE security_tokens(token_hash TEXT,request_id TEXT,at INTEGER);')
contact.executemany('INSERT INTO attempts VALUES(?,?)',[('a'*64,now),('b'*64,now-3601)])
contact.execute('INSERT INTO submissions VALUES(?,?,?,?,?,?)',('${id}','c'*64,'a'*64,'uncertain',now,'DO-NOT-EXPORT-PRIVATE-CONTENT'))
contact.execute('INSERT INTO security_tokens VALUES(?,?,?)',('d'*64,'${id}',now))
contact.commit();contact.close()
metrics.executescript('CREATE TABLE totals(day TEXT,page TEXT,event TEXT,target TEXT,total INTEGER); CREATE TABLE throttles(key TEXT,at INTEGER,total INTEGER);')
today=datetime.datetime.now(datetime.timezone.utc).date(); metrics.executemany('INSERT INTO totals VALUES(?,?,?,?,?)',[(today.isoformat(),'/','page_view','',5),((today-datetime.timedelta(days=90)).isoformat(),'/','page_view','',999)])
metrics.execute('INSERT INTO throttles VALUES(?,?,?)',('e'*64,now,4));metrics.commit();metrics.close()`, contact, metrics]);
    const before = await stat(contact);
    const output = run('python3', ['scripts/export-legacy-state.py', '--contact-db', contact, '--metrics-db', metrics]);
    assert.ok(!output.includes('DO-NOT-EXPORT'));
    const document = JSON.parse(output);
    assert.equal(document.contact.attempts.length, 1);
    assert.equal(document.metrics.totals.length, 1);
    assert.equal(document.contact.submissions[0].status, 'uncertain');
    const after = await stat(contact);
    assert.equal(after.mtimeMs, before.mtimeMs);
    const missing = spawnSync('python3', ['scripts/export-legacy-state.py', '--contact-db', path.join(directory, 'missing.sqlite')], { encoding: 'utf8' });
    assert.equal(missing.status, 1);
    assert.equal(missing.stdout, '');
    await assert.rejects(stat(path.join(directory, 'missing.sqlite')));
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('import requires explicit opt-in, stable source and strict PII-free input before touching PostgreSQL', async () => {
  let touched = false;
  const transaction = async () => { touched = true; throw new Error('must not connect'); };
  await assert.rejects(importLegacyState(empty(), { env: {}, now, transaction }));
  await assert.rejects(importLegacyState(empty(), { env: { PD_LEGACY_IMPORT: '1' }, now, transaction }));
  for (const change of [
    document => { document.contact.submissions = [{ id, payload_hash: 'c'.repeat(64), ip_hash: 'a'.repeat(64), status: 'sent', at: now, email: 'private@example.com' }]; },
    document => { document.metrics.totals = [{ day: new Date(now * 1000).toISOString().slice(0, 10), page: '/?email=private', event: 'page_view', target: '', total: 1 }]; },
    document => { document.contact.attempts = [{ ip_hash: ['a'.repeat(64)], at: now }]; },
    document => { document.exportedAt = now + 301; },
    document => { document.metrics.totals = [{ day: '2026-02-30', page: '/', event: 'page_view', target: '', total: 1 }]; },
  ]) {
    const document = empty(); change(document);
    await assert.rejects(importLegacyState(document, { env, now, transaction }));
  }
  assert.equal(touched, false);
});

test('PostgreSQL legacy import is atomic, preserves live counters, imports only deltas and keeps blocked delivery states', {
  skip: !process.env.PD_TEST_DATABASE_URL && 'Set PD_TEST_DATABASE_URL for a real isolated PostgreSQL migration test.',
}, async () => {
  const schema = `pd_import_test_${randomBytes(8).toString('hex')}`;
  const admin = new pg.Pool({ connectionString: process.env.PD_TEST_DATABASE_URL, max: 1 });
  let pool;
  try {
    await admin.query(`CREATE SCHEMA ${schema}`);
    pool = new pg.Pool({ connectionString: process.env.PD_TEST_DATABASE_URL, max: 2, options: `-csearch_path=${schema}` });
    for (const file of ['001-contact.sql', '002-metrics.sql', '003-legacy-import.sql']) {
      await pool.query(await readFile(new URL(`../server/migrations/${file}`, import.meta.url), 'utf8'));
    }
    const transaction = async callback => {
      const client = await pool.connect();
      try { await client.query('BEGIN'); const result = await callback(client); await client.query('COMMIT'); return result; }
      catch (error) { await client.query('ROLLBACK'); throw error; }
      finally { client.release(); }
    };
    const document = empty(), today = new Date(now * 1000).toISOString().slice(0, 10);
    document.metrics.totals.push({ day: today, page: '/', event: 'page_view', target: '', total: 5 });
    document.metrics.throttles.push({ key: 'e'.repeat(64), at: now, total: 4 });
    document.contact.attempts.push({ ip_hash: 'a'.repeat(64), at: now }, { ip_hash: 'a'.repeat(64), at: now });
    document.contact.submissions.push({ id, payload_hash: 'c'.repeat(64), ip_hash: 'a'.repeat(64), status: 'uncertain', at: now });
    document.contact.security_tokens.push({ token_hash: 'd'.repeat(64), request_id: id, at: now });
    await pool.query("INSERT INTO pd_metrics_totals VALUES($1::date,'/','page_view','',3)", [today]);
    const first = await importLegacyState(document, { env, now, transaction });
    assert.equal(first.metricsAdded, 5);
    assert.equal(first.attemptsAdded, 2);
    const second = await importLegacyState(document, { env, now, transaction });
    assert.equal(second.metricsAdded, 0);
    assert.equal(second.attemptsAdded, 0);
    assert.equal((await pool.query('SELECT total FROM pd_metrics_totals')).rows[0].total, '8');
    document.metrics.totals[0].total = 8;
    document.contact.attempts.push({ ip_hash: 'a'.repeat(64), at: now });
    assert.equal((await importLegacyState(document, { env, now, transaction })).metricsAdded, 3);
    assert.equal((await pool.query('SELECT total FROM pd_metrics_totals')).rows[0].total, '11');
    assert.equal((await pool.query('SELECT count(*) FROM pd_contact_attempts')).rows[0].count, '3');
    assert.equal((await pool.query('SELECT status FROM pd_contact_submissions')).rows[0].status, 'uncertain');
    await pool.query("UPDATE pd_contact_submissions SET status='sent'");
    document.contact.submissions[0].status = 'failed';
    await importLegacyState(document, { env, now, transaction });
    assert.equal((await pool.query('SELECT status FROM pd_contact_submissions')).rows[0].status, 'sent');
    document.metrics.totals[0].total = 100;
    document.contact.submissions[0].payload_hash = 'f'.repeat(64);
    await assert.rejects(importLegacyState(document, { env, now, transaction }));
    assert.equal((await pool.query('SELECT total FROM pd_metrics_totals')).rows[0].total, '11', 'conflict rolls back even earlier counter increments and ledger changes');
  } finally {
    if (pool) await pool.end();
    await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await admin.end();
  }
});
