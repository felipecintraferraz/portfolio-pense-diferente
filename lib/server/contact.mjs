import { pageRecords } from '../content.mjs';
import { contactInterests } from '../contact-contract.mjs';
import { HttpError, jsonResponse, readJson, requestIdentity, hmac, constantTimeEqual } from './http.mjs';
import { createContactStore } from './contact-store.mjs';
import { contactMailSettings, contactMessage, validEmail, sendContactMail } from './mail.mjs';
import { turnstileSettings, validChallenge, verifyTurnstile } from './turnstile.mjs';

const pagePaths = new Set(pageRecords.map(page => page.url));
const unavailable = 'O envio pelo formulário está temporariamente indisponível. Escreva para contato@pensediferente.tec.br.';
const stateUnavailable = 'Não foi possível processar agora. Seus dados foram mantidos; tente novamente mais tarde.';
const reply = (status, message, extra = {}, headers = {}) => jsonResponse(status, { ok: status < 300, message, ...extra }, headers);

// Match the former PHP json_encode(JSON_UNESCAPED_UNICODE) representation so
// imported delivery hashes still deduplicate retries during the host migration.
export function contactPayloadString(fields) {
  return JSON.stringify([fields.name, fields.email, fields.phone, fields.service, fields.message])
    .replaceAll('/', '\\/').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');
}

export function contactContext(input, allowedPages = pagePaths) {
  if (input.contextConsent !== true) return '';
  const context = input.context;
  if (!context || context.version !== 1 || !Array.isArray(context.events) || context.events.length > 20) return '';
  const lines = context.events.flatMap(event => {
    if (!event || typeof event !== 'object' || Array.isArray(event) || Object.keys(event).length !== 2
      || !['page', 'project'].includes(event.kind) || !allowedPages.has(event.path)
      || (event.kind === 'project' && !/^\/projetos\/[a-z0-9-]+\/$/.test(event.path))) return [];
    return [(event.kind === 'project' ? 'Ficha: ' : 'Página: ') + event.path];
  });
  return lines.length ? `\n\nContexto do atendimento (autorizado no envio):\n${lines.join('\n')}` : '';
}
function field(input, name, max, multiline = false) {
  if (typeof input[name] !== 'string') return '';
  const value = input[name].trim();
  if (!value.isWellFormed() || Array.from(value).length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)) throw new HttpError(422, 'Revise os campos e os limites de tamanho.');
  if (!multiline && /[\r\n]/.test(value)) throw new HttpError(422, 'Revise os campos: não são permitidas quebras de linha neste campo.');
  return value;
}
export function validateContact(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError(422, 'Revise os campos da solicitação.');
  if (input.website) throw new HttpError(422, 'Não foi possível validar a solicitação.');
  const fields = { name: field(input, 'nome', 100), email: field(input, 'email', 254),
    phone: field(input, 'telefone', 30), service: field(input, 'interesse', 80), message: field(input, 'mensagem', 3000, true) };
  if (Array.from(fields.name).length < 2 || !validEmail(fields.email) || Array.from(fields.message).length < 10 || !contactInterests.includes(fields.service)) throw new HttpError(422, 'Informe seu nome, um e-mail válido, o serviço e a descrição do projeto com pelo menos 10 caracteres.');
  if (fields.phone && !/^[+()\d\s.\-]{7,30}$/.test(fields.phone)) throw new HttpError(422, 'Informe um telefone válido ou deixe o campo vazio.');
  return fields;
}
function cookieValue(request) {
  return (request.headers.get('cookie') || '').split(';').map(part => part.trim()).find(part => part.startsWith('pd_contact='))?.slice('pd_contact='.length) || '';
}
async function acceptedContact(request) {
  const metrics = await import('./metrics.mjs');
  await metrics.acceptedContact(request);
}
export function createContactHandler(dependencies = {}) {
  const store = dependencies.store || createContactStore();
  const sendMail = dependencies.sendMail || sendContactMail;
  const verify = dependencies.verify || verifyTurnstile;
  const countAccepted = dependencies.acceptedContact || acceptedContact;
  const now = dependencies.now || (() => Math.floor(Date.now() / 1000));
  const environment = () => dependencies.env || process.env;
  return async function handleContact(request) {
    if (!['GET', 'POST'].includes(request.method)) return reply(405, 'Método não permitido.', {}, { Allow: 'GET, POST' });
    let identity;
    try { identity = requestIdentity(request, environment()); }
    catch (error) { return reply(error.status || 400, error.message || 'Origem da solicitação não autorizada.'); }
    let config, security;
    try { config = contactMailSettings(environment()); }
    catch { return reply(503, unavailable); }
    try { security = turnstileSettings(environment(), identity.local); }
    catch { return reply(503, 'A verificação de segurança está indisponível. Tente novamente mais tarde ou use nosso e-mail.'); }
    let session;
    try { session = await store.session(cookieValue(request), config.rateSecret, now(), request.method === 'GET'); }
    catch { return reply(503, stateUnavailable); }
    if (request.method === 'GET') {
      const cookie = `pd_contact=${session.cookie}; Path=/; HttpOnly; SameSite=Strict${identity.local ? '' : '; Secure'}`;
      return reply(200, 'Formulário disponível.', { token: session.csrf, turnstile: { enabled: security.enabled, siteKey: security.siteKey, action: security.action } }, { 'Set-Cookie': cookie });
    }
    if (!session || !constantTimeEqual(session.csrf, request.headers.get('x-csrf-token') || '')) return reply(403, 'Sua sessão expirou. Recarregue a página e tente novamente; preserve uma cópia do texto.');
    let input, fields, requestId;
    try {
      input = await readJson(request, 18000);
      fields = validateContact(input);
      requestId = request.headers.get('x-request-id') || '';
      if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(requestId)) throw new HttpError(422, 'Identificador da solicitação inválido. Recarregue a página.');
      requestId = requestId.toLowerCase();
    } catch (error) { return reply(error.status || 400, error.message || 'Não foi possível ler a solicitação.'); }
    const payloadHash = hmac(contactPayloadString(fields), config.rateSecret);
    const ipHash = hmac(identity.ip || 'unknown', config.rateSecret);
    try {
      const decision = await store.claim({ requestId, payloadHash, ipHash, now: now(), issued: session.issued,
        tokenHash: security.enabled ? (validChallenge(input.turnstileToken) ? hmac(input.turnstileToken, config.rateSecret) : '') : null });
      if (decision) return reply(decision.status, decision.message, {}, decision.headers);
    } catch { return reply(503, stateUnavailable); }
    const setStatus = async status => { try { await store.status(requestId, status); return true; } catch { return false; } };
    let verification;
    try { verification = await verify({ token: input.turnstileToken, settings: security, hostname: identity.hostname, ip: identity.ip, requestId }); }
    catch { verification = { ok: false, retryable: true }; }
    if (!verification.ok) {
      await setStatus('failed');
      return reply(verification.retryable ? 503 : 422, verification.retryable
        ? 'Não foi possível concluir a verificação de segurança. Seus dados foram mantidos; tente novamente.'
        : 'Conclua novamente a verificação de segurança antes de enviar. Seus dados foram mantidos.');
    }
    try {
      await sendMail({ config, message: contactMessage(fields, requestId, identity.hostname, config, contactContext(input)) });
    } catch (error) {
      const state = error.deliveryState === 'failed' ? 'failed' : 'uncertain';
      await setStatus(state);
      return reply(state === 'uncertain' ? 409 : 503, state === 'uncertain'
        ? 'O serviço não confirmou o resultado do envio. Para evitar duplicidade, aguarde ou fale diretamente por e-mail.'
        : 'O serviço de e-mail está indisponível. Seus dados foram mantidos. Tente novamente ou escreva para contato@pensediferente.tec.br.');
    }
    // If recording SMTP acceptance fails, leave pending. A later retry then
    // remains blocked instead of sending a second message after a DB outage.
    if (!await setStatus('sent')) return reply(409, 'O serviço não confirmou o resultado do envio. Para evitar duplicidade, aguarde ou fale diretamente por e-mail.');
    try { await countAccepted(request); } catch { /* Optional aggregates never change delivery. */ }
    return reply(200, 'Sua solicitação foi aceita pelo serviço de e-mail. Obrigado pelo contato!');
  };
}
export const handleContact = createContactHandler();
