// Only explicitly public configuration and editorial data enter the export.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import projectData, { siteConfig } from '../site/projects.mjs';
import { origin, pageRecords } from '../lib/content.mjs';
import { privacyConfig } from './privacy-config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const write = (name, content) => {
  const filename = path.join(root, name);
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  fs.writeFileSync(filename, content);
};
const xml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

write('public/privacy-config.js', '"use strict";\nwindow.pdPrivacyConfig = Object.freeze(' + JSON.stringify(privacyConfig(root)) + ');\n');
write('public/projetos.js', `// Generated from site/projects.mjs. Edit the module, then rebuild.\n"use strict";\nfunction isProjectVisible(project) { return Boolean(project) && project.visible !== false; }\nfunction getVisibleProjects() { return projectData.filter(isProjectVisible); }\nconst siteConfig = ${JSON.stringify(siteConfig)};\nconst projectData = ${JSON.stringify(projectData, null, 2)};\n`);
const paths = JSON.stringify(pageRecords.map(record => record.url));
write('server/api/metrics-pages.php', `<?php\ndeclare(strict_types=1);\nif (!defined('PD_METRICS_ENTRY') && !defined('PD_CONTACT_ENTRY')) { http_response_code(404); exit; }\nreturn json_decode('${paths.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}', true);\n`);
write('public/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /metricas/\nDisallow: /revisao/\nSitemap: ${origin}/sitemap.xml\n`);
write('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pageRecords.map(record => `  <url><loc>${xml(origin + record.url)}</loc><lastmod>${xml(record.lastmod)}</lastmod></url>`).join('\n')}\n</urlset>\n`);

console.log(`Fontes públicas preparadas para ${pageRecords.length} páginas indexáveis.`);
