import privacy from '../site/.cache/runtime-privacy.mjs';

export const archivePolicy = "default-src 'none'; script-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
export const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
export function pagePolicy(nonce, development = false) {
  const ga = Boolean(privacy.googleAnalyticsId), clarity = Boolean(privacy.clarityProjectId);
  const scripts = (ga ? ' https://www.googletagmanager.com' : '') + (clarity ? ' https://*.clarity.ms' : '');
  const connections = (ga ? ' https://*.google-analytics.com https://www.googletagmanager.com' : '') + (clarity ? ' https://*.clarity.ms' : '');
  const images = (ga ? ' https://*.google-analytics.com' : '') + (clarity ? ' https://*.clarity.ms' : '');
  return `default-src 'self'; script-src 'self' 'nonce-${nonce}' https://challenges.cloudflare.com${scripts}${development ? " 'unsafe-eval'" : ''}; style-src 'self' 'unsafe-inline'; img-src 'self' data:${images}; font-src 'self'; connect-src 'self'${connections}${development ? ' ws: wss:' : ''}; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'${development ? '' : '; upgrade-insecure-requests'}`;
}
