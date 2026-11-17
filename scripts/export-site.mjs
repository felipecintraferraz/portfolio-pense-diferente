// Package Next's static export without treating generated files as sources.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { origin, pageRecords, projects } from '../lib/content.mjs';
import { privacyConfig } from './privacy-config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'out');
const dist = path.join(root, 'dist');
const manifestPath = path.join(root, 'site/generated.json');
const filename = url => url.endsWith('/') ? `${url.slice(1)}index.html` : url.slice(1);
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const privacy = privacyConfig(root);

// Archived homepages are presentation assets, never canonical portfolio pages.
// Only explicitly registered directories are routed; the public manifest holds
// provenance without adding snapshots to the sitemap or navigation metrics.
const archiveManifestPath = path.join(root, 'public/versoes/manifest.json');
const archiveManifest = fs.existsSync(archiveManifestPath)
  ? JSON.parse(fs.readFileSync(archiveManifestPath, 'utf8')) : { schemaVersion: 1, snapshots: [] };
if (archiveManifest.schemaVersion !== 1 || !Array.isArray(archiveManifest.snapshots)) {
  throw new Error('Manifesto de versões inválido.');
}
const snapshotIds = new Set(), snapshotPaths = new Set();
const snapshotPages = archiveManifest.snapshots.map(snapshot => {
  if (!snapshot || typeof snapshot.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(snapshot.id)
    || typeof snapshot.projectId !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(snapshot.projectId)
    || !['antes', 'depois'].includes(snapshot.stage)
    || typeof snapshot.source !== 'string' || !snapshot.source.trim()
    || typeof snapshot.capturedAt !== 'string' || !Number.isFinite(Date.parse(snapshot.capturedAt))
    || typeof snapshot.path !== 'string' || !/^\/versoes\/(?:[a-z0-9][a-z0-9-]*\/)+$/.test(snapshot.path)
    || !snapshot.path.endsWith(`/${snapshot.stage}/`)
    || snapshotIds.has(snapshot.id) || snapshotPaths.has(snapshot.path)) {
    throw new Error(`Versão estática inválida ou duplicada: ${snapshot?.id || '(sem id)'}`);
  }
  const source = path.join(root, 'public', filename(snapshot.path));
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()
    || !fs.realpathSync(source).startsWith(fs.realpathSync(path.join(root, 'public/versoes')) + path.sep)) {
    throw new Error(`Página de versão ausente ou fora de public/versoes: ${snapshot.path}`);
  }
  snapshotIds.add(snapshot.id); snapshotPaths.add(snapshot.path);
  return { url: snapshot.path, archive: true };
});

if (!fs.existsSync(path.join(out, 'index.html'))) throw new Error('Export do Next ausente: execute o build antes de empacotar.');

// Next versions may append .html to a route that already ends in .html.
for (const record of [...pageRecords, { url: '/404.html' }]) {
  const target = path.join(out, filename(record.url));
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    const candidates = [target + '.html', path.join(target, 'index.html')];
    const source = candidates.find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    if (!source) throw new Error(`Página não exportada pelo Next: ${record.url}`);
    const content = fs.readFileSync(source);
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) fs.rmSync(target, { recursive: true });
    fs.writeFileSync(target, content);
    if (source === target + '.html') fs.unlinkSync(source);
  }
}

function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'))
    .flatMap(entry => entry.isDirectory() ? files(path.join(directory, entry.name)) : [path.join(directory, entry.name)]);
}

// PHP is copied from its server source after Next exports the public assets.
const apiDirectory = path.join(out, 'api');
fs.rmSync(apiDirectory, { recursive: true, force: true });
fs.mkdirSync(apiDirectory, { recursive: true });
for (const name of ['contato.php', 'contact-app.php', 'turnstile.php', 'metricas.php', 'metricas-painel.php', 'metrics-store.php', 'metrics-pages.php']) {
  fs.copyFileSync(path.join(root, 'server/api', name), path.join(apiDirectory, name));
}
const directoryPaths = pageRecords.filter(record => record.url !== '/' && record.url.endsWith('/'))
  .map(record => record.url.slice(1, -1)).concat('metricas', snapshotPages.map(record => record.url.slice(1, -1)));
const routePattern = directoryPaths.map(escapeRegex).join('|');
const relative = file => path.relative(out, file).split(path.sep).join('/');
// Only files in the completed public export can be served. _next is restricted
// to the generated asset namespace, never arbitrary files in the checkout.
const exportedFiles = files(out).map(relative);
for (const file of exportedFiles.filter(file => file.startsWith('versoes/'))) {
  const registered = snapshotPages.some(record => file.startsWith(record.url.slice(1)));
  if (file !== 'versoes/manifest.json' && (!registered || (file.endsWith('.html') && !snapshotPages.some(record => file === filename(record.url))))) {
    throw new Error(`Arquivo de versão fora do manifesto: ${file}`);
  }
}
const staticFiles = exportedFiles.filter(file => !file.endsWith('.html') && !file.startsWith('_next/') && path.basename(file) !== '.htaccess');
const allowedFiles = `(?:${[...new Set([...staticFiles, 'privacidade.html', '404.html'])].map(escapeRegex).join('|')}|_next/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-][A-Za-z0-9._-]*)`;

function policy(hashes = []) {
  const ga = Boolean(privacy.googleAnalyticsId), clarity = Boolean(privacy.clarityProjectId);
  const scripts = (ga ? ' https://www.googletagmanager.com' : '') + (clarity ? ' https://*.clarity.ms' : '');
  const connections = (ga ? ' https://*.google-analytics.com https://www.googletagmanager.com' : '') + (clarity ? ' https://*.clarity.ms' : '');
  const images = (ga ? ' https://*.google-analytics.com' : '') + (clarity ? ' https://*.clarity.ms' : '');
  return `default-src 'self'; script-src 'self' https://challenges.cloudflare.com${scripts}${hashes.length ? ' ' + hashes.join(' ') : ''}; style-src 'self' 'unsafe-inline'; img-src 'self' data:${images}; font-src 'self'; connect-src 'self'${connections}; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests`;
}

function scriptHashes(html) {
  return [...new Set([...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
    .filter(([, attributes]) => !/\bsrc\s*=/i.test(attributes))
    .map(([, , body]) => `'sha256-${createHash('sha256').update(body).digest('base64')}'`))];
}

function pagePolicy(name, html, archive = false) {
  const selectedPolicy = archive
    ? "default-src 'none'; script-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
    : policy(scriptHashes(html));
  return `<IfModule mod_headers.c>\n  <Files "${name}">\n    Header always set Content-Security-Policy "${selectedPolicy}"\n${archive ? '    Header always set X-Robots-Tag "noindex, nofollow"\n' : ''}  </Files>\n</IfModule>\n`;
}

const common = `Options -Indexes -MultiViews
DirectoryIndex index.html
DirectorySlash Off
<IfModule mod_alias.c>
  RedirectMatch 301 ^/dist$ ${origin}/
</IfModule>
RewriteEngine On
RewriteOptions AllowNoSlash
# Generated by scripts/export-site.mjs. Only browser requests are normalized.
RewriteCond %{THE_REQUEST} \\s/+dist(?:[?\\s]) [NC]
RewriteRule ^ ${origin}/ [R=301,L,NE]
RewriteCond %{ENV:REDIRECT_STATUS} !^404$
RewriteCond %{THE_REQUEST} \\s/+dist(?:[/\\s?]) [NC]
RewriteRule ^(?:dist/?)?(?:index\\.html)?$ ${origin}/ [R=301,L,NE]
RewriteCond %{ENV:REDIRECT_STATUS} !^404$
RewriteCond %{THE_REQUEST} \\s/+dist/ [NC]
RewriteRule ^(?:dist/)?(${routePattern})(?:/index\\.html|/)?$ ${origin}/$1/ [R=301,L,NE]
RewriteCond %{ENV:REDIRECT_STATUS} !^404$
RewriteCond %{THE_REQUEST} \\s/+dist/ [NC]
RewriteRule ^(?:dist/)?(${allowedFiles})$ ${origin}/$1 [R=301,L,NE]
RewriteCond %{ENV:REDIRECT_STATUS} !^404$
RewriteCond %{THE_REQUEST} \\s/+(?:dist/)?index\\.html(?:[?\\s]) [NC]
RewriteRule ^(?:dist/)?index\\.html$ ${origin}/ [R=301,L,NE]
RewriteCond %{ENV:REDIRECT_STATUS} !^404$
RewriteCond %{THE_REQUEST} \\s/+(?:${routePattern})(?:/index\\.html|[?\\s]) [NC]
RewriteRule ^(${routePattern})(?:/index\\.html)?$ ${origin}/$1/ [R=301,L,NE]
RewriteCond %{HTTPS} !=on [OR]
RewriteCond %{HTTP_HOST} !^pensediferente\\.tec\\.br$ [NC]
RewriteRule ^ ${origin}%{REQUEST_URI} [R=301,L,NE]
RewriteRule ^\\.well-known/acme-challenge/[A-Za-z0-9_-]+$ - [END]
RewriteRule (^|/)\\. - [F,L]
RewriteRule ^(?:revisao|server|site|docs|tests|scripts|app|components|lib|public|node_modules|out)(?:/|$) - [F,L]
<FilesMatch "(?i)^(?:README\\.md|package(?:-lock)?\\.json|next\\.config\\..*|composer\\.(?:json|lock)|.*\\.(?:env|ini|log|sqlite|db|bak|zip)|.*config.*\\.php)$">
  Require all denied
</FilesMatch>
ErrorDocument 404 /404.html
`;

const security = `<IfModule mod_headers.c>
  <FilesMatch "\\.html$">
    Header set Cache-Control "public, max-age=0, no-transform"
  </FilesMatch>
  <FilesMatch "^(?:robots\\.txt|sitemap\\.xml)$">
    Header always set Cache-Control "no-store, max-age=0, no-transform"
  </FilesMatch>
  <Files "projetos.js">
    Header unset Cache-Control
    Header always set Cache-Control "no-store, max-age=0"
  </Files>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "DENY"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  Header always set Content-Security-Policy "${policy()}"
</IfModule>
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/webp "access plus 30 days"
  ExpiresByType image/png "access plus 30 days"
  ExpiresByType image/svg+xml "access plus 7 days"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType text/css "access plus 1 hour"
  ExpiresByType application/javascript "access plus 1 hour"
  ExpiresByType text/html "access plus 0 seconds"
</IfModule>
`;

const rootRouter = common + `RewriteRule ^$ dist/index.html [END]
RewriteRule ^metricas/$ dist/api/metricas-painel.php [END]
RewriteRule ^(${routePattern})/$ dist/$1/index.html [END]
RewriteRule ^(${allowedFiles})$ dist/$1 [END]
# Unknown paths keep a real 404 instead of rendering the home page.
RewriteRule ^ - [R=404,L]
` + security;
const exportRouter = common + `RewriteCond %{ENV:REDIRECT_STATUS} !^404$
RewriteCond %{THE_REQUEST} \\s/+dist(?:[/\\s?]) [NC]
RewriteRule ^ - [R=404,L]
RewriteRule ^(${allowedFiles})$ - [END]
RewriteRule ^metricas/$ api/metricas-painel.php [END]
RewriteRule ^(${routePattern})/$ $1/index.html [END]
RewriteRule ^$ index.html [END]
RewriteRule ^ - [R=404,L]
` + security;

// Each HTML gets only its own Next bootstrap/Flight/JSON-LD hashes. Parent
// policies are replaced in the page directory, keeping response headers small.
const policies = new Map();
for (const record of [...pageRecords, { url: '/404.html' }, ...snapshotPages]) {
  const page = filename(record.url);
  const html = fs.readFileSync(path.join(out, page), 'utf8');
  const directory = path.dirname(page);
  policies.set(directory, (policies.get(directory) || '') + pagePolicy(path.basename(page), html, record.archive));
}
for (const [directory, headers] of policies) {
  fs.writeFileSync(path.join(out, directory, '.htaccess'), (directory === '.' ? exportRouter : '') + headers);
}

// Replacing generated output also removes obsolete case pages after visibility
// changes; public/ remains the sole source for hand-authored CSS/assets.
fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(out, dist, { recursive: true });
const notFound = fs.readFileSync(path.join(dist, '404.html'), 'utf8');
fs.writeFileSync(path.join(root, '404.html'), notFound);
fs.writeFileSync(path.join(root, '.htaccess'), rootRouter + pagePolicy('404.html', notFound));

const generated = ['.htaccess', '404.html', ...files(dist).map(file => path.relative(root, file).split(path.sep).join('/'))];
fs.writeFileSync(manifestPath, JSON.stringify({ files: generated.sort(), pages: pageRecords }, null, 2) + '\n');
console.log(`${pageRecords.length} páginas indexáveis; ${projects.length} cases. Export Next empacotado em dist/ com PHP e CSP por página; datas editoriais preservadas.`);
