// Build the React application, then package its static export for Apache + PHP.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const environment = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' };

function run(script, args = []) {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: root, env: environment, stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.signal) throw new Error(`Build interrompido por ${result.signal}.`);
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run(path.join(root, 'scripts/prepare-public.mjs'));
run(fileURLToPath(import.meta.resolve('next/dist/bin/next')), ['build']);
run(path.join(root, 'scripts/export-site.mjs'));
