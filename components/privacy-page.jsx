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
      <h2>{copy.choices.title}</h2>
      {copy.choices.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      <h2>{copy.metrics.title}</h2>
      {copy.metrics.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {settings.googleAnalyticsId ? <GooglePolicy settings={settings} /> : null}
      {settings.clarityProjectId ? <ClarityPolicy /> : null}
      <h2>{copy.external.title}</h2>
      <p>{copy.external.description}</p>
      <noscript><p>{copy.noScript}</p></noscript>
    </div></main>
  );
}
