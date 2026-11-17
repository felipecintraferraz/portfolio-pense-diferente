import fs from 'node:fs';
import { archivePolicy, securityHeaders } from './lib/security-policy.mjs';
import { pageRecords } from './lib/content.mjs';

const snapshots = JSON.parse(fs.readFileSync(new URL('./public/versoes/manifest.json', import.meta.url), 'utf8')).snapshots;

/** @type {import('next').NextConfig} */
export default {
  agentRules: false,
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  serverExternalPackages: ['pg', 'nodemailer'],
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store, private' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/metricas/:path*', headers: [{ key: 'Cache-Control', value: 'no-store, private' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/versoes/:path*', headers: [{ key: 'Content-Security-Policy', value: archivePolicy }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      ...['/robots.txt', '/sitemap.xml', '/projetos.js', '/interface-content.js', '/privacy-config.js'].map(source => ({ source, headers: [{ key: 'Cache-Control', value: 'no-store, max-age=0' }] })),
    ];
  },
  async rewrites() {
    return { beforeFiles: [
      ...snapshots.map(snapshot => ({ source: snapshot.path, destination: `${snapshot.path}index.html` })),
      { source: '/api/contato.php', destination: '/api/contato' },
      { source: '/api/metricas.php', destination: '/api/metricas' },
      { source: '/api/metricas-painel.php', destination: '/metricas/' },
      { source: '/404.html', destination: '/__pd_missing_page__' },
    ] };
  },
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/dist', destination: '/', permanent: true },
      { source: '/dist/:path*', destination: '/:path*', permanent: true },
      ...pageRecords.filter(page => page.url !== '/' && page.url.endsWith('/')).map(page =>
        ({ source: `${page.url}index.html`, destination: page.url, permanent: true })),
    ];
  },
};
