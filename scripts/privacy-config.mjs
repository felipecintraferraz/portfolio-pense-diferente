import fs from 'node:fs';

// Explicit allowlist: no eval, shell expansion or export of unrelated environment secrets.
export function privacyConfig(root, environment = process.env) {
  const names = ['PD_GOOGLE_ANALYTICS_ID', 'PD_CLARITY_PROJECT_ID', 'PD_GOOGLE_ANALYTICS_RETENTION_MONTHS'];
  const values = {};
  const file = root + '/.env';
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?([A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (!match || !names.includes(match[1])) continue;
      let value = match[2];
      if (/^["']/.test(value)) {
        const quote = value[0], end = value.indexOf(quote, 1);
        if (end < 0 || !/^\s*(?:#.*)?$/.test(value.slice(end + 1))) throw Error('Valor inválido em ' + match[1]);
        value = value.slice(1, end);
      } else value = value.replace(/\s+#.*$/, '').trim();
      values[match[1]] = value;
    }
  }
  for (const name of names) if (Object.hasOwn(environment, name)) values[name] = environment[name];
  const googleAnalyticsId = values.PD_GOOGLE_ANALYTICS_ID || '';
  const clarityProjectId = values.PD_CLARITY_PROJECT_ID || '';
  const googleRetentionMonths = Number(values.PD_GOOGLE_ANALYTICS_RETENTION_MONTHS || 2);
  if (googleAnalyticsId && !/^G-[A-Z0-9]{6,20}$/.test(googleAnalyticsId)) throw Error('PD_GOOGLE_ANALYTICS_ID inválido; use um ID GA4 G-… ou deixe vazio.');
  if (clarityProjectId && !/^[a-z0-9]{6,20}$/.test(clarityProjectId)) throw Error('PD_CLARITY_PROJECT_ID inválido; use o ID alfanumérico do projeto ou deixe vazio.');
  if (![2, 14].includes(googleRetentionMonths)) throw Error('PD_GOOGLE_ANALYTICS_RETENTION_MONTHS deve ser 2 ou 14.');
  return {googleAnalyticsId, clarityProjectId, googleRetentionMonths, scopes: {
    statistics: 'own-v1' + (googleAnalyticsId ? '|ga4:' + googleAnalyticsId : ''),
    navigationAnalysis: clarityProjectId ? 'clarity-v1:' + clarityProjectId : '',
    contactContext: 'contact-v1'
  }};
}
