import { SymbolLibrary } from './symbol-library';
import { PrivacyDialog } from './privacy-dialog';
import { SiteRuntime } from './site-runtime';
import { getPrivacySettings } from '../lib/settings.mjs';
import { assetUrl } from '../lib/assets.mjs';
import { structuredData } from '../lib/seo.mjs';

export function Brand({ href = '/' }) {
  return <a className="brand" href={href} title="Pense Diferente, início">
    <img src="/assets/marca.svg" width="36" height="36" alt="" />
    <span>Pense<span className="brand-light">Diferente</span><b>.</b></span>
  </a>;
}
export function SiteHeader({ home = false }) {
  return <><a className="skip" href="#conteudo">Ir para o conteúdo</a>
    <header className="site-header"><div className="shell header-inner">
      <Brand href={home ? '#topo' : '/'} />
      <button className="menu-toggle" type="button" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu"><svg><use href="#i-menu" /></svg></button>
      <nav id="menu" className="site-nav" aria-label="Principal">
        <a href="/projetos/">Projetos</a><a href="/servicos/">Capacidades</a>
      </nav>
    </div></header>
  </>;
}
export function SiteFooter({ home = false }) {
  return <footer className="site-footer"><div className="shell footer-inner">
    <Brand href={home ? '#topo' : '/'} /><div className="footer-info">
      <p><a href="/guias/">Guias</a> · <a href="/privacidade.html">Política de privacidade</a> · <a href="/privacidade.html" data-privacy-open="" aria-haspopup="dialog">Preferências de cookies</a></p>
      <p>© 2026 Pense Diferente. Todos os direitos reservados.</p>
    </div>
  </div></footer>;
}
export function SiteShell({ meta, home = false, children }) {
  const settings = getPrivacySettings();
  const scripts = ['privacy-config.js', 'privacy-vendors.js', 'privacy.js',
    ...(!meta.noindex ? ['tracker.js'] : []), ...(home ? ['projetos.js', 'site.js'] : ['internal.js'])].map(assetUrl);
  return <>
    <SymbolLibrary /><SiteHeader home={home} />{children}<SiteFooter home={home} />
    <PrivacyDialog settings={settings} />
    {!meta.noindex && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(meta) }} />}
    <SiteRuntime scripts={scripts} home={home} />
  </>;
}
