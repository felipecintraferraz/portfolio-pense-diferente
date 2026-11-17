// Only explicitly public configuration and editorial data enter the export.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareContentSnapshot } from '../lib/content-source.mjs';
import { privacyConfig } from './privacy-config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await prepareContentSnapshot({ root });
const { origin, pageRecords, projects, ui, media, contact } = await import('../lib/content.mjs');
const write = (name, content) => {
  const filename = path.join(root, name);
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  fs.writeFileSync(filename, content);
};
const xml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

write('public/privacy-config.js', '"use strict";\nwindow.pdPrivacyConfig = Object.freeze(' + JSON.stringify(privacyConfig(root)) + ');\n');
write('public/interface-content.js', '// Generated from the selected content source.\n"use strict";\nwindow.pdInterfaceContent = ' + JSON.stringify(ui).replaceAll('<', '\\u003c') + ';\nwindow.pdMediaContent = ' + JSON.stringify(media).replaceAll('<', '\\u003c') + ';\nwindow.pdContactContent = ' + JSON.stringify(contact).replaceAll('<', '\\u003c') + ';\n');
const publicProjects = projects;
write('public/projetos.js', `// Generated from the selected content source. Edit site/ or the external JSON, then rebuild.\n"use strict";\nfunction isProjectVisible(project) { return Boolean(project) && project.visible !== false; }\nfunction getVisibleProjects() { return projectData.filter(isProjectVisible); }\nconst projectData = ${JSON.stringify(publicProjects, null, 2)};\n`);
const paths = JSON.stringify(pageRecords.map(record => record.url));
write('server/api/metrics-pages.php', `<?php\ndeclare(strict_types=1);\nif (!defined('PD_METRICS_ENTRY') && !defined('PD_CONTACT_ENTRY')) { http_response_code(404); exit; }\nreturn json_decode('${paths.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}', true);\n`);
write('public/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /metricas/\nDisallow: /revisao/\nSitemap: ${origin}/sitemap.xml\n`);
write('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pageRecords.map(record => `  <url><loc>${xml(origin + record.url)}</loc><lastmod>${xml(record.lastmod)}</lastmod></url>`).join('\n')}\n</urlset>\n`);

console.log(`Fontes públicas preparadas para ${pageRecords.length} páginas indexáveis.`);
