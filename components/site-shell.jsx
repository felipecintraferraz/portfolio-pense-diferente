import { SymbolLibrary } from './symbol-library';
import { PrivacyDialog } from './privacy-dialog';
import { SiteRuntime } from './site-runtime';
import { getPrivacySettings } from '../lib/settings.mjs';
import { assetUrl } from '../lib/assets.mjs';
import { structuredData } from '../lib/seo.mjs';

function Arrow() {
  return <svg aria-hidden="true"><use href="#i-up" /></svg>;
}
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
        <a href="/projetos/">Projetos</a><a href="/servicos/">Serviços</a><a href="/guias/">Guias</a><a href="/#sobre">Quem somos</a>
      </nav>
      <a className="button button-header" href={home ? '#contato' : '/#contato'}>Falar de um projeto <Arrow /></a>
    </div></header>
  </>;
}
export function SiteFooter({ home = false, privacy = false }) {
  if (privacy) return <footer className="site-footer"><div className="shell footer-inner">
    <a href="/">Pense Diferente · Juiz de Fora, MG</a><div className="footer-info">
      <p><a href="mailto:contato@pensediferente.tec.br">contato@pensediferente.tec.br</a> · <a href="/privacidade.html" data-privacy-open="" aria-haspopup="dialog">Cookies e privacidade</a></p>
      <p>© 2026 Pense Diferente. Todos os direitos reservados.</p>
    </div></div></footer>;
  return <footer className="site-footer"><div className="shell footer-inner">
    <Brand href={home ? '#topo' : '/'} /><div className="footer-info">
      <p>Pense Diferente · Juiz de Fora, MG</p>
      <p><a href="mailto:contato@pensediferente.tec.br">contato@pensediferente.tec.br</a> · <a href="/privacidade.html" data-privacy-open="" aria-haspopup="dialog">Cookies e privacidade</a></p>
      <p>© 2026 Pense Diferente. Todos os direitos reservados.</p>
    </div><a className="text-link light" href={home ? '#topo' : '/#contato'}>{home ? 'Voltar ao início' : 'Conversar sobre um projeto'} <Arrow /></a>
  </div></footer>;
}
export function SiteShell({ meta, home = false, privacy = false, children }) {
  const settings = getPrivacySettings();
  const scripts = ['privacy-config.js', 'privacy-vendors.js', 'privacy.js',
    ...(!meta.noindex ? ['tracker.js'] : []), ...(home ? ['projetos.js', 'site.js'] : ['internal.js'])].map(assetUrl);
  return <>
    <SymbolLibrary /><SiteHeader home={home} />{children}<SiteFooter home={home} privacy={privacy} />
    <PrivacyDialog settings={settings} />
    {!meta.noindex && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(meta) }} />}
    <SiteRuntime scripts={scripts} home={home} />
  </>;
}
