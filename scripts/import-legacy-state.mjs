import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import nextEnv from '@next/env';
import { transaction, closeDatabase } from '../lib/server/database.mjs';

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const hash = /^[a-f0-9]{64}$/;
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const path = /^(?:\/(?:[a-z0-9-]+\/)*(?:privacidade\.html)?)$/;
const events = new Set(['page_view', 'scroll_25', 'scroll_50', 'scroll_75', 'scroll_100', 'contact_click', 'service_click', 'case_click', 'guide_click', 'nav_click', 'outbound_click', 'form_start', 'form_accepted']);
const matches = (pattern, value) => typeof value === 'string' && pattern.test(value);
const object = value => value && typeof value === 'object' && !Array.isArray(value);
function keys(value, allowed) {
  if (!object(value) || Object.keys(value).length !== allowed.length || Object.keys(value).some(key => !allowed.includes(key))) throw new Error('invalid_shape');
}
const integer = (value, minimum = 0, maximum = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && value >= minimum && value <= maximum;
const validPath = value => typeof value === 'string' && value.length <= 200 && path.test(value);
const date = value => new Date(value * 1000).toISOString().slice(0, 10);
function validate(input, now) {
  keys(input, ['version', 'exportedAt', 'contact', 'metrics']);
  if (input.version !== 1 || !integer(input.exportedAt, 0, now + 300)) throw new Error('invalid_export');
  keys(input.contact, ['attempts', 'submissions', 'security_tokens']); keys(input.metrics, ['totals', 'throttles']);
  const collections = [...Object.values(input.contact), ...Object.values(input.metrics)];
  if (collections.some(value => !Array.isArray(value)) || collections.reduce((sum, value) => sum + value.length, 0) > 100000) throw new Error('row_limit');
  for (const row of input.contact.attempts) {
    keys(row, ['ip_hash', 'at']);
    if (!matches(hash, row.ip_hash) || !integer(row.at, 0, Math.min(now, input.exportedAt) + 300)) throw new Error('invalid_attempt');
  }
  const seen = new Set();
  for (const row of input.contact.submissions) {
    keys(row, ['id', 'payload_hash', 'ip_hash', 'status', 'at']);
    if (!matches(uuid, row.id) || !matches(hash, row.payload_hash) || !matches(hash, row.ip_hash)
      || !['pending', 'sent', 'failed', 'uncertain'].includes(row.status)
      || !integer(row.at, 0, Math.min(now, input.exportedAt) + 300) || seen.has(`submission:${row.id}`)) throw new Error('invalid_submission');
    seen.add(`submission:${row.id}`);
  }
  for (const row of input.contact.security_tokens) {
    keys(row, ['token_hash', 'request_id', 'at']);
    if (!matches(hash, row.token_hash) || !matches(uuid, row.request_id)
      || !integer(row.at, 0, Math.min(now, input.exportedAt) + 300) || seen.has(`token:${row.token_hash}`)) throw new Error('invalid_security_token');
    seen.add(`token:${row.token_hash}`);
  }
  for (const row of input.metrics.totals) {
    keys(row, ['day', 'page', 'event', 'target', 'total']);
    if (typeof row.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.day) || !Number.isFinite(Date.parse(row.day))
      || new Date(row.day).toISOString().slice(0, 10) !== row.day || row.day > date(Math.min(now, input.exportedAt))
      || !validPath(row.page) || !events.has(row.event) || !(validPath(row.target) || ['', 'email', 'externo'].includes(row.target))
      || !integer(row.total, 1, 1000000000000) || seen.has(`metric:${JSON.stringify([row.day, row.page, row.event, row.target])}`)) throw new Error('invalid_metric');
    seen.add(`metric:${JSON.stringify([row.day, row.page, row.event, row.target])}`);
  }
  for (const row of input.metrics.throttles) {
    keys(row, ['key', 'at', 'total']);
    if (!matches(hash, row.key) || !integer(row.at, 0, Math.min(now, input.exportedAt) + 300)
      || !integer(row.total, 1, 1000000000) || seen.has(`throttle:${row.key}`)) throw new Error('invalid_throttle');
    seen.add(`throttle:${row.key}`);
  }
}

async function delta(client, source, kind, key, total, expires) {
  const previous = await client.query('SELECT imported_total FROM pd_legacy_import_ledger WHERE source=$1 AND kind=$2 AND key=$3', [source, kind, key]);
  const already = Number(previous.rows[0]?.imported_total || 0);
  await client.query(`INSERT INTO pd_legacy_import_ledger(source,kind,key,imported_total,expires_at) VALUES($1,$2,$3,$4,$5)
    ON CONFLICT(source,kind,key) DO UPDATE SET imported_total=GREATEST(pd_legacy_import_ledger.imported_total,EXCLUDED.imported_total),expires_at=GREATEST(pd_legacy_import_ledger.expires_at,EXCLUDED.expires_at)`, [source, kind, key, total, expires]);
  return Math.max(0, total - already);
}

export async function importLegacyState(input, options = {}) {
  const env = options.env || process.env;
  if (env.PD_LEGACY_IMPORT !== '1') throw new Error('explicit_opt_in_required');
  const source = env.PD_LEGACY_SOURCE_ID;
  if (typeof source !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(source)) throw new Error('stable_source_id_required');
  const now = options.now ?? Math.floor(Date.now() / 1000);
  validate(input, now);
  const runTransaction = options.transaction || transaction;
  return runTransaction(async client => {
    // Same order every time; these are the locks used by the running APIs.
    await client.query('SELECT pg_advisory_xact_lock($1)', [73504401]);
    await client.query('SELECT pg_advisory_xact_lock($1)', [74673802]);
    await client.query('DELETE FROM pd_legacy_import_ledger WHERE expires_at<=$1', [now]);
    const summary = { version: 1, metricsAdded: 0, attemptsAdded: 0, submissionsProcessed: 0, tokensProcessed: 0, throttlesProcessed: 0 };
    const since = date(now - 89 * 86400);
    for (const row of input.metrics.totals.filter(row => row.day >= since)) {
      const increase = await delta(client, source, 'metric', digest([row.day, row.page, row.event, row.target]), row.total, Date.parse(row.day) / 1000 + 90 * 86400);
      if (increase) {
        await client.query(`INSERT INTO pd_metrics_totals(day,page,event,target,total) VALUES($1::date,$2,$3,$4,$5)
          ON CONFLICT(day,page,event,target) DO UPDATE SET total=pd_metrics_totals.total+EXCLUDED.total`, [row.day, row.page, row.event, row.target, increase]);
        summary.metricsAdded += increase;
      }
    }
    const grouped = new Map();
    for (const row of input.contact.attempts.filter(row => row.at >= now - 3600)) {
      const key = JSON.stringify([row.ip_hash, row.at]);
      grouped.set(key, { ...row, total: (grouped.get(key)?.total || 0) + 1 });
    }
    for (const row of grouped.values()) {
      // Attempts have no durable import ledger: their IP HMACs expire with the
      // normal one-hour application state. Preserve the greatest multiplicity
      // for the same HMAC/second on repeated imports.
      const previous = await client.query('SELECT COUNT(*) AS total FROM pd_contact_attempts WHERE ip_hash=$1 AND at=$2', [row.ip_hash, row.at]);
      const increase = Math.max(0, row.total - Number(previous.rows[0].total));
      if (increase) {
        await client.query('INSERT INTO pd_contact_attempts(ip_hash,at) SELECT $1,$2 FROM generate_series(1,$3::integer)', [row.ip_hash, row.at, increase]);
        summary.attemptsAdded += increase;
      }
    }
    const rank = { failed: 0, pending: 1, uncertain: 2, sent: 3 };
    for (const row of input.contact.submissions.filter(row => row.at >= now - 86400)) {
      const previous = (await client.query('SELECT payload_hash,ip_hash,status FROM pd_contact_submissions WHERE id=$1 FOR UPDATE', [row.id])).rows[0];
      if (previous && (previous.payload_hash !== row.payload_hash || previous.ip_hash !== row.ip_hash)) throw new Error('conflicting_submission');
      const status = previous && rank[previous.status] > rank[row.status] ? previous.status : row.status;
      await client.query(`INSERT INTO pd_contact_submissions(id,payload_hash,ip_hash,status,at) VALUES($1,$2,$3,$4,$5)
        ON CONFLICT(id) DO UPDATE SET status=EXCLUDED.status,at=GREATEST(pd_contact_submissions.at,EXCLUDED.at)`, [row.id, row.payload_hash, row.ip_hash, status, row.at]);
      summary.submissionsProcessed++;
    }
    for (const row of input.contact.security_tokens.filter(row => row.at >= now - 86400)) {
      await client.query('INSERT INTO pd_contact_security_tokens(token_hash,request_id,at) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [row.token_hash, row.request_id, row.at]);
      summary.tokensProcessed++;
    }
    for (const row of input.metrics.throttles.filter(row => row.at >= now - 3600)) {
      await client.query(`INSERT INTO pd_metrics_throttles(key,at,total) VALUES($1,$2,$3)
        ON CONFLICT(key) DO UPDATE SET at=GREATEST(pd_metrics_throttles.at,EXCLUDED.at),total=GREATEST(pd_metrics_throttles.total,EXCLUDED.total)`, [row.key, row.at, row.total]);
      summary.throttlesProcessed++;
    }
    return summary;
  });
}

async function main() {
  nextEnv.loadEnvConfig(process.cwd());
  try {
    if (process.stdin.isTTY) throw new Error('stdin_required');
    const chunks = []; let length = 0;
    for await (const chunk of process.stdin) {
      length += chunk.length;
      if (length > 32 * 1024 * 1024) throw new Error('size_limit');
      chunks.push(chunk);
    }
    const input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
    console.log(JSON.stringify(await importLegacyState(input)));
  } catch {
    console.error('Importação não concluída. Confira o opt-in, a fonte estável, o JSON, as migrações e o banco de destino. Nenhum lote parcial foi mantido.');
    process.exitCode = 1;
  } finally { await closeDatabase(); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
