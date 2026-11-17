import { SymbolLibrary } from './symbol-library';
import { PrivacyDialog } from './privacy-dialog';
import { SiteRuntime } from './site-runtime';
import { getPrivacySettings } from '../lib/settings.mjs';
import { assetUrl } from '../lib/assets.mjs';
import { structuredData } from '../lib/seo.mjs';
import { navigation, ui, contact, contactUrl } from '../lib/content.mjs';
import { Fragment } from 'react';
import { headers } from 'next/headers';

export function Brand({ href = navigation.homeHref }) {
  return <a className="brand" href={href} title={navigation.brand.title}>
    <img src={navigation.brand.image} width="36" height="36" alt={navigation.brand.imageAlt} />
    <span>{navigation.brand.name}<span className="brand-light">{navigation.brand.lightName}</span><b>{navigation.brand.punctuation}</b></span>
  </a>;
}
export function SiteHeader({ home = false }) {
  return <><a className="skip" href={navigation.skipLink.href}>{navigation.skipLink.label}</a>
    <header className="site-header"><div className="shell header-inner">
      <Brand href={home ? navigation.topHref : navigation.homeHref} />
      <button className="menu-toggle" type="button" aria-expanded="false" aria-controls="menu" aria-label={ui.common.menu.open}><svg><use href="#i-menu" /></svg></button>
      <nav id="menu" className="site-nav" aria-label={navigation.menu.label}>
        {navigation.primaryLinks.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
      </nav>
      <a className="button button-header" href={home ? '#contato' : contactUrl()}>{navigation.contactAction} <svg aria-hidden="true"><use href="#i-up" /></svg></a>
    </div></header>
  </>;
}
export function SiteFooter({ home = false }) {
  return <footer className="site-footer"><div className="shell footer-inner">
    <Brand href={home ? navigation.topHref : navigation.homeHref} /><div className="footer-info">
      <p>{navigation.footer.location}</p>
      <p><a href={`mailto:${contact.email}`}>{contact.email}</a></p>
      <p>{navigation.footer.links.map((link, index) => <Fragment key={link.href + link.label}>{index > 0 ? navigation.footer.separator : null}<a href={link.href} data-privacy-open={link.opensPrivacy ? '' : undefined} aria-haspopup={link.opensPrivacy ? 'dialog' : undefined}>{link.label}</a></Fragment>)}</p>
      <p>{navigation.footer.copyright}</p>
    </div>
    <a className="text-link light" href={home ? '#contato' : contactUrl()}>{navigation.footer.contactAction} <svg aria-hidden="true"><use href="#i-up" /></svg></a>
  </div></footer>;
}
export async function SiteShell({ meta, home = false, children }) {
  const nonce = (await headers()).get('x-nonce');
  const settings = getPrivacySettings();
  const scripts = ['privacy-config.js', 'privacy-vendors.js', 'privacy.js', 'interface-content.js',
    ...(!meta.noindex ? ['tracker.js'] : []), ...(home ? ['projetos.js', 'contact.js', 'site.js'] : ['internal.js'])].map(assetUrl);
  return <>
    <SymbolLibrary /><SiteHeader home={home} />{children}<SiteFooter home={home} />
    <PrivacyDialog settings={settings} />
    {!meta.noindex && <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(meta) }} />}
    <SiteRuntime scripts={scripts} home={home} />
  </>;
}
