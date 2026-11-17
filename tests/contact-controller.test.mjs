import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { contactContent } from '../site/contact.mjs';

const source = fs.readFileSync(new URL('../public/contact.js', import.meta.url), 'utf8');
const response = (status, data) => ({ ok: status >= 200 && status < 300, status, async json() { return structuredClone(data); } });
const ready = (turnstile = { enabled: false }) => response(200, { token: 'synthetic-csrf-token', turnstile });
const accepted = () => response(200, { ok: true, message: 'Solicitação aceita.' });
const unavailable = () => response(503, { ok: false, message: 'Falha temporária.' });
const settle = () => new Promise(resolve => setImmediate(resolve));
function deferred() {
  let resolve;
  const promise = new Promise(complete => { resolve = complete; });
  return { promise, resolve };
}

function controller({ getResponses = [ready()], postResponses = [accepted()], turnstile = false, search = '' } = {}) {
  const values = { nome: 'Pessoa teste', email: 'pessoa@example.test', telefone: '', interesse: 'Site profissional', mensagem: 'Precisamos de um site para a empresa.', website: '' };
  const defaults = Object.fromEntries(Object.keys(values).map(key => [key, '']));
  const nodes = new Map(), calls = [], timers = new Map(), security = { renders: [], resets: [], removes: [] };
  let nextTimer = 0, requestNumber = 0, resets = 0, contextSnapshot = null, metricsAllowed = false;
  const element = id => {
    if (nodes.has(id)) return nodes.get(id);
    const node = {
      id, dataset: {}, disabled: false, hidden: false, textContent: '', children: [], listeners: {},
      addEventListener(name, callback) { (this.listeners[name] ||= []).push(callback); },
      setAttribute(name, value) { this[name] = value; },
      append(...children) { this.children.push(...children); },
      remove() { this.removed = true; },
      focus() { document.activeElement = this; },
      setCustomValidity(message) { this.validationMessage = message; },
      get value() { return values[id] ?? ''; },
      set value(value) { values[id] = value; },
    };
    nodes.set(id, node);
    return node;
  };
  const form = element('brief-form');
  form.action = 'https://pensediferente.tec.br/api/contato.php';
  form.reportValidity = () => true;
  form.reset = () => { resets++; Object.assign(values, defaults); };
  element('brief-submit').disabled = true;
  element('interesse').options = [{ value: '' }, ...contactContent.form.interest.options];
  const document = {
    activeElement: null, listeners: {},
    getElementById: element,
    addEventListener(name, callback) { (this.listeners[name] ||= []).push(callback); },
    createElementNS(_namespace, name) { return element(`svg-${name}-${++nextTimer}`); },
    createTextNode(text) { return { textContent: text }; },
    createElement(name) { return element(`html-${name}-${++nextTimer}`); },
    head: { append() { throw Error('The test must not load a remote script.'); } },
  };
  const window = {
    pdContactContent: structuredClone(contactContent),
    pdPrivacy: { snapshot: () => contextSnapshot },
    pdMetricsAllowed: () => metricsAllowed,
  };
  if (turnstile) window.turnstile = {
    render(selector, options) { security.renders.push({ selector, options }); return 'synthetic-widget'; },
    reset(widget) { security.resets.push(widget); },
    remove(widget) { security.removes.push(widget); },
  };
  const getQueue = [...getResponses], postQueue = [...postResponses];
  const fetch = async (url, options = {}) => {
    const method = options.method || 'GET';
    calls.push({ url, method, options });
    const queue = method === 'POST' ? postQueue : getQueue;
    if (!queue.length) throw Error(`Unexpected synthetic ${method}.`);
    return await queue.shift();
  };
  const context = {
    window, document, fetch, URLSearchParams, location: { search }, AbortController,
    crypto: { randomUUID: () => `00000000-0000-4000-8000-${String(++requestNumber).padStart(12, '0')}` },
    FormData: class { [Symbol.iterator]() { return Object.entries(values)[Symbol.iterator](); } },
    setTimeout(callback) { const id = ++nextTimer; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); },
  };
  vm.runInNewContext(source, context);
  const dispatch = (node, name) => Promise.all((node.listeners[name] || []).map(callback => callback({ preventDefault() {}, currentTarget: node, target: node })));
  return {
    window, document, values, security, calls,
    get resetCount() { return resets; },
    button: element('brief-submit'), status: element('brief-status'), securityStatus: element('security-status'),
    postCalls: () => calls.filter(call => call.method === 'POST'),
    submit: () => dispatch(form, 'submit'),
    retry: () => dispatch(element('security-retry'), 'click'),
    completeSecurity(token) { const render = security.renders.at(-1); assert.ok(render); render.options.callback(token); },
    setSnapshot(value) { contextSnapshot = value; },
    enableMetrics() { metricsAllowed = true; },
  };
}

test('preparation keeps submit disabled until GET returns a CSRF token and preserves the requested service', async () => {
  const get = deferred();
  const browser = controller({ getResponses: [get.promise], search: '?servico=Sistema%20ou%20plataforma' });
  assert.equal(browser.button.disabled, true);
  assert.equal(browser.values.interesse, 'Sistema ou plataforma');
  await browser.submit();
  assert.equal(browser.postCalls().length, 0);
  const preparation = browser.calls[0];
  assert.equal(preparation.method, 'GET');
  assert.equal(preparation.options.credentials, 'same-origin');
  assert.equal(preparation.options.cache, 'no-store');
  get.resolve(ready());
  await settle();
  assert.equal(browser.button.disabled, false);
});

test('JSON submit includes CSRF and keeps its UUID and fields after 503, resetting only after success', async () => {
  const browser = controller({ postResponses: [unavailable(), accepted()] });
  await settle();
  const entered = structuredClone(browser.values);
  await browser.submit();
  const first = browser.postCalls()[0];
  assert.equal(first.url, 'https://pensediferente.tec.br/api/contato.php');
  assert.equal(first.options.credentials, 'same-origin');
  assert.equal(first.options.headers['Content-Type'], 'application/json');
  assert.equal(first.options.headers['X-CSRF-Token'], 'synthetic-csrf-token');
  assert.match(first.options.headers['X-Request-ID'], /^[a-f0-9-]{36}$/);
  assert.equal(first.options.headers['X-PD-Metrics'], undefined);
  assert.deepEqual(JSON.parse(first.options.body), entered);
  assert.deepEqual(browser.values, entered);
  assert.equal(browser.resetCount, 0);
  assert.equal(browser.status.dataset.state, 'error');
  await browser.submit();
  const second = browser.postCalls()[1];
  assert.equal(second.options.headers['X-Request-ID'], first.options.headers['X-Request-ID']);
  assert.equal(browser.resetCount, 1);
  assert.equal(browser.values.nome, '');
  assert.equal(browser.values.mensagem, '');
  assert.equal(browser.status.dataset.state, 'success');
});

test('changing commercial fields after a failure creates a new request UUID', async () => {
  const browser = controller({ postResponses: [unavailable(), unavailable()] });
  await settle();
  await browser.submit();
  browser.values.mensagem = 'Agora também precisamos organizar os pedidos.';
  await browser.submit();
  const [first, second] = browser.postCalls();
  assert.notEqual(second.options.headers['X-Request-ID'], first.options.headers['X-Request-ID']);
  assert.equal(JSON.parse(second.options.body).mensagem, browser.values.mensagem);
  assert.equal(browser.resetCount, 0);
});

test('repeated submits while a request is pending produce only one POST', async () => {
  const post = deferred();
  const browser = controller({ postResponses: [post.promise] });
  await settle();
  const first = browser.submit();
  const second = browser.submit();
  assert.equal(browser.postCalls().length, 1);
  assert.equal(browser.button.disabled, true);
  post.resolve(accepted());
  await Promise.all([first, second]);
  assert.equal(browser.postCalls().length, 1);
  assert.equal(browser.resetCount, 1);
});

test('Turnstile blocks sending until completion and renews the token without changing the request UUID', async () => {
  const browser = controller({
    turnstile: true,
    getResponses: [ready({ enabled: true, siteKey: 'synthetic-site-key', action: 'contact' })],
    postResponses: [unavailable(), accepted()],
  });
  await settle();
  assert.equal(browser.button.disabled, true);
  assert.equal(browser.security.renders.length, 1);
  assert.equal(browser.security.renders[0].options.sitekey, 'synthetic-site-key');
  assert.equal(browser.security.renders[0].options.action, 'contact');
  assert.equal(browser.security.renders[0].options['response-field'], false);
  await browser.submit();
  assert.equal(browser.postCalls().length, 0);
  browser.completeSecurity('synthetic-token-a');
  assert.equal(browser.button.disabled, false);
  browser.values['cf-turnstile-response'] = 'must-not-enter-the-payload';
  await browser.submit();
  const first = browser.postCalls()[0];
  assert.equal(JSON.parse(first.options.body).turnstileToken, 'synthetic-token-a');
  assert.equal(JSON.parse(first.options.body)['cf-turnstile-response'], undefined);
  assert.deepEqual(browser.security.resets, ['synthetic-widget']);
  assert.equal(browser.button.disabled, true);
  await browser.submit();
  assert.equal(browser.postCalls().length, 1);
  browser.completeSecurity('synthetic-token-b');
  await browser.submit();
  const second = browser.postCalls()[1];
  assert.equal(JSON.parse(second.options.body).turnstileToken, 'synthetic-token-b');
  assert.equal(second.options.headers['X-Request-ID'], first.options.headers['X-Request-ID']);
  assert.equal(browser.security.resets.length, 2);
});

test('contact context is omitted without permission and read again immediately before an authorized retry', async () => {
  const browser = controller({ postResponses: [unavailable(), accepted()] });
  await settle();
  await browser.submit();
  const first = browser.postCalls()[0];
  assert.equal(JSON.parse(first.options.body).context, undefined);
  assert.equal(JSON.parse(first.options.body).contextConsent, undefined);
  const context = { version: 1, events: [{ kind: 'page', path: '/' }, { kind: 'project', path: '/projetos/nagomi/' }] };
  browser.setSnapshot(context);
  await browser.submit();
  const second = browser.postCalls()[1];
  assert.deepEqual(JSON.parse(second.options.body).context, context);
  assert.equal(JSON.parse(second.options.body).contextConsent, true);
  assert.equal(second.options.headers['X-PD-Metrics'], undefined);
  assert.equal(second.options.headers['X-Request-ID'], first.options.headers['X-Request-ID']);
});

test('a failed initial GET remains closed and a later preparation retry preserves the entered fields', async () => {
  const browser = controller({ getResponses: [unavailable(), ready()] });
  await settle();
  const entered = structuredClone(browser.values);
  assert.equal(browser.button.disabled, true);
  assert.equal(browser.securityStatus.dataset.state, 'error');
  await browser.submit();
  assert.equal(browser.postCalls().length, 0);
  await browser.retry();
  await settle();
  assert.equal(browser.button.disabled, false);
  assert.deepEqual(browser.values, entered);
});
