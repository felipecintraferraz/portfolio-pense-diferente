import { privacy, formatText } from '../lib/content.mjs';

function GooglePolicy({settings}) {
  const copy = privacy.page.google;
  return <>
    <h2>{copy.title}</h2>
    <p>{copy.description}</p>
    <p>{formatText(copy.retention, { months: settings.googleRetentionMonths })}<a href={copy.policyLink.href} target="_blank" rel="noopener noreferrer">{copy.policyLink.label}</a>{copy.linkSuffix}</p>
  </>;
}

function ClarityPolicy() {
  const copy = privacy.page.clarity;
  return <>
    <h2>{copy.title}</h2>
    <p>{copy.description}</p>
    <p>{copy.retention}<a href={copy.policyLink.href} target="_blank" rel="noopener noreferrer">{copy.policyLink.label}</a>{copy.linkSuffix}</p>
    <p>{copy.revocation}</p>
  </>;
}

export function PrivacyPage({settings}) {
  const copy = privacy.page;
  return (
    <main id="conteudo" className="privacy-main"><div className="shell">
      <a href={copy.backLink.href}>{copy.backLink.label}</a><h1>{copy.title}<span>{copy.titlePunctuation}</span></h1>
      <p>{copy.updated}</p>
      <h2>{copy.recipient.title}</h2>
      <p>{copy.recipient.beforeEmail}<a href={`mailto:${copy.recipient.email}`}>{copy.recipient.email}</a>{copy.recipient.afterEmail}</p>
      <h2>{copy.contact.title}</h2>
      {copy.contact.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      <h2>{copy.processing.title}</h2>
      {copy.processing.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      <h2>{copy.retention.title}</h2>
      {copy.retention.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      <h2>{copy.choices.title}</h2>
      {copy.choices.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      <h2>{copy.essentialSecurity.title}</h2>
      <p>{copy.essentialSecurity.session}</p>
      <p>{copy.essentialSecurity.turnstile}<a href={copy.essentialSecurity.policyLink.href} target="_blank" rel="noopener noreferrer">{copy.essentialSecurity.policyLink.label}</a>{copy.essentialSecurity.linkSuffix}</p>
      <h2>{copy.metrics.title}</h2>
      {copy.metrics.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {settings.googleAnalyticsId ? <GooglePolicy settings={settings} /> : null}
      {settings.clarityProjectId ? <ClarityPolicy /> : null}
      <h2>{copy.context.title}</h2>
      {copy.context.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      <h2>{copy.external.title}</h2>
      <p>{copy.external.description}</p>
      <noscript><p>{copy.noScript}</p></noscript>
      <h2>{copy.rights.title}</h2>
      <p>{copy.rights.beforeEmail}<a href={`mailto:${copy.recipient.email}`}>{copy.recipient.email}</a>{copy.rights.afterEmail}</p>
    </div></main>
  );
}
