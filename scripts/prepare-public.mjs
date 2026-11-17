// Only explicitly public configuration and editorial data enter the export.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { prepareContentSnapshot } from '../lib/content-source.mjs';
import { privacyConfig } from './privacy-config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const write = (name, content) => {
  const filename = path.join(root, name);
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  fs.writeFileSync(filename, content);
};
// Compile the validated editorial snapshot into the server bundle. A Vercel
// function never needs the source JSON, a remote fetch or a writable filesystem.
const content = await prepareContentSnapshot({ root });
write('site/.cache/runtime-content.mjs', `// Generated at build time.\nexport default ${JSON.stringify(content).replaceAll('<', '\\u003c')};\n`);
const publicPrivacy = privacyConfig(root);
write('site/.cache/runtime-privacy.mjs', `export default ${JSON.stringify(publicPrivacy)};\n`);
const { origin, pageRecords, projects, ui, media, contact } = await import('../lib/content.mjs');
const xml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

write('public/privacy-config.js', '"use strict";\nwindow.pdPrivacyConfig = Object.freeze(' + JSON.stringify(privacyConfig(root)) + ');\n');
write('public/interface-content.js', '// Generated from the selected content source.\n"use strict";\nwindow.pdInterfaceContent = ' + JSON.stringify(ui).replaceAll('<', '\\u003c') + ';\nwindow.pdMediaContent = ' + JSON.stringify(media).replaceAll('<', '\\u003c') + ';\nwindow.pdContactContent = ' + JSON.stringify(contact).replaceAll('<', '\\u003c') + ';\n');
const publicProjects = projects;
write('public/projetos.js', `// Generated from the selected content source. Edit site/ or the external JSON, then rebuild.\n"use strict";\nfunction isProjectVisible(project) { return Boolean(project) && project.visible !== false; }\nfunction getVisibleProjects() { return projectData.filter(isProjectVisible); }\nconst projectData = ${JSON.stringify(publicProjects, null, 2)};\n`);
write('site/generated.json', JSON.stringify({ pages: pageRecords }, null, 2) + '\n');
write('public/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /metricas/\nDisallow: /revisao/\nSitemap: ${origin}/sitemap.xml\n`);
write('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pageRecords.map(record => `  <url><loc>${xml(origin + record.url)}</loc><lastmod>${xml(record.lastmod)}</lastmod></url>`).join('\n')}\n</urlset>\n`);

const versions = Object.fromEntries(fs.readdirSync(path.join(root, 'public'))
  .filter(name => /\.(?:js|css)$/.test(name))
  .map(name => [name, createHash('sha256').update(fs.readFileSync(path.join(root, 'public', name))).digest('hex').slice(0, 12)]));
write('site/.cache/asset-versions.mjs', `export default ${JSON.stringify(versions)};\n`);

console.log(`Fontes públicas preparadas para ${pageRecords.length} páginas indexáveis.`);
