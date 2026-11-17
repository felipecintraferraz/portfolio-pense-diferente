import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import vm from 'node:vm';
import {privacyConfig} from '../scripts/privacy-config.mjs';

test('dotenv publishes only validated IDs; no evaluation or secret export', () => {
  const dir = fs.mkdtempSync(os.tmpdir() + '/pd-env-test-');
  try {
    fs.writeFileSync(dir + '/.env', 'SMTP_PASSWORD=never-public\nPD_GOOGLE_ANALYTICS_ID="G-TEST123456" # public\nexport PD_CLARITY_PROJECT_ID=abc123def4\nPD_GOOGLE_ANALYTICS_RETENTION_MONTHS=14\n');
    const config = privacyConfig(dir, {});
    assert.equal(config.googleAnalyticsId, 'G-TEST123456');
    assert.equal(config.clarityProjectId, 'abc123def4');
    assert.equal(config.googleRetentionMonths, 14);
    assert.ok(!JSON.stringify(config).includes('never-public'));
    assert.equal(privacyConfig(dir, {PD_GOOGLE_ANALYTICS_ID: ''}).googleAnalyticsId, '');
    for (const value of ['G-$(id)', '<script>', 'G-123\nnew']) assert.throws(() => privacyConfig(dir, {PD_GOOGLE_ANALYTICS_ID: value}));
    assert.throws(() => privacyConfig(dir, {PD_CLARITY_PROJECT_ID: '../secret'}));
    assert.throws(() => privacyConfig(dir, {PD_GOOGLE_ANALYTICS_RETENTION_MONTHS: '3'}));
  } finally { fs.rmSync(dir, {recursive: true, force: true}); }
});

test('adding a provider changes only its compatible purpose scope', () => {
  const dir = fs.mkdtempSync(os.tmpdir() + '/pd-scope-test-');
  try {
    const before = privacyConfig(dir, {}), after = privacyConfig(dir, {PD_GOOGLE_ANALYTICS_ID: 'G-TEST123456', PD_CLARITY_PROJECT_ID: 'abc123def4'});
    assert.notEqual(before.scopes.statistics, after.scopes.statistics);
    assert.notEqual(before.scopes.navigationAnalysis, after.scopes.navigationAnalysis);
    assert.equal(before.scopes.contactContext, 'contact-v1');
    assert.equal(before.scopes.contactContext, after.scopes.contactContext);
    assert.deepEqual(Object.keys(before.scopes).sort(), ['contactContext', 'navigationAnalysis', 'statistics']);
    assert.deepEqual(Object.keys(after.scopes).sort(), ['contactContext', 'navigationAnalysis', 'statistics']);
    assert.equal(before.googleAnalyticsId, '');
    assert.equal(before.clarityProjectId, '');
  } finally { fs.rmSync(dir, {recursive: true, force: true}); }
});

function privacySession({ blockedStorage = false, signal = false } = {}) {
  const local = new Map(), session = new Map(), elements = new Map(), timers = new Map();
  const clock = { now: Date.now() };
  let nextTimer = 0;
  const element = key => {
    if (!elements.has(key)) elements.set(key, {
      checked: false, hidden: false, isConnected: true, dataset: {}, listeners: {},
      addEventListener(name, callback) { this.listeners[name] = callback; },
      focus() {}, setAttribute() {}, getClientRects() { return [{}]; },
    });
    return elements.get(key);
  };
  const screens = ['summary', 'preferences'].map(name => ({ dataset: { privacyScreen: name }, hidden: false }));
  const dialog = {
    ...element('dialog'), open: false,
    querySelector: element,
    querySelectorAll(selector) { return selector === '[data-privacy-screen]' ? screens : []; },
    showModal() { this.open = true; },
    close() { this.open = false; this.listeners.close?.(); },
  };
  const storage = data => ({
    getItem(key) { if (blockedStorage) throw Error('blocked'); return data.get(key) ?? null; },
    setItem(key, value) { if (blockedStorage) throw Error('blocked'); data.set(key, String(value)); },
    removeItem(key) { if (blockedStorage) throw Error('blocked'); data.delete(key); },
  });
  const body = {};
  const config = { clarityProjectId: '', scopes: { statistics: 'own-v1', navigationAnalysis: '', contactContext: 'contact-v1' } };
  const window = { pdPrivacyConfig: config, addEventListener() {}, dispatchEvent() {} };
  const document = {
    body, activeElement: body, readyState: 'complete', visibilityState: 'visible',
    getElementById(id) { return id === 'privacy-dialog' ? dialog : null; },
    querySelector() { return { href: 'https://pensediferente.tec.br/' }; },
    querySelectorAll() { return ['/projetos/linave-vieira/', '/projetos/nagomi/'].map(path => ({ getAttribute() { return path; } })); },
    addEventListener() {},
  };
  const context = {
    window, document, navigator: { doNotTrack: signal ? '1' : '0' }, URL,
    localStorage: storage(local), sessionStorage: storage(session),
    Date: class extends Date { static now() { return clock.now; } },
    CustomEvent: class { constructor(type) { this.type = type; } },
    setTimeout(callback) { const id = ++nextTimer; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../public/privacy.js', import.meta.url), 'utf8'), context);
  const click = selector => { const callback = element(selector).listeners.click; assert.equal(typeof callback, 'function'); callback(); };
  const chooseContext = () => {
    element('[name="statistics"]').checked = false;
    element('[name="navigationAnalysis"]').checked = false;
    element('[name="contactContext"]').checked = true;
    click('[data-privacy-save]');
  };
  const snapshot = () => JSON.parse(JSON.stringify(window.pdPrivacy.snapshot()));
  return { api: window.pdPrivacy, local, session, clock, click, chooseContext, snapshot };
}

test('contact context starts only with explicit permission and is erased on revocation', () => {
  const browser = privacySession();
  assert.equal(browser.api.allowed('statistics'), false);
  assert.equal(browser.api.allowed('contactContext'), false);
  browser.api.recordProject('/projetos/linave-vieira/');
  assert.equal(browser.snapshot(), null);
  assert.equal(browser.session.has('pd_contact_context_v1'), false);
  browser.chooseContext();
  assert.equal(browser.api.allowed('statistics'), false);
  assert.equal(browser.api.allowed('contactContext'), true);
  browser.api.recordProject('/projetos/nagomi/');
  browser.api.recordProject('/projetos/inexistente/');
  browser.api.recordProject('/projetos/nagomi/?email=private');
  assert.deepEqual(browser.snapshot(), { version: 1, events: [{ kind: 'page', path: '/' }, { kind: 'project', path: '/projetos/nagomi/' }] });
  browser.click('[data-privacy-reject]');
  assert.equal(browser.snapshot(), null);
  assert.equal(browser.session.has('pd_contact_context_v1'), false);
});

test('contact context stays within twenty events and expires thirty minutes after the first record', () => {
  const browser = privacySession({ signal: true });
  browser.click('[data-privacy-accept]');
  assert.equal(browser.api.allowed('statistics'), false);
  assert.equal(browser.api.allowed('navigationAnalysis'), false);
  assert.equal(browser.api.allowed('contactContext'), true);
  for (let index = 0; index < 25; index++) browser.api.recordProject(index % 2 ? '/projetos/nagomi/' : '/projetos/linave-vieira/');
  assert.equal(browser.snapshot().events.length, 20);
  for (const event of browser.snapshot().events) assert.deepEqual(Object.keys(event).sort(), ['kind', 'path']);
  browser.clock.now += 30 * 60000;
  assert.equal(browser.snapshot(), null);
  assert.equal(browser.session.has('pd_contact_context_v1'), false);
});

test('unavailable storage keeps all optional purposes disabled without a contact dependency', () => {
  const browser = privacySession({ blockedStorage: true });
  browser.click('[data-privacy-accept]');
  assert.equal(browser.api.allowed('statistics'), false);
  assert.equal(browser.api.allowed('navigationAnalysis'), false);
  assert.equal(browser.api.allowed('contactContext'), false);
  assert.equal(browser.snapshot(), null);
});
