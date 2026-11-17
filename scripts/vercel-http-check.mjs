// Read-only HTTP smoke checks. Never submits a valid contact or sends email.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const index = process.argv.indexOf('--base-url');
const base = new URL(index < 0 ? (process.env.PD_BASE_URL || 'http://127.0.0.1:8081') : process.argv[index + 1]);
if (!['http:', 'https:'].includes(base.protocol)) throw new Error('Use uma URL HTTP(S).');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'site/generated.json'), 'utf8'));
const archive = JSON.parse(fs.readFileSync(path.join(root, 'public/versoes/manifest.json'), 'utf8'));
const checks = [];
const pageNonces = new Set();
async function check(url, validate, options = {}) {
  try {
    const response = await fetch(new URL(url, base), { redirect: 'manual', signal: AbortSignal.timeout(30_000), ...options });
    const body = await response.text();
    const errors = validate(response, body);
    checks.push({ path: url, method: options.method || 'GET', status: response.status, passed: !errors.length, errors });
  } catch (error) {
    checks.push({ path: url, method: options.method || 'GET', passed: false, errors: [error.name === 'TimeoutError' ? 'Tempo de resposta excedido.' : 'Não foi possível acessar o servidor.'] });
  }
}
function status(expected) {
  return response => response.status === expected ? [] : [`HTTP ${response.status}; esperado ${expected}.`];
}
function redirectTo(destination) {
  return response => {
    const errors = status(308)(response);
    const location = response.headers.get('location');
    if (!location || new URL(location, base).pathname + new URL(location, base).search !== destination) {
      errors.push('Redirecionamento não leva à URL canônica esperada.');
    }
    return errors;
  };
}
function privateResponse(response) {
  const errors = [];
  if (!/no-store/.test(response.headers.get('cache-control') || '')) errors.push('Resposta privada sem no-store.');
  if (!/noindex/.test(response.headers.get('x-robots-tag') || '')) errors.push('Resposta privada sem noindex.');
  return errors;
}
for (const record of manifest.pages) {
  await check(record.url, (response, body) => {
    const errors = status(200)(response);
    if (!body.includes('<html') || !body.includes('<main')) errors.push('HTML principal ausente.');
    const csp = response.headers.get('content-security-policy') || '';
    const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
    if (!nonce || nonce.length < 20) errors.push('CSP sem nonce seguro.');
    else if (pageNonces.has(nonce)) errors.push('Nonce foi reutilizado entre respostas.');
    else pageNonces.add(nonce);
    if (response.headers.get('x-content-type-options') !== 'nosniff') errors.push('nosniff ausente.');
    return errors;
  });
}
await check('/', response => {
  const errors = status(200)(response);
  const nonce = /'nonce-([^']+)'/.exec(response.headers.get('content-security-policy') || '')?.[1];
  if (!nonce || pageNonces.has(nonce)) errors.push('Nova resposta da home precisa de novo nonce.');
  return errors;
});
for (const page of manifest.pages.filter(page => page.url !== '/' && page.url.endsWith('/'))) {
  await check(page.url.slice(0, -1), redirectTo(page.url));
  await check(`${page.url}index.html`, redirectTo(page.url));
}
await check('/servicos?origem=verificacao', redirectTo('/servicos/?origem=verificacao'));
await check('/index.html', redirectTo('/'));
await check('/dist', redirectTo('/'));
for (const snapshot of archive.snapshots) {
  await check(snapshot.path, (response, body) => {
    const errors = status(200)(response);
    const csp = response.headers.get('content-security-policy') || '';
    if (!csp.includes("script-src 'none'") || !csp.includes("form-action 'none'")) errors.push('Versão arquivada sem CSP inerte.');
    if (!/noindex/.test(response.headers.get('x-robots-tag') || '')) errors.push('Versão arquivada sem noindex.');
    if (/<script\b/i.test(body)) errors.push('Versão arquivada contém script.');
    return errors;
  });
}
for (const url of ['/pagina-inexistente-vercel/', '/projetos/rota/', '/.env', '/.git/HEAD', '/server/api/contact-app.php', '/lib/server/contact.mjs', '/site/contact.mjs', '/package.json']) {
  await check(url, status(404));
}
for (const url of ['/styles.css', '/contact.js', '/interface-content.js', '/projetos.js', '/robots.txt', '/sitemap.xml']) await check(url, status(200));
await check('/api/contato.php', response => [200,503].includes(response.status) ? [] : ['Alias de contato não responde pelo backend Node.']);
await check('/api/metricas.php', status(405));
await check('/api/metricas-painel.php', response => [401,503].includes(response.status) ? [] : ['Alias de painel deve continuar privado.']);
await check('/api/contato', response => {
  const errors = privateResponse(response);
  if (![200,503].includes(response.status)) errors.push('Preparação deve retornar 200 ou 503 sem configuração.');
  return errors;
});
await check('/api/contato', response => [...status(405)(response), ...privateResponse(response)], { method: 'PUT' });
await check('/api/contato', status(403), { headers: { Origin: 'https://origem-nao-autorizada.invalid' } });
await check('/api/metricas', response => [...status(405)(response), ...privateResponse(response)]);
await check('/api/metricas', status(204), { method: 'POST', headers: { DNT: '1' } });
await check('/metricas/', response => {
  const errors = privateResponse(response);
  if (![401,503].includes(response.status)) errors.push('Painel privado deve exigir autenticação ou sinalizar configuração ausente.');
  return errors;
});
const result = { baseUrl: base.origin, checks: checks.length, passed: checks.every(check => check.passed), failures: checks.filter(check => !check.passed) };
const output = path.join(root, 'revisao/seo/vercel-http.json');
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
if (!result.passed) process.exitCode = 1;
