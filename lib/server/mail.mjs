import nodemailer from 'nodemailer';

export const validEmail = value => typeof value === 'string' && value.length <= 254
  && /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(value)
  && value.split('@')[0].length <= 64 && value.split('@')[1].split('.').every(label => label.length <= 63);

export function contactMailSettings(env = process.env) {
  const port = Number(env.PD_SMTP_PORT);
  const to = env.PD_CONTACT_TO || 'contato@pensediferente.tec.br';
  if (!env.PD_SMTP_HOST || /[\s\x00-\x1f]/.test(env.PD_SMTP_HOST)
    || !Number.isInteger(port) || port < 1 || port > 65535
    || !['tls', 'ssl'].includes(env.PD_SMTP_ENCRYPTION)
    || !env.PD_SMTP_USER || !env.PD_SMTP_PASSWORD || !validEmail(env.PD_SMTP_FROM) || !validEmail(to)
    || typeof env.PD_RATE_SECRET !== 'string' || Buffer.byteLength(env.PD_RATE_SECRET) < 32) throw new Error('contact_configuration');
  return { host: env.PD_SMTP_HOST, port, encryption: env.PD_SMTP_ENCRYPTION,
    user: env.PD_SMTP_USER, password: env.PD_SMTP_PASSWORD, from: env.PD_SMTP_FROM, to,
    rateSecret: env.PD_RATE_SECRET };
}

export function contactMessage(fields, requestId, hostname, config, context = '') {
  return {
    from: { name: 'Pense Diferente · Site', address: config.from }, to: config.to,
    replyTo: { name: fields.name, address: fields.email },
    subject: `Solicitação comercial · ${fields.service}`,
    text: `Solicitação recebida pelo site Pense Diferente\n\nNome: ${fields.name}\nE-mail: ${fields.email}\nTelefone/WhatsApp: ${fields.phone || 'Não informado'}\nServiço: ${fields.service}\n\nDescrição do projeto:\n${fields.message}${context}\n\nReferência: ${requestId}`,
    messageId: `<${requestId}@${hostname}>`,
    textEncoding: 'base64', disableFileAccess: true, disableUrlAccess: true,
  };
}

// Debug is consumed only by this private logger to observe DATA. No SMTP traffic,
// credentials, visitor data or provider response is ever written to a log.
export async function sendContactMail({ config, message }, createTransport = nodemailer.createTransport) {
  let dataStarted = false;
  const logger = Object.fromEntries(['trace', 'debug', 'info', 'warn', 'error', 'fatal'].map(level => [level, (metadata, template, ...args) => {
    if (level === 'debug' && ((metadata?.tnx === 'client' && template === 'DATA') || (template === 'C: %s' && String(args[0]).toUpperCase() === 'DATA') || /^C: DATA(?:\s|$)/i.test(String(template)))) dataStarted = true;
  }]));
  const transport = createTransport({
    host: config.host, port: config.port, secure: config.encryption === 'ssl',
    requireTLS: config.encryption === 'tls',
    auth: { user: config.user, pass: config.password }, forceAuth: true,
    connectionTimeout: 12000, greetingTimeout: 12000, socketTimeout: 12000,
    pool: false, logger, debug: true, tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    disableFileAccess: true, disableUrlAccess: true,
  });
  try {
    const result = await transport.sendMail(message);
    if (!Array.isArray(result.accepted) || result.accepted.length !== 1 || String(result.accepted[0]).toLowerCase() !== config.to.toLowerCase()) {
      const error = new Error('smtp_recipient_not_accepted');
      error.deliveryState = dataStarted ? 'uncertain' : 'failed';
      throw error;
    }
    return { accepted: true };
  } catch (error) {
    // A disconnect/timeout after DATA can mean acceptance with a lost reply.
    // Even a conservative uncertain result must never trigger an automatic retry.
    const failure = new Error('contact_delivery_failure');
    failure.deliveryState = dataStarted || error?.command === 'DATA' || error?.deliveryState === 'uncertain' ? 'uncertain' : 'failed';
    throw failure;
  } finally { transport.close(); }
}
