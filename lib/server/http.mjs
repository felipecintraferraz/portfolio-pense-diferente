import { createHmac, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';

export class HttpError extends Error {
  constructor(status, message, headers = {}) { super(message); this.status = status; this.headers = headers; }
}
export function jsonResponse(status, body, headers = {}) {
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers: {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store, private',
    'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'same-origin', ...headers,
  } });
}
export function hmac(value, secret) { return createHmac('sha256', secret).update(String(value)).digest('hex'); }
export function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const left = Buffer.from(a), right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
export async function readJson(request, maximum) {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new HttpError(415, 'Formato de solicitação inválido.');
  }
  const declared = request.headers.get('content-length');
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > maximum)) {
    throw new HttpError(413, 'A solicitação excede o tamanho permitido.');
  }
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'Não foi possível ler a solicitação.');
  const chunks = []; let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maximum) { await reader.cancel(); throw new HttpError(413, 'A solicitação excede o tamanho permitido.'); }
      chunks.push(Buffer.from(value));
    }
  } finally { reader.releaseLock(); }
  try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks))); }
  catch { throw new HttpError(400, 'Não foi possível ler a solicitação.'); }
}
const loopback = hostname => ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
function configuredOrigin(value) {
  const url = new URL(value);
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/' ||
    (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback(url.hostname)))) {
    throw new Error('site_origin_invalid');
  }
  return url.origin;
}
export function requestIdentity(request, env = process.env) {
  const url = new URL(request.url);
  const local = env.VERCEL !== '1' && loopback(url.hostname);
  const allowed = new Set();
  if (env.PD_SITE_ORIGIN) allowed.add(configuredOrigin(env.PD_SITE_ORIGIN));
  for (const item of (env.PD_ALLOWED_ORIGINS || '').split(',').map(item => item.trim()).filter(Boolean)) {
    allowed.add(configuredOrigin(item));
  }
  // VERCEL_URL is injected by Vercel, never taken from a visitor's Host header.
  if (env.VERCEL === '1' && env.VERCEL_URL) allowed.add(configuredOrigin(`https://${env.VERCEL_URL}`));
  let localOrigin = url.origin;
  if (local && request.headers.get('host')) {
    // Next's local server may construct Request.url with `localhost` even when
    // the browser opened 127.0.0.1. Only accept a loopback Host on that same port.
    let hostUrl;
    try { hostUrl = new URL(`${url.protocol}//${request.headers.get('host')}`); }
    catch { throw new HttpError(403, 'Origem da solicitação não autorizada.'); }
    if (!loopback(hostUrl.hostname) || hostUrl.port !== url.port || hostUrl.username || hostUrl.password || hostUrl.pathname !== '/') {
      throw new HttpError(403, 'Origem da solicitação não autorizada.');
    }
    localOrigin = hostUrl.origin;
  }
  if (local) allowed.add(localOrigin);
  if (!allowed.size) throw new HttpError(503, 'O serviço ainda não foi configurado.');
  let origin = local ? localOrigin : url.origin;
  if (env.VERCEL === '1') {
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
    if (host && !/[\s,/@\\]/.test(host)) origin = `https://${host}`;
    if ((request.headers.get('x-forwarded-proto') || 'https') !== 'https') {
      throw new HttpError(400, 'Use uma conexão HTTPS.');
    }
  } else if (!local && url.protocol !== 'https:') throw new HttpError(400, 'Use uma conexão HTTPS.');
  if (!allowed.has(origin)) throw new HttpError(403, 'Origem da solicitação não autorizada.');
  const submittedOrigin = request.headers.get('origin');
  if (submittedOrigin && submittedOrigin !== origin) throw new HttpError(403, 'Origem da solicitação não autorizada.');
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && !['same-origin', 'none'].includes(fetchSite)) throw new HttpError(403, 'Origem da solicitação não autorizada.');
  // Vercel overwrites this header at its edge. Ignore all forwarded IP headers
  // outside Vercel, where they are under the caller's control.
  const forwarded = env.VERCEL === '1' ? request.headers.get('x-vercel-forwarded-for') : '';
  const ip = forwarded && isIP(forwarded.trim()) ? forwarded.trim() : local ? '127.0.0.1' : 'unknown';
  return { origin, hostname: new URL(origin).hostname, ip, local };
}
