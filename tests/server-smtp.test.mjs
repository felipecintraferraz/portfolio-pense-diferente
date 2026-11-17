// All traffic terminates at an ephemeral TLS SMTP sink on 127.0.0.1.
// A child process trusts only this synthetic CA in addition to Node's normal
// trust store. TLS verification remains enabled in the production mail adapter.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import tls from 'node:tls';
import { randomUUID, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { createContactHandler } from '../lib/server/contact.mjs';
import { createContactStore } from '../lib/server/contact-store.mjs';
import { contactMailSettings, contactMessage, sendContactMail } from '../lib/server/mail.mjs';
import { hashDashboardPassword } from '../lib/server/metrics-password.mjs';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const hasProductionBuild = await fs.access(path.join(projectRoot, '.next', 'BUILD_ID')).then(() => true, () => false);

async function availablePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

if (process.env.PD_SMTP_TEST_CHILD !== '1') {
  test('real SMTP TLS acceptance, failures and safe retry behavior', async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'pd-smtp-tls-'));
    try {
      execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', path.join(directory, 'key.pem'),
        '-out', path.join(directory, 'cert.pem'), '-days', '1', '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost,IP:127.0.0.1'], { stdio: 'ignore' });
      const result = await new Promise((resolve, reject) => {
        const childEnvironment = { ...process.env, PD_SMTP_TEST_CHILD: '1', PD_SMTP_TEST_DIRECTORY: directory,
          NODE_EXTRA_CA_CERTS: path.join(directory, 'cert.pem') };
        // This subprocess is a standalone test runner. Inheriting Node's parent
        // IPC context would emit its binary reporter protocol into our stdout.
        delete childEnvironment.NODE_TEST_CONTEXT;
        const child = spawn(process.execPath, ['--test-reporter=spec', fileURLToPath(import.meta.url)], {
          env: childEnvironment, stdio: ['ignore', 'pipe', 'pipe'] });
        let output = '';
        child.stdout.on('data', chunk => { output += chunk; });
        child.stderr.on('data', chunk => { output += chunk; });
        child.on('error', reject);
        child.on('exit', code => resolve({ code, output }));
      });
      assert.equal(result.code, 0, result.output);
      assert.doesNotMatch(result.output, /\x00/, 'child output must contain readable test evidence, not binary reporter frames');
      // Report the child test evidence without printing any environment values.
      process.stdout.write(result.output);
    } finally { await fs.rm(directory, { recursive: true, force: true }); }
  });
} else {
  test('isolated Nodemailer with verified TLS and a local SMTP sink', async t => {
    const directory = process.env.PD_SMTP_TEST_DIRECTORY;
    const sockets = new Set();
    const sink = { mode: 'accepted', messages: [] };
    const server = tls.createServer({ key: await fs.readFile(path.join(directory, 'key.pem')), cert: await fs.readFile(path.join(directory, 'cert.pem')) }, socket => {
      sockets.add(socket);
      socket.on('close', () => sockets.delete(socket));
      socket.on('error', () => {});
      socket.write('220 localhost synthetic TLS SMTP\r\n');
      let buffer = '', data = false, message = '';
      socket.on('data', chunk => {
        buffer += chunk.toString('utf8');
        let boundary;
        while ((boundary = buffer.indexOf('\r\n')) >= 0) {
          const line = buffer.slice(0, boundary); buffer = buffer.slice(boundary + 2);
          if (data) {
            if (line === '.') {
              data = false; sink.messages.push(message); message = '';
              if (sink.mode === 'after-data') { socket.destroy(); return; }
              socket.write('250 queued synthetic-only\r\n');
            } else message += line.replace(/^\.\./, '.') + '\r\n';
          } else if (/^(EHLO|HELO)\b/i.test(line)) socket.write('250-localhost\r\n250 AUTH PLAIN\r\n');
          else if (/^AUTH\b/i.test(line)) {
            if (sink.mode === 'before-data') { socket.destroy(); return; }
            socket.write('235 authenticated synthetic\r\n');
          } else if (/^(MAIL FROM|RCPT TO|RSET)/i.test(line)) socket.write('250 ok\r\n');
          else if (line === 'DATA') { data = true; socket.write('354 message\r\n'); }
          else if (line === 'QUIT') socket.end('221 bye\r\n');
          else socket.write('250 ok\r\n');
        }
      });
    });
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    const env = { PD_SITE_ORIGIN: 'http://localhost:3000', PD_RATE_SECRET: 'synthetic-rate-secret-'.repeat(3),
      PD_SMTP_HOST: 'localhost', PD_SMTP_PORT: String(server.address().port), PD_SMTP_ENCRYPTION: 'ssl',
      PD_SMTP_USER: 'synthetic', PD_SMTP_PASSWORD: 'synthetic-only', PD_SMTP_FROM: 'sender@example.test' };
    const config = contactMailSettings(env);
    const fields = { name: 'Pessoa sintética', email: 'person@example.test', phone: '', service: 'Automação ou integração', message: 'Descrição sintética de teste TLS.' };
    const message = contactMessage(fields, randomUUID(), 'localhost', config);
    try {
      await t.test('accepts one message using certificate verification and authenticated SMTP', async () => {
        sink.mode = 'accepted'; sink.messages.length = 0;
        assert.deepEqual(await sendContactMail({ config, message }), { accepted: true });
        assert.equal(sink.messages.length, 1);
        assert.match(sink.messages[0], /Reply-To: .*person@example.test/);
        assert.match(sink.messages[0], /Content-Transfer-Encoding: base64/i);
        assert.ok(Buffer.from(sink.messages[0].split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\s/g, ''), 'base64').toString().includes(fields.message));
      });
      await t.test('disconnect before DATA is failed and transmits no message', async () => {
        sink.mode = 'before-data'; sink.messages.length = 0;
        await assert.rejects(() => sendContactMail({ config, message }), error => error.deliveryState === 'failed');
        assert.equal(sink.messages.length, 0);
      });
      await t.test('disconnect after DATA is uncertain and does not retry inside Nodemailer', async () => {
        sink.mode = 'after-data'; sink.messages.length = 0;
        await assert.rejects(() => sendContactMail({ config, message }), error => error.deliveryState === 'uncertain');
        assert.equal(sink.messages.length, 1);
      });
      await t.test('real PostgreSQL + real TLS SMTP preserve retry and dedup outcomes', { skip: !process.env.PD_TEST_DATABASE_URL }, async () => {
        const schema = `pd_smtp_test_${randomBytes(8).toString('hex')}`;
        const admin = new pg.Pool({ connectionString: process.env.PD_TEST_DATABASE_URL });
        await admin.query(`CREATE SCHEMA ${schema}`);
        const pool = new pg.Pool({ connectionString: process.env.PD_TEST_DATABASE_URL, options: `-c search_path=${schema}` });
        const database = { query: (text, values) => pool.query(text, values), transaction: async callback => {
          const client = await pool.connect();
          try { await client.query('BEGIN'); const result = await callback(client); await client.query('COMMIT'); return result; }
          catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
        } };
        try {
          await pool.query(await fs.readFile(new URL('../server/migrations/001-contact.sql', import.meta.url), 'utf8'));
          const store = createContactStore(database);
          const session = await store.session('', env.PD_RATE_SECRET, 100, true);
          const handler = createContactHandler({ env, store, now: () => 105, acceptedContact: async () => {} });
          const payload = { nome: fields.name, email: fields.email, telefone: '', interesse: fields.service, mensagem: fields.message, website: '' };
          const request = id => new Request('http://localhost:3000/api/contato/', { method: 'POST', headers: { Origin: env.PD_SITE_ORIGIN,
            'Content-Type': 'application/json', Cookie: `pd_contact=${session.cookie}`, 'X-CSRF-Token': session.csrf, 'X-Request-ID': id }, body: JSON.stringify(payload) });
          const status = async id => (await pool.query('SELECT status FROM pd_contact_submissions WHERE id=$1', [id])).rows[0]?.status;
          sink.mode = 'before-data'; sink.messages.length = 0;
          const retryId = randomUUID();
          assert.equal((await handler(request(retryId))).status, 503);
          assert.equal(await status(retryId), 'failed');
          assert.equal(sink.messages.length, 0);
          sink.mode = 'accepted';
          assert.equal((await handler(request(retryId))).status, 200);
          assert.equal(await status(retryId), 'sent');
          assert.equal((await handler(request(retryId))).status, 200);
          assert.equal(sink.messages.length, 1);
          await pool.query('TRUNCATE pd_contact_attempts,pd_contact_submissions,pd_contact_security_tokens');
          sink.mode = 'after-data'; sink.messages.length = 0;
          const uncertainId = randomUUID();
          assert.equal((await handler(request(uncertainId))).status, 409);
          assert.equal(await status(uncertainId), 'uncertain');
          sink.mode = 'accepted';
          assert.equal((await handler(request(uncertainId))).status, 409);
          assert.equal(sink.messages.length, 1);
        } finally { await pool.end(); await admin.query(`DROP SCHEMA ${schema} CASCADE`); await admin.end(); }
      });
      await t.test('production Next HTTP routes, legacy aliases, SMTP, metrics and dashboard', {
        skip: !process.env.PD_TEST_DATABASE_URL || !hasProductionBuild,
      }, async () => {
        const schema = `pd_http_test_${randomBytes(8).toString('hex')}`;
        const admin = new pg.Pool({ connectionString: process.env.PD_TEST_DATABASE_URL });
        await admin.query(`CREATE SCHEMA ${schema}`);
        const databaseUrl = new URL(process.env.PD_TEST_DATABASE_URL);
        databaseUrl.searchParams.set('options', `-c search_path=${schema}`);
        const pool = new pg.Pool({ connectionString: databaseUrl.href });
        let next, nextExit, output = '';
        try {
          const migrations = (await fs.readdir(new URL('../server/migrations/', import.meta.url)))
            .filter(file => /^\d{3}-[a-z0-9-]+\.sql$/.test(file)).sort();
          for (const file of migrations) await pool.query(await fs.readFile(new URL(`../server/migrations/${file}`, import.meta.url), 'utf8'));
          const port = await availablePort();
          const base = `http://127.0.0.1:${port}`;
          const password = 'synthetic-dashboard-only-password';
          const hash = await hashDashboardPassword(password);
          const nextEnvironment = { ...process.env, ...env, PD_SITE_ORIGIN: base, PD_ALLOWED_ORIGINS: '',
            PD_DATABASE_URL: databaseUrl.href, PD_METRICS_USER: 'synthetic', PD_METRICS_PASSWORD_HASH: hash,
            PD_CONTACT_TO: 'recipient@example.test', TURNSTILE_SITE_KEY: '', TURNSTILE_SECRET_KEY: '',
            VERCEL: '', NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1' };
          delete nextEnvironment.NODE_TEST_CONTEXT;
          next = spawn(process.execPath, [path.join(projectRoot, 'node_modules/next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
            cwd: projectRoot, env: nextEnvironment, stdio: ['ignore', 'pipe', 'pipe'],
          });
          next.stdout.on('data', chunk => { output = (output + chunk).slice(-32000); });
          next.stderr.on('data', chunk => { output = (output + chunk).slice(-32000); });
          nextExit = new Promise((resolve, reject) => { next.on('error', reject); next.on('exit', resolve); });
          let ready = false;
          for (let attempt = 0; attempt < 150; attempt++) {
            if (next.exitCode !== null) break;
            try { const result = await fetch(`${base}/robots.txt`, { signal: AbortSignal.timeout(500) }); ready = result.status === 200; await result.arrayBuffer(); }
            catch { /* Wait for the local production listener. */ }
            if (ready) break;
            await new Promise(resolve => setTimeout(resolve, 100));
          }
          assert.equal(ready, true, `Local Next production listener did not become ready: ${output}`);
          sink.mode = 'accepted'; sink.messages.length = 0;
          const get = await fetch(`${base}/api/contato/`, { headers: { Origin: base }, redirect: 'manual' });
          assert.equal(get.status, 200, await get.clone().text());
          assert.match(get.headers.get('cache-control'), /no-store/);
          const form = await get.json();
          assert.equal(form.turnstile.enabled, false);
          assert.equal(typeof form.token, 'string');
          const cookie = get.headers.get('set-cookie')?.split(';')[0];
          assert.ok(cookie);
          await pool.query('UPDATE pd_contact_sessions SET issued=issued-3');
          let requestId = randomUUID();
          let payload = { nome: fields.name, email: fields.email, telefone: '', interesse: fields.service,
            mensagem: fields.message, website: '' };
          const post = (endpoint = '/api/contato/', extraHeaders = {}) => fetch(base + endpoint, {
            method: 'POST', redirect: 'manual', headers: { Origin: base, 'Content-Type': 'application/json',
              Cookie: cookie, 'X-CSRF-Token': form.token, 'X-Request-ID': requestId, 'X-PD-Metrics': '1', ...extraHeaders }, body: JSON.stringify(payload),
          });
          assert.equal((await post('/api/contato/', { 'X-CSRF-Token': 'bad-token' })).status, 403);
          const delivered = await post();
          assert.equal(delivered.status, 200, await delivered.clone().text());
          assert.equal((await delivered.json()).ok, true);
          assert.equal(sink.messages.length, 1);
          assert.equal((await post()).status, 200);
          assert.equal(sink.messages.length, 1);
          const acceptedCount = async () => Number((await pool.query("SELECT COALESCE(SUM(total),0) AS total FROM pd_metrics_totals WHERE event='form_accepted'")).rows[0].total);
          assert.equal(await acceptedCount(), 1);
          const oldGet = await fetch(`${base}/api/contato.php`, { headers: { Origin: base, Cookie: cookie }, redirect: 'manual' });
          assert.equal(oldGet.status, 200, await oldGet.clone().text());
          assert.equal((await oldGet.json()).token, form.token);
          assert.equal((await post('/api/contato.php')).status, 200);
          assert.equal(sink.messages.length, 1);
          requestId = randomUUID(); payload = { ...payload, mensagem: `${fields.message} Alias antigo.` };
          const aliasDelivered = await post('/api/contato.php');
          assert.equal(aliasDelivered.status, 200, await aliasDelivered.clone().text());
          assert.equal(sink.messages.length, 2);
          assert.equal(await acceptedCount(), 2);
          for (const endpoint of ['/api/metricas/', '/api/metricas.php']) {
            const metric = await fetch(base + endpoint, { method: 'POST', redirect: 'manual', headers: { Origin: base,
              'Content-Type': 'application/json' }, body: JSON.stringify({ page: '/', events: [{ name: 'page_view', target: '' }] }) });
            assert.equal(metric.status, 202, await metric.clone().text());
          }
          for (const endpoint of ['/metricas/', '/api/metricas-painel.php']) {
            const privatePanel = await fetch(base + endpoint, { redirect: 'manual' });
            assert.equal(privatePanel.status, 401, await privatePanel.clone().text());
            const panel = await fetch(base + endpoint, { redirect: 'manual', headers: {
              Authorization: `Basic ${Buffer.from(`synthetic:${password}`).toString('base64')}`,
            } });
            assert.equal(panel.status, 200, await panel.clone().text());
            const html = await panel.text();
            assert.match(html, /2 visualizações · 2 solicitações aceitas/);
            assert.match(panel.headers.get('cache-control'), /no-store/);
          }
          sink.mode = 'after-data'; sink.messages.length = 0;
          requestId = randomUUID(); payload = { ...payload, mensagem: `${fields.message} Resultado incerto.` };
          const uncertain = await post();
          assert.equal(uncertain.status, 409, await uncertain.clone().text());
          assert.equal((await pool.query('SELECT status FROM pd_contact_submissions WHERE id=$1', [requestId])).rows[0].status, 'uncertain');
          sink.mode = 'accepted';
          assert.equal((await post()).status, 409);
          assert.equal(sink.messages.length, 1);
          assert.equal(await acceptedCount(), 2);
        } finally {
          if (next && next.exitCode === null) {
            next.kill('SIGTERM');
            const timeout = setTimeout(() => next.kill('SIGKILL'), 5000);
            await nextExit;
            clearTimeout(timeout);
          }
          await pool.end(); await admin.query(`DROP SCHEMA ${schema} CASCADE`); await admin.end();
        }
      });
    } finally {
      for (const socket of sockets) socket.destroy();
      await new Promise(resolve => server.close(resolve));
    }
  });
}
