import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

export function assetUrl(name) {
  const contents = fs.readFileSync(path.join(process.cwd(), 'public', name));
  return `/${name}?v=${createHash('sha256').update(contents).digest('hex').slice(0, 12)}`;
}
