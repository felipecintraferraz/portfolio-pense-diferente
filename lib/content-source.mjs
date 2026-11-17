// Server/build adapter. Components consume content, never its storage mechanism.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import localContent from '../site/index.mjs';
import { contactInterests } from './contact-contract.mjs';

const sourceVariables = ['PD_CONTENT_FILE', 'PD_CONTENT_URL'];
const forbiddenKeys = new Set(['__proto__', 'constructor', 'prototype']);
const editableDictionaries = new Set(['content.caseNotes', 'content.media.imageSizes']);
const snapshotPath = root => path.join(root, 'site/.cache/content.json');
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function getContentSourceConfig(root = process.cwd(), environment = process.env) {
  const values = {};
  const envFile = path.join(root, '.env');
  if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?(PD_CONTENT_FILE|PD_CONTENT_URL)\s*=\s*(.*?)\s*$/);
      if (!match) continue;
      let value = match[2];
      if (/^["']/.test(value)) {
        const end = value.indexOf(value[0], 1);
        if (end < 0 || !/^\s*(?:#.*)?$/.test(value.slice(end + 1))) throw new Error(`Valor inválido em ${match[1]}.`);
        value = value.slice(1, end);
      } else value = value.replace(/\s+#.*$/, '').trim();
      values[match[1]] = value;
    }
  }
  for (const name of sourceVariables) if (Object.hasOwn(environment, name)) values[name] = environment[name];
  if (values.PD_CONTENT_FILE && values.PD_CONTENT_URL) throw new Error('Defina apenas PD_CONTENT_FILE ou PD_CONTENT_URL.');
  if (values.PD_CONTENT_FILE) return { kind: 'file', location: path.resolve(root, values.PD_CONTENT_FILE) };
  if (values.PD_CONTENT_URL) {
    const url = new URL(values.PD_CONTENT_URL);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('PD_CONTENT_URL deve ser um endereço HTTP(S) sem credenciais.');
    return { kind: 'url', location: url.href };
  }
  return { kind: 'local' };
}

function rejectUnsafeKeys(value) {
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (forbiddenKeys.has(key)) throw new Error(`Chave de conteúdo não permitida: ${key}.`);
    rejectUnsafeKeys(child);
  }
}

function validateLink(value, location, allowContact = false) {
  const url = new URL(value, 'https://content.invalid/');
  const protocols = allowContact ? ['http:', 'https:', 'mailto:', 'tel:'] : ['http:', 'https:'];
  if (!protocols.includes(url.protocol) || url.username || url.password) throw new Error(`Endereço de conteúdo inválido: ${location}.`);
}

function validateContentLinks(value, location = 'content') {
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    const current = `${location}.${key}`;
    if (['href', 'url', 'src', 'image', 'logo'].includes(key) && typeof child === 'string') validateLink(child, current, key === 'href');
    else validateContentLinks(child, current);
  }
}

// Partial JSON sources override only the fields supplied. Arrays replace lists.
export function mergeContent(base, overrides, location = 'content') {
  if (overrides === undefined) return structuredClone(base);
  if (Array.isArray(base)) {
    if (!Array.isArray(overrides)) throw new Error(`${location} deve ser uma lista.`);
    rejectUnsafeKeys(overrides);
    return structuredClone(overrides);
  }
  if (isObject(base)) {
    if (!isObject(overrides)) throw new Error(`${location} deve ser um objeto.`);
    const result = structuredClone(base);
    for (const [key, value] of Object.entries(overrides)) {
      if (forbiddenKeys.has(key)) throw new Error(`Campo desconhecido: ${location}.${key}.`);
      if (!Object.hasOwn(base, key)) {
        if (!editableDictionaries.has(location)) throw new Error(`Campo desconhecido: ${location}.${key}.`);
        rejectUnsafeKeys(value);
        result[key] = structuredClone(value);
      } else result[key] = mergeContent(base[key], value, `${location}.${key}`);
    }
    return result;
  }
  if (typeof overrides !== typeof base || overrides === null) throw new Error(`Tipo inválido em ${location}.`);
  return overrides;
}

export function validateContent(content) {
  const expect = (condition, label) => { if (!condition) throw new Error(`Conteúdo inválido: ${label}.`); };
  const text = (value, label) => expect(typeof value === 'string' && value.trim().length > 0, label);
  for (const name of Object.keys(localContent)) expect(Object.hasOwn(content, name), name);
  for (const name of ['settings', 'media', 'home', 'navigation', 'privacy', 'ui', 'pages', 'caseNotes', 'contact']) expect(isObject(content[name]), name);
  for (const name of ['projects', 'services', 'articles', 'solutions', 'capabilities']) expect(Array.isArray(content[name]), name);
  text(content.settings.origin, 'settings.origin');
  expect(['http:', 'https:'].includes(new URL(content.settings.origin).protocol), 'settings.origin');
  expect(typeof content.contact.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.contact.email), 'contact.email');
  const options = content.contact.form?.interest?.options;
  expect(Array.isArray(options), 'contact.form.interest.options');
  expect(options.every(isObject) && options.length === contactInterests.length && new Set(options.map(option => option.value)).size === contactInterests.length, 'contact.form.interest.options: valores duplicados ou ausentes');
  for (const option of options) {
    expect(isObject(option) && contactInterests.includes(option.value), 'contact.form.interest.options.value');
    text(option.label, 'contact.form.interest.options.label');
  }
  for (const [filename, size] of Object.entries(content.media.imageSizes)) {
    expect(Array.isArray(size) && size.length === 2 && size.every(value => Number.isInteger(value) && value > 0), `media.imageSizes.${filename}`);
  }
  for (const [id, note] of Object.entries(content.caseNotes)) {
    expect(isObject(note), `caseNotes.${id}`);
    for (const field of ['slug', 'limit']) text(note[field], `caseNotes.${id}.${field}`);
    if (note.stage !== undefined) expect(typeof note.stage === 'string', `caseNotes.${id}.stage`);
    for (const field of ['decisions', 'services', 'tech']) expect(Array.isArray(note[field]) && note[field].every(item => typeof item === 'string'), `caseNotes.${id}.${field}`);
  }
  for (const name of ['primary', 'secondary']) {
    const lines = content.home.hero?.heading?.[name];
    expect(Array.isArray(lines) && lines.length > 0, `home.hero.heading.${name}`);
    for (const line of lines) text(line, `home.hero.heading.${name}`);
  }
  for (const capability of content.capabilities) {
    expect(isObject(capability), 'capabilities');
    for (const field of ['title', 'description', 'icon']) text(capability[field], `capabilities.${field}`);
    expect(Array.isArray(capability.items) && capability.items.every(item => typeof item === 'string'), 'capabilities.items');
    expect(Array.isArray(capability.links) && capability.links.every(link => Array.isArray(link) && link.length === 2 && link.every(item => typeof item === 'string')), 'capabilities.links');
    for (const [, href] of capability.links) validateLink(href, 'capabilities.links');
  }
  for (const [name, key] of [['projects', 'id'], ['services', 'slug'], ['articles', 'slug'], ['solutions', 'slug']]) {
    const ids = new Set();
    for (const record of content[name]) {
      expect(isObject(record), name);
      text(record[key], `${name}.${key}`);
      expect(!ids.has(record[key]), `${name}: identificador duplicado ${record[key]}`);
      ids.add(record[key]);
      for (const field of ['interest', 'secondaryInterest']) {
        if (record[field] !== undefined) expect(contactInterests.includes(record[field]), `${name}.${record[key]}.${field}: assunto não aceito pelo contato`);
      }
      if (name === 'projects') {
        for (const field of ['title', 'category', 'summary', 'objective', 'approach']) text(record[field], `${name}.${record.id}.${field}`);
        expect(isObject(record.cover), `projects.${record.id}.cover`);
        if (record.visible !== false && record.cover.image) expect(Array.isArray(content.media.imageSizes[record.cover.image.split('/').at(-1)]), `media.imageSizes: ${record.cover.image}`);
        if (record.visible !== false) {
          expect(isObject(content.caseNotes[record.id]), `caseNotes.${record.id}`);
          text(record.maturity || content.caseNotes[record.id].stage, `projects.${record.id}.maturity`);
        }
      } else {
        for (const field of ['title', 'description', 'lead']) text(record[field], `${name}.${record[key]}.${field}`);
        if (name === 'solutions') {
          expect(Array.isArray(record.options) && Array.isArray(record.examples) && Array.isArray(record.situations), `solutions.${record.slug}`);
        } else expect(Array.isArray(record.sections), `${name}.${record.slug}.sections`);
      }
    }
  }
  rejectUnsafeKeys(content);
  validateContentLinks(content);
  return content;
}

function sourceKey(config, sourceBody) {
  const digest = createHash('sha256').update(config.kind).update(config.location);
  if (config.kind === 'file') digest.update(sourceBody ?? fs.readFileSync(config.location));
  return digest.digest('hex');
}

export async function prepareContentSnapshot({ root = process.cwd(), environment = process.env, fetcher = fetch } = {}) {
  const config = getContentSourceConfig(root, environment);
  if (config.kind === 'local') return validateContent(localContent);
  let body, sourceBody;
  if (config.kind === 'file') {
    sourceBody = fs.readFileSync(config.location);
    body = sourceBody.toString('utf8');
  }
  else {
    const response = await fetcher(config.location, { headers: { Accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`A fonte de conteúdo respondeu HTTP ${response.status}.`);
    body = await response.text();
  }
  if (Buffer.byteLength(body) > 2 * 1024 * 1024) throw new Error('A fonte de conteúdo excede 2 MB.');
  const overrides = JSON.parse(body);
  if (!isObject(overrides)) throw new Error('A fonte de conteúdo deve conter um objeto JSON.');
  const content = validateContent(mergeContent(localContent, overrides));
  const target = snapshotPath(root);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temporary = `${target}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify({ schemaVersion: 1, sourceKey: sourceKey(config, sourceBody), content }));
  fs.renameSync(temporary, target);
  return content;
}

// All build workers use the same validated external snapshot, fetched once.
export function getSiteContent({ root = process.cwd(), environment = process.env } = {}) {
  const config = getContentSourceConfig(root, environment);
  if (config.kind === 'local') return validateContent(localContent);
  const target = snapshotPath(root);
  if (!fs.existsSync(target)) throw new Error('Prepare o conteúdo externo com npm run build ou npm run dev.');
  const snapshot = JSON.parse(fs.readFileSync(target, 'utf8'));
  if (snapshot.schemaVersion !== 1 || snapshot.sourceKey !== sourceKey(config)) throw new Error('A fonte de conteúdo mudou. Execute novamente npm run build ou npm run dev.');
  return validateContent(snapshot.content);
}
