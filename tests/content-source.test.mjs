import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import localContent from '../site/index.mjs';
import { getContentSourceConfig, getSiteContent, prepareContentSnapshot } from '../lib/content-source.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pd-content-source-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

function writeContent(root, value) {
  const file = path.join(root, 'external-content.json');
  fs.writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value));
  return { PD_CONTENT_FILE: file };
}

const snapshotFile = root => path.join(root, 'site/.cache/content.json');
const response = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => body,
});

test('the default source preserves the local content and is JSON serializable', async t => {
  const root = fixture(t);
  const before = JSON.stringify(localContent);
  const content = await prepareContentSnapshot({ root, environment: {} });
  assert.deepEqual(content, localContent);
  assert.deepEqual(JSON.parse(JSON.stringify(content)), content);
  assert.deepEqual(getSiteContent({ root, environment: {} }), content);
  assert.equal(JSON.stringify(localContent), before);
});

test('a partial JSON file overrides only supplied content and is read from the prepared snapshot', async t => {
  const root = fixture(t);
  const description = 'Texto mantido pela equipe em uma fonte externa.';
  const environment = writeContent(root, { home: { hero: { description } } });
  const before = JSON.stringify(localContent);
  const prepared = await prepareContentSnapshot({ root, environment });
  const content = getSiteContent({ root, environment });
  assert.equal(content.home.hero.description, description);
  assert.deepEqual(content, prepared);
  assert.deepEqual(content.home.hero.heading, localContent.home.hero.heading);
  assert.deepEqual(content.capabilities, localContent.capabilities);
  assert.deepEqual(content.projects, localContent.projects);
  assert.equal(JSON.stringify(localContent), before);
  assert.ok(fs.existsSync(snapshotFile(root)));
});

test('the URL is fetched once during preparation and every reader uses that same snapshot', async t => {
  const root = fixture(t);
  const environment = { PD_CONTENT_URL: 'https://content.example.test/portfolio.json' };
  let calls = 0;
  const fetcher = async url => {
    calls += 1;
    assert.equal(url, environment.PD_CONTENT_URL);
    return response(JSON.stringify({ navigation: { footer: { copyright: 'Rodapé vindo da fonte externa.' } } }));
  };
  await prepareContentSnapshot({ root, environment, fetcher });
  for (let reader = 0; reader < 3; reader += 1) {
    const content = getSiteContent({ root, environment });
    assert.equal(content.navigation.footer.copyright, 'Rodapé vindo da fonte externa.');
    assert.deepEqual(content.services, localContent.services);
  }
  assert.equal(calls, 1);
});

test('a changed file or URL requires preparing a new snapshot', async t => {
  const root = fixture(t);
  const environment = writeContent(root, { home: { hero: { description: 'Primeira versão.' } } });
  assert.throws(() => getSiteContent({ root, environment }), /Prepare o conteúdo externo/);
  await prepareContentSnapshot({ root, environment });
  writeContent(root, { home: { hero: { description: 'Segunda versão.' } } });
  assert.throws(() => getSiteContent({ root, environment }), /fonte de conteúdo mudou/);
  await prepareContentSnapshot({ root, environment });
  assert.equal(getSiteContent({ root, environment }).home.hero.description, 'Segunda versão.');

  const firstUrl = { PD_CONTENT_URL: 'https://content.example.test/first.json' };
  await prepareContentSnapshot({ root, environment: firstUrl, fetcher: async () => response('{}') });
  assert.throws(() => getSiteContent({ root, environment: { PD_CONTENT_URL: 'https://content.example.test/second.json' } }), /fonte de conteúdo mudou/);
});

test('source configuration rejects conflicts, unsupported protocols and embedded credentials', t => {
  const root = fixture(t);
  assert.throws(() => getContentSourceConfig(root, { PD_CONTENT_FILE: 'content.json', PD_CONTENT_URL: 'https://content.example.test/site.json' }), /apenas PD_CONTENT_FILE ou PD_CONTENT_URL/);
  for (const url of ['file:///tmp/content.json', 'ftp://content.example.test/site.json', 'https://user:password@content.example.test/site.json']) {
    assert.throws(() => getContentSourceConfig(root, { PD_CONTENT_URL: url }), /HTTP\(S\) sem credenciais/);
  }
});

test('HTTP errors and malformed JSON do not replace a valid external snapshot', async t => {
  const root = fixture(t);
  const environment = { PD_CONTENT_URL: 'https://content.example.test/site.json' };
  await prepareContentSnapshot({ root, environment, fetcher: async () => response('{}') });
  const before = fs.readFileSync(snapshotFile(root), 'utf8');
  const localBefore = JSON.stringify(localContent);
  await assert.rejects(prepareContentSnapshot({ root, environment, fetcher: async () => response('Unavailable', 503) }), /HTTP 503/);
  await assert.rejects(prepareContentSnapshot({ root, environment, fetcher: async () => response('{invalid JSON') }), SyntaxError);
  assert.equal(fs.readFileSync(snapshotFile(root), 'utf8'), before);
  assert.equal(JSON.stringify(localContent), localBefore);
  assert.deepEqual(getSiteContent({ root, environment }), localContent);
});

test('non-object JSON, invalid field types and duplicate project IDs are rejected', async t => {
  const root = fixture(t);
  const before = JSON.stringify(localContent);
  const cases = [
    { value: '[]', error: /objeto JSON/ },
    { value: { home: { hero: { description: 42 } } }, error: /Tipo inválido/ },
    { value: { capabilities: {} }, error: /deve ser uma lista/ },
    { value: { projects: [localContent.projects[0], localContent.projects[0]] }, error: /identificador duplicado/ },
  ];
  for (const { value, error } of cases) {
    const environment = writeContent(root, value);
    await assert.rejects(prepareContentSnapshot({ root, environment }), error);
    assert.equal(JSON.stringify(localContent), before);
    assert.equal(fs.existsSync(snapshotFile(root)), false);
  }
});

test('unsafe keys are rejected at every depth, including records inside arrays', async t => {
  const root = fixture(t);
  const before = JSON.stringify(localContent);
  const payloads = [
    '{"__proto__":{"polluted":true}}',
    '{"home":{"hero":{"constructor":{"prototype":{"polluted":true}}}}}',
    '{"capabilities":[{"title":"Exemplo","description":"Exemplo","icon":"site","items":[],"links":[],"__proto__":{"polluted":true}}]}',
  ];
  for (const payload of payloads) {
    const environment = writeContent(root, payload);
    await assert.rejects(prepareContentSnapshot({ root, environment }), /Campo desconhecido|Chave de conteúdo não permitida/);
    assert.equal(Object.prototype.polluted, undefined);
    assert.equal(JSON.stringify(localContent), before);
    assert.equal(fs.existsSync(snapshotFile(root)), false);
  }
});

test('external content can add a project with its own case notes and image dimensions', async t => {
  const root = fixture(t);
  const before = JSON.stringify(localContent);
  const id = 'novo-projeto';
  const image = 'novo-projeto.webp';
  const project = {
    ...structuredClone(localContent.projects[0]),
    id,
    casePath: `/projetos/${id}/`,
    title: 'Novo projeto',
    cover: { ...localContent.projects[0].cover, image: `assets/${image}` },
  };
  const notes = { ...structuredClone(localContent.caseNotes.linave), slug: id };
  const overrides = {
    projects: [...localContent.projects, project],
    caseNotes: { [id]: notes },
    media: { imageSizes: { [image]: [1200, 800] } },
  };
  const environment = writeContent(root, overrides);
  await prepareContentSnapshot({ root, environment });
  const content = getSiteContent({ root, environment });
  assert.equal(content.projects.length, localContent.projects.length + 1);
  assert.deepEqual(content.projects.at(-1), project);
  assert.deepEqual(content.caseNotes[id], notes);
  assert.deepEqual(content.media.imageSizes[image], [1200, 800]);
  assert.deepEqual(content.caseNotes.linave, localContent.caseNotes.linave);
  assert.equal(JSON.stringify(localContent), before);

  const snapshot = fs.readFileSync(snapshotFile(root), 'utf8');
  const invalidCases = [
    { ...overrides, caseNotes: { [id]: { ...notes, decisions: 'not a list' } } },
    { ...overrides, media: { imageSizes: { [image]: [-1, 0] } } },
  ];
  for (const invalid of invalidCases) {
    writeContent(root, invalid);
    await assert.rejects(prepareContentSnapshot({ root, environment }), /Conteúdo inválido: (caseNotes|media\.imageSizes)/);
    assert.equal(fs.readFileSync(snapshotFile(root), 'utf8'), snapshot);
    assert.equal(JSON.stringify(localContent), before);
  }
});

test('content links reject executable schemes and permit relative, fragment and HTTP(S) links', async t => {
  const root = fixture(t);
  const before = JSON.stringify(localContent);
  const overridesFor = href => ({
    home: { hero: { primaryAction: { href } } },
    projects: [{ ...structuredClone(localContent.projects[0]), url: href }],
    capabilities: [{ ...structuredClone(localContent.capabilities[0]), links: [['Conhecer', href]] }],
  });

  for (const href of ['#projetos', '/projetos/', '../projetos/', 'https://content.example.test/project/', 'http://content.example.test/project/']) {
    const environment = writeContent(root, overridesFor(href));
    await prepareContentSnapshot({ root, environment });
    const content = getSiteContent({ root, environment });
    assert.equal(content.home.hero.primaryAction.href, href);
    assert.equal(content.projects[0].url, href);
    assert.equal(content.capabilities[0].links[0][1], href);
  }

  const safeSnapshot = fs.readFileSync(snapshotFile(root), 'utf8');
  for (const href of ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>']) {
    const invalidCases = [
      { home: { hero: { primaryAction: { href } } } },
      { projects: [{ ...structuredClone(localContent.projects[0]), url: href }] },
      { capabilities: [{ ...structuredClone(localContent.capabilities[0]), links: [['Conhecer', href]] }] },
    ];
    for (const overrides of invalidCases) {
      const environment = writeContent(root, overrides);
      await assert.rejects(prepareContentSnapshot({ root, environment }), /Endereço de conteúdo inválido/);
      assert.equal(fs.readFileSync(snapshotFile(root), 'utf8'), safeSnapshot);
      assert.equal(JSON.stringify(localContent), before);
    }
  }
});

test('contact links permit mail and phone actions without allowing non-HTTP media', async t => {
  const root = fixture(t);
  for (const href of ['mailto:contato@example.test', 'tel:+553200000000']) {
    const environment = writeContent(root, { home: { hero: { primaryAction: { href } } } });
    const content = await prepareContentSnapshot({ root, environment });
    assert.equal(content.home.hero.primaryAction.href, href);
    const invalid = writeContent(root, { media: { shareImage: { src: href } } });
    await assert.rejects(prepareContentSnapshot({ root, environment: invalid }), /Endereço de conteúdo inválido/);
  }
});

test('contact copy may change labels while preserving backend interests and CTA references', async t => {
  const root = fixture(t);
  const options = structuredClone(localContent.contact.form.interest.options);
  options[0].label = 'Quero apresentar meu negócio';
  let environment = writeContent(root, { contact: { form: { interest: { options } } } });
  const content = await prepareContentSnapshot({ root, environment });
  assert.equal(content.contact.form.interest.options[0].label, options[0].label);
  assert.equal(content.contact.form.interest.options[0].value, localContent.contact.form.interest.options[0].value);
  const invalidOptions = structuredClone(options);
  invalidOptions[0].value = 'Assunto não aceito pelo servidor';
  environment = writeContent(root, { contact: { form: { interest: { options: invalidOptions } } } });
  await assert.rejects(prepareContentSnapshot({ root, environment }), /contact\.form\.interest\.options/);
  for (const [name, field] of [['projects', 'interest'], ['services', 'interest'], ['solutions', 'interest'], ['solutions', 'secondaryInterest']]) {
    const records = structuredClone(localContent[name]);
    records[0][field] = 'Assunto inválido';
    environment = writeContent(root, { [name]: records });
    await assert.rejects(prepareContentSnapshot({ root, environment }), /assunto não aceito pelo contato/);
  }
});
