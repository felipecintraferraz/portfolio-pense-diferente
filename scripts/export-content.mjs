// Export a JSON starting point for an external source; no runtime code is included.
import fs from 'node:fs';
import path from 'node:path';
import localContent from '../site/index.mjs';

const body = JSON.stringify(localContent, null, 2) + '\n';
const target = process.argv[2];
if (target) {
  fs.writeFileSync(path.resolve(target), body);
  console.log(`Conteúdo exportado para ${target}.`);
} else process.stdout.write(body);
