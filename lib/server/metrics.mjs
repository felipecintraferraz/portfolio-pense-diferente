import { timingSafeEqual } from 'node:crypto';
import { pageRecords } from '../content.mjs';
import { transaction } from './database.mjs';
import { HttpError, jsonResponse, readJson, requestIdentity, hmac } from './http.mjs';
import { validPasswordHash, verifyDashboardPassword } from './metrics-password.mjs';

const eventNames = {
  page_view: 'Visualizações de página', scroll_25: 'Rolagem 25%', scroll_50: 'Rolagem 50%',
  scroll_75: 'Rolagem 75%', scroll_100: 'Fim do conteúdo', contact_click: 'Cliques em contato',
  service_click: 'Cliques em serviços', case_click: 'Cliques em cases', guide_click: 'Cliques em guias',
  nav_click: 'Outros links internos', outbound_click: 'Links externos', form_start: 'Início do formulário',
  form_accepted: 'Solicitações aceitas pelo SMTP',
};
const browserEvents = new Set(Object.keys(eventNames).filter(name => name !== 'form_accepted'));
const lockKey = 74673802;
const privateHeaders = {
  'Cache-Control': 'no-store, private', 'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
};
const date = milliseconds => new Date(milliseconds).toISOString().slice(0, 10);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => object(value) && Object.keys(value).every(key => keys.includes(key));
const privacyDenied = request => request.headers.get('dnt') === '1' || request.headers.get('sec-gpc') === '1';

function configuration(env) {
  if (typeof env.PD_RATE_SECRET !== 'string' || env.PD_RATE_SECRET.length < 32
    || typeof env.PD_METRICS_USER !== 'string' || !/^[^:\x00-\x20\x7f]{1,100}$/.test(env.PD_METRICS_USER)
    || !validPasswordHash(env.PD_METRICS_PASSWORD_HASH)) throw new Error('metrics_not_configured');
  return { secret: env.PD_RATE_SECRET, user: env.PD_METRICS_USER, hash: env.PD_METRICS_PASSWORD_HASH };
}

function validPayload(input, pages) {
  if (!exactKeys(input, ['page', 'events']) || !pages.has(input.page) || !Array.isArray(input.events)
    || input.events.length < 1 || input.events.length > 12) return false;
  return input.events.every(event => exactKeys(event, ['name', 'target']) && browserEvents.has(event.name)
    && typeof event.target === 'string' && (pages.has(event.target) || ['', 'email', 'externo'].includes(event.target)));
}

async function prune(client, now) {
  await client.query('DELETE FROM pd_metrics_totals WHERE day < $1::date', [date(now - 89 * 86400000)]);
  await client.query('DELETE FROM pd_metrics_throttles WHERE at < $1', [Math.floor(now / 1000) - 3600]);
  await client.query('DELETE FROM pd_legacy_import_ledger WHERE expires_at <= $1', [Math.floor(now / 1000)]);
}

async function throttle(client, config, purpose, ip, now, maximum) {
  const key = throttleKey(config, purpose, ip, now);
  const result = await client.query(`INSERT INTO pd_metrics_throttles (key, at, total) VALUES ($1, $2, 1)
    ON CONFLICT (key) DO UPDATE SET total = pd_metrics_throttles.total + 1 RETURNING total`, [key, Math.floor(now / 1000)]);
  return Number(result.rows[0].total) <= maximum;
}

const throttleKey = (config, purpose, ip, now) => hmac(`${purpose}|${Math.floor(now / 900000)}|${ip}`, config.secret);

async function increment(client, day, page, event, target = '') {
  await client.query(`INSERT INTO pd_metrics_totals (day, page, event, target, total) VALUES ($1::date, $2, $3, $4, 1)
    ON CONFLICT (day, page, event, target) DO UPDATE SET total = pd_metrics_totals.total + 1`, [day, page, event, target]);
}

function equal(left, right) {
  const a = Buffer.from(left), b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function authenticated(request, config) {
  const authorization = request.headers.get('authorization') || '';
  if (!authorization.startsWith('Basic ') || authorization.length > 1024) return false;
  const decoded = Buffer.from(authorization.slice(6), 'base64').toString('utf8');
  const separator = decoded.indexOf(':');
  if (separator < 0) return false;
  // Verify the password even for an unknown username to avoid a username timing signal.
  const valid = await verifyDashboardPassword(decoded.slice(separator + 1), config.hash);
  return equal(decoded.slice(0, separator), config.user) && valid;
}

const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

function dashboardHtml(rows, days, since, today) {
  const views = rows.reduce((sum, row) => sum + (row.event === 'page_view' ? Number(row.total) : 0), 0);
  const accepted = rows.reduce((sum, row) => sum + (row.event === 'form_accepted' ? Number(row.total) : 0), 0);
  const body = rows.map(row => `<tr><td>${escape(row.page)}</td><td>${escape(eventNames[row.event] || row.event)}</td><td>${escape(row.target || '—')}</td><td>${Number(row.total)}</td></tr>`).join('')
    || '<tr><td colspan="4">Ainda não há eventos no período selecionado.</td></tr>';
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Métricas privadas — Pense Diferente</title><link rel="stylesheet" href="/styles.css"><link rel="icon" href="/assets/marca.svg"></head><body><header class="site-header"><div class="shell header-inner"><a class="brand" href="/"><img src="/assets/marca.svg" width="36" height="36" alt="">Pense Diferente.</a><span class="button-header">Painel privado</span></div></header><main class="page-main"><div class="shell"><div class="page-heading"><p class="eyebrow">MÉTRICAS / CONTAGENS AGREGADAS</p><h1>Comportamento no site.</h1><p class="page-lead">Últimos ${days} dias, de ${since} até ${today}, em UTC.</p></div><nav class="related-links" aria-label="Período"><a class="text-link" href="?dias=7">7 dias</a><a class="text-link" href="?dias=28">28 dias</a><a class="text-link" href="?dias=90">90 dias</a></nav><section class="content-section"><h2>${views} visualizações · ${accepted} solicitações aceitas</h2><p>São contagens de eventos, não pessoas únicas ou sessões. Recarregamentos contam novamente. Bloqueadores, JavaScript desativado e preferências de privacidade reduzem a amostra. As rolagens são registradas ao atingir o marco no conteúdo; páginas curtas podem mostrar todos os marcos de imediato.</p><p>Uma solicitação é contada somente após nova aceitação pelo SMTP, se a medição estiver habilitada no navegador. Não comprova leitura ou chegada à caixa de entrada. Não há atribuição à busca orgânica, identificação de visitantes ou gravação de sessões.</p></section><section class="content-section"><h2>Eventos por página e destino</h2><div class="metrics-table-wrap"><table class="metrics-table"><thead><tr><th>Página</th><th>Evento</th><th>Destino</th><th>Total</th></tr></thead><tbody>${body}</tbody></table></div></section><p><a class="text-link" href="/privacidade.html">Política de privacidade →</a></p></div></main></body></html>`;
}

export function createMetricsHandlers(dependencies = {}) {
  const env = dependencies.env || process.env;
  const runTransaction = dependencies.transaction || transaction;
  const identify = dependencies.requestIdentity || requestIdentity;
  const now = dependencies.now || Date.now;
  const pages = new Set(dependencies.pages || pageRecords.map(record => record.url));
  const response = (status, headers = {}) => status === 204
    ? new Response(null, { status, headers: { ...privateHeaders, ...headers } })
    : jsonResponse(status, { ok: status < 300 }, { ...privateHeaders, ...headers });

  async function ingest(request) {
    if (request.method !== 'POST') return response(405, { Allow: 'POST' });
    if (privacyDenied(request)) return response(204);
    try {
      const config = configuration(env);
      const identity = identify(request, env);
      if (request.headers.get('origin') !== identity.origin
        || (request.headers.has('sec-fetch-site') && request.headers.get('sec-fetch-site') !== 'same-origin')) return response(403);
      const data = await readJson(request, 2048);
      if (!validPayload(data, pages)) return response(422);
      const timestamp = now(), day = date(timestamp);
      const status = await runTransaction(async client => {
        // The same lock serializes the global cap and increments across serverless instances.
        await client.query('SELECT pg_advisory_xact_lock($1)', [lockKey]);
        await prune(client, timestamp);
        if (!await throttle(client, config, 'ingest', identity.ip, timestamp, 60)) return 429;
        const result = await client.query('SELECT COALESCE(SUM(total), 0) AS total FROM pd_metrics_totals WHERE day = $1::date', [day]);
        if (Number(result.rows[0].total) + data.events.length > 100000) return 429;
        for (const event of data.events) await increment(client, day, data.page, event.name, event.target);
        return 202;
      });
      return response(status, status === 429 ? { 'Retry-After': '900' } : {});
    } catch (error) {
      return response(error instanceof HttpError ? error.status : 503, error.headers || {});
    }
  }

  async function dashboard(request) {
    const plain = (status, text, headers = {}) => new Response(text, { status, headers: { ...privateHeaders, 'Content-Type': 'text/plain; charset=utf-8', ...headers } });
    if (request.method !== 'GET') return plain(405, 'Método não permitido.', { Allow: 'GET' });
    try {
      const config = configuration(env), identity = identify(request, env), timestamp = now();
      // Once blocked, avoid repeating the expensive password derivation for an attacker.
      const attempts = await runTransaction(async client => {
        await prune(client, timestamp);
        return client.query('SELECT total FROM pd_metrics_throttles WHERE key = $1', [throttleKey(config, 'dashboard', identity.ip, timestamp)]);
      });
      if (Number(attempts.rows[0]?.total || 0) >= 20) return plain(429, 'Aguarde antes de tentar novamente.', { 'Retry-After': '900' });
      if (!await authenticated(request, config)) {
        const allowed = await runTransaction(async client => {
          await prune(client, timestamp);
          return throttle(client, config, 'dashboard', identity.ip, timestamp, 20);
        });
        return allowed ? plain(401, 'Autenticação necessária.', { 'WWW-Authenticate': 'Basic realm="Pense Diferente - Metricas", charset="UTF-8"' })
          : plain(429, 'Aguarde antes de tentar novamente.', { 'Retry-After': '900' });
      }
      const requested = new URL(request.url).searchParams.get('dias');
      const days = ['7', '28', '90'].includes(requested) ? Number(requested) : 28;
      const since = date(timestamp - (days - 1) * 86400000);
      const rows = await runTransaction(async client => {
        await prune(client, timestamp);
        const result = await client.query(`SELECT page, event, target, SUM(total) AS total FROM pd_metrics_totals
          WHERE day >= $1::date GROUP BY page, event, target ORDER BY total DESC, page, event`, [since]);
        return result.rows;
      });
      return new Response(dashboardHtml(rows, days, since, date(timestamp)), { status: 200, headers: {
        ...privateHeaders, 'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': "default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      } });
    } catch (error) {
      return plain(error instanceof HttpError ? error.status : 503, 'Painel indisponível.');
    }
  }

  async function accepted(request) {
    if (request.headers.get('x-pd-metrics') !== '1' || privacyDenied(request)) return;
    try {
      configuration(env);
      const timestamp = now();
      await runTransaction(async client => {
        await prune(client, timestamp);
        await increment(client, date(timestamp), '/', 'form_accepted');
      });
    } catch {
      // Aggregate counters must never change contact success or cause retries.
      (dependencies.log || console.warn)('pd_metrics aggregate_unavailable');
    }
  }

  return { ingest, dashboard, accepted };
}

export const ingestMetrics = request => createMetricsHandlers().ingest(request);
export const metricsDashboard = request => createMetricsHandlers().dashboard(request);
export const acceptedContact = request => createMetricsHandlers().accepted(request);
