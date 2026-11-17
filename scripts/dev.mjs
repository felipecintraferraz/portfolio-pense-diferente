import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { getContentSourceConfig } from '../lib/content-source.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const children = new Set();
const watchers = [];
let stopping = false;
let nextProcess;
let restarting = false;
let refreshTimer;
let contentSourceWatcher;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  clearTimeout(refreshTimer);
  for (const watcher of watchers) watcher.close();
  contentSourceWatcher?.close();
  for (const child of children) child.kill('SIGTERM');
  process.exitCode = code;
}
function launch(command, args, env = process.env, isNext = false) {
  const child = spawn(command, args, { cwd: root, stdio: 'inherit', env });
  children.add(child);
  child.on('error', error => { console.error(error.message); stop(1); });
  child.on('exit', code => {
    children.delete(child);
    if (stopping) return;
    if (isNext && restarting) {
      restarting = false;
      startNext();
    } else stop(code || 0);
  });
  return child;
}
// PHP remains outside public/: Next never exposes its source as a static asset.
if (!process.env.PD_PHP_ORIGIN) {
  launch('php', ['-S', '127.0.0.1:8082', '-t', 'server'], {
    ...process.env,
    PD_PRIVATE_DIR: process.env.PD_PRIVATE_DIR || path.join(root, '.private'),
  });
}
function startNext() {
  nextProcess = launch(process.execPath, ['node_modules/next/dist/bin/next', 'dev', ...process.argv.slice(2)], {
    ...process.env, NEXT_TELEMETRY_DISABLED: '1',
  }, true);
}
// Editorial data also feeds classic scripts. Refresh both representations and
// restart Next so open dev tabs reload with the same catalog/privacy settings.
function refreshEditorialData() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    if (stopping) return;
    const result = spawnSync(process.execPath, ['scripts/prepare-public.mjs'], { cwd: root, stdio: 'inherit' });
    if (result.error || result.status !== 0) {
      console.error('Não foi possível atualizar os dados públicos. Corrija o conteúdo e salve novamente.');
      return;
    }
    watchExternalContent();
    restarting = true;
    nextProcess.kill('SIGTERM');
  }, 150);
}
watchers.push(fs.watch(path.join(root, 'site'), (_event, filename) => {
  if (String(filename).endsWith('.mjs')) refreshEditorialData();
}));
function watchExternalContent() {
  contentSourceWatcher?.close();
  contentSourceWatcher = undefined;
  const config = getContentSourceConfig(root);
  if (config.kind === 'file') {
    contentSourceWatcher = fs.watch(path.dirname(config.location), (_event, filename) => {
      if (String(filename) === path.basename(config.location)) refreshEditorialData();
    });
  }
}
watchers.push(fs.watch(root, (_event, filename) => {
  if (String(filename) === '.env') refreshEditorialData();
}));
watchExternalContent();
startNext();
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
