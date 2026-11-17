import { createHash } from 'node:crypto';
import { isIP } from 'node:net';

const keyPattern = /^[A-Za-z0-9_-]{10,256}$/;
const testKeys = /^(?:1x|2x|3x|0x)0{8,}/;
export function turnstileSettings(env = process.env, local = false) {
  const siteKey = env.TURNSTILE_SITE_KEY || '';
  const secretKey = env.TURNSTILE_SECRET_KEY || '';
  const enabled = !local || Boolean(siteKey || secretKey);
  if (enabled && (!keyPattern.test(siteKey) || !keyPattern.test(secretKey))) throw new Error('turnstile_configuration');
  // Cloudflare's public testing keys must not silently disable abuse protection
  // on production deployments. They remain available for isolated local QA.
  if (!local && (testKeys.test(siteKey) || testKeys.test(secretKey))) throw new Error('turnstile_test_keys_in_production');
  return { enabled, siteKey, secretKey, action: 'contact' };
}
export const validChallenge = value => typeof value === 'string' && value.length > 0 && value.length <= 2048 && !/[\x00-\x20\x7f]/.test(value);
export function verificationId(requestId, token) {
  const hash = createHash('sha256').update(`${requestId}:${token}`).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-8${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}
async function responseBody(response) {
  if (!response.body) throw new Error('empty_body');
  const reader = response.body.getReader();
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 16384) throw new Error('oversized_response');
      chunks.push(value);
    }
  } finally { await reader.cancel().catch(() => {}); }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function verifyTurnstile({ token, settings, hostname, ip, requestId }, transport = fetch) {
  if (!settings.enabled) return { ok: true, retryable: false };
  if (!validChallenge(token)) return { ok: false, retryable: false };
  const body = new URLSearchParams({ secret: settings.secretKey, response: token, idempotency_key: verificationId(requestId, token) });
  if (isIP(ip)) body.set('remoteip', ip);
  try {
    const response = await transport('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body, redirect: 'error', signal: AbortSignal.timeout(10000),
    });
    if (response.status !== 200) return { ok: false, retryable: true };
    const data = await responseBody(response);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, retryable: true };
    if (data.success !== true) return { ok: false, retryable: Array.isArray(data['error-codes']) && data['error-codes'].some(code => ['internal-error', 'missing-input-secret', 'invalid-input-secret'].includes(code)) };
    return { ok: data.hostname === hostname && data.action === settings.action, retryable: false };
  } catch { return { ok: false, retryable: true }; }
}
