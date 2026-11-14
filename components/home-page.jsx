import { ProjectCard } from './projects';
import { projects, solutions } from '../lib/content.mjs';

function HomeHero() {
  return (
<section className="hero" aria-labelledby="hero-title">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="eyebrow hero-label"><i></i> ESTÚDIO DE TECNOLOGIA <span></span> BRASIL</p>
          <h1 id="hero-title">Sites para ser<br />encontrado<span className="lime">.</span><br /><em>Tecnologia para<br />ir além<span>.</span></em></h1>
          <p className="hero-description">A Pense Diferente reúne design e desenvolvimento para criar sites, sistemas, automações e aplicações de inteligência artificial. Conheça os projetos e as capacidades do estúdio.</p>
          <div className="hero-actions">
            <a className="button button-lime" href="#projetos">Explorar projetos <svg><use href="#i-down"></use></svg></a>
            <a className="text-link light" href="#capacidades">Nossas capacidades <svg><use href="#i-up"></use></svg></a>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-grid"></div>
          <svg className="orbital" viewBox="0 0 580 540" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="aura"><stop stopColor="#a0cf44" stopOpacity=".20"></stop><stop offset="1" stopColor="#a0cf44" stopOpacity="0"></stop></radialGradient>
              <linearGradient id="core" x1="158" y1="113" x2="403" y2="426" gradientUnits="userSpaceOnUse"><stop stopColor="#edffb3"></stop><stop offset=".38" stopColor="#c9ff5d"></stop><stop offset=".72" stopColor="#83b334"></stop><stop offset="1" stopColor="#435b24"></stop></linearGradient>
              <linearGradient id="line" x1="100" y1="130" x2="480" y2="410" gradientUnits="userSpaceOnUse"><stop stopColor="#d9ff91" stopOpacity=".12"></stop><stop offset=".6" stopColor="#d9ff91" stopOpacity=".65"></stop><stop offset="1" stopColor="#d9ff91" stopOpacity=".18"></stop></linearGradient>
              <pattern id="grain" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".43" fill="#11170a" opacity=".3"></circle></pattern>
              <path id="sculpture" d="M270 87 431 162 410 205 309 201 353 264 431 295 401 347 302 326 253 430 161 382 184 329 228 350 252 301 149 251 176 193 247 218 217 169 190 157 211 109 254 128 292 185 325 184 263 143Z"></path>
            </defs>
            <circle cx="290" cy="270" r="250" fill="url(#aura)"></circle>
            <g stroke="#afc886" strokeOpacity=".24">
              <path d="M47 270h486M290 28v484" strokeDasharray="3 7"></path>
              <circle cx="290" cy="270" r="198" strokeDasharray="1 7"></circle>
              <circle cx="290" cy="270" r="152"></circle><circle cx="290" cy="270" r="106" strokeDasharray="3 9"></circle>
              <path d="M82 84h32m-16-16v32m369 340h32m-16-16v32M477 91h22m-11-11v22M85 448h22m-11-11v22"></path>
            </g>
            <g className="orbit-track">
              <ellipse cx="290" cy="270" rx="249" ry="104" transform="rotate(-32 290 270)" stroke="url(#line)" strokeWidth="1.3"></ellipse>
              <ellipse cx="290" cy="270" rx="246" ry="101" transform="rotate(32 290 270)" stroke="url(#line)" strokeWidth="1.3"></ellipse>
              <ellipse cx="290" cy="270" rx="214" ry="94" transform="rotate(-72 290 270)" stroke="#b2da67" strokeOpacity=".32"></ellipse>
              <circle cx="469" cy="130" r="4" fill="#d1fb75"></circle><circle cx="94" cy="166" r="2.8" fill="#accb73"></circle><circle cx="140" cy="393" r="3.5" fill="#d1fb75"></circle>
            </g>
            <g className="sculpture">
              <use href="#sculpture" transform="translate(13 22)" fill="#35471c" stroke="#98c94b" strokeWidth="1"></use>
              <path d="m270 87 13 22 161 75-13-22M410 205l13 22-101-4-13-22M431 295l13 22-30 52-13-22m-148 83 13 22-92-48-13-22m-12-131 13 22 103 50-13-22" fill="#526c2b" stroke="#9ac74e" strokeOpacity=".58"></path>
              <use href="#sculpture" fill="url(#core)" stroke="#ecffbc" strokeWidth="1.1"></use>
              <use href="#sculpture" fill="url(#grain)"></use>
              <path d="m269 94 151 70M180 203l74 27m-94 17 105 49-27 60m71-148 39 61 73 29m-18 40-103-23-50 106" stroke="#e5ff9a" strokeOpacity=".53"></path>
            </g>
            <path d="M77 327c31 16 119 7 228-32 114-40 211-103 223-142" stroke="#d9ff91" strokeOpacity=".65" strokeDasharray="3 6"></path>
            <circle cx="507" cy="201" r="4" fill="#d1fb75"></circle><circle cx="106" cy="336" r="3.2" fill="#d1fb75"></circle>
          </svg>
          <div className="art-caption bottom"><b></b> DESIGN, CÓDIGO E OPERAÇÃO</div>
        </div>
      </div>
    </section>
  );
}

function HomeProjects() {
  return (
<section id="projetos" className="section projects" aria-labelledby="projects-title">
      <div className="shell">
        <p className="eyebrow section-label">PORTFÓLIO</p>
        <div className="section-intro">
          <h2 id="projects-title">Projetos<br />em campo<span>.</span></h2>
          <p>Sites que apresentam negócios. Sistemas que conectam a operação. Conheça o problema, a solução e as possibilidades de cada projeto.</p>
        </div>
        <div className="project-toolbar" data-home-controls="" hidden>
          <div className="filters" aria-label="Filtrar projetos">
            <button type="button" data-filter="todos" aria-pressed="true">Todos</button>
            <button type="button" data-filter="institucional" aria-pressed="false">Sites institucionais</button>
            <button type="button" data-filter="vendas" aria-pressed="false">Páginas de venda</button>
            <button type="button" data-filter="plataforma" aria-pressed="false">Plataformas e sistemas</button>
            <button type="button" data-filter="automacao" aria-pressed="false">Automações e integrações</button>
            <button type="button" data-filter="ia" aria-pressed="false">Inteligência artificial</button>
          </div>
          <p className="project-count" id="project-count" aria-live="polite">{`${projects.length} projetos`}</p>
        </div>
        <div className="project-grid" id="project-grid">{projects.map(project => <ProjectCard key={project.id} project={project} modal />)}</div>
        <p className="card-summary" id="project-empty" hidden>Nenhum projeto disponível nesta categoria. Experimente outro filtro.</p>
      </div>
    </section>
  );
}

const capabilities = [
  {
    title: 'Sites e presença digital', icon: 'site',
    description: 'Design, conteúdo e desenvolvimento para apresentar negócios e ofertas.',
    items: ['Sites institucionais e landing pages', 'SEO técnico e adaptação ao celular', 'Gestão de conteúdo e Perfil da Empresa no Google'],
    links: [['Sites institucionais', '/servicos/criacao-de-sites/'], ['Landing pages', '/servicos/landing-pages/']],
  },
  {
    title: 'Sistemas e plataformas', icon: 'ops',
    description: 'Ferramentas sob medida para organizar dados e acompanhar a operação.',
    items: ['Painéis administrativos e bancos de dados', 'Catálogos, pedidos e fluxos internos', 'Aplicações com regras de negócio próprias'],
    links: [['Conhecer os sistemas', '/servicos/sistemas-sob-medida/']],
  },
  {
    title: 'Automações e integrações', icon: 'integration',
    description: 'Conexões entre ferramentas para reduzir etapas manuais e tarefas repetitivas.',
    items: ['APIs, webhooks e integrações', 'Bots para WhatsApp e Telegram', 'Notificações e relatórios recorrentes'],
    links: [['Conhecer as automações', '/servicos/automacoes/']],
  },
  {
    title: 'Inteligência artificial aplicada', icon: 'integration',
    description: 'IA em etapas definidas, com dados de origem e critérios de qualidade.',
    items: ['Análise, interpretação e classificação', 'Produção e revisão de conteúdo', 'Avaliação de qualidade e validação de dados'],
    links: [['Conhecer as aplicações de IA', '/servicos/inteligencia-artificial/']],
  },
];

function HomeCapabilities() {
  return <section id="capacidades" className="section services" aria-labelledby="capabilities-title">
    <div className="shell">
      <p className="eyebrow section-label">CAPACIDADES</p>
      <div className="section-intro">
        <h2 id="capabilities-title">Design, código<br />e operação<span>.</span></h2>
        <p>Da presença digital às rotinas de negócio, combinamos experiência visual, engenharia e integrações.</p>
      </div>
      <div className="service-grid capability-grid">{capabilities.map(capability => <article className="service" key={capability.title}>
        <div className="service-top"><svg aria-hidden="true"><use href={`#i-${capability.icon}`} /></svg></div>
        <h3>{capability.title}</h3>
        <p>{capability.description}</p>
        <ul>{capability.items.map(item => <li key={item}>{item}</li>)}</ul>
        <div className="capability-links">{capability.links.map(([label, href]) => <a className="text-link light" key={href} href={href}>{label} <svg aria-hidden="true"><use href="#i-up" /></svg></a>)}</div>
      </article>)}</div>
      <nav className="capability-paths" aria-label="Explorar aplicações">
        {solutions.map(solution => <a className="text-link" key={solution.slug} href={`/solucoes/${solution.slug}/`}>{solution.label} <svg aria-hidden="true"><use href="#i-up" /></svg></a>)}
      </nav>
    </div>
  </section>;
}

function HomeProjectDialogs() {
  return (<>
<dialog id="case-dialog" className="case-dialog" aria-labelledby="case-title">
    <div className="case-content">
      <button className="case-close" type="button" aria-label="Fechar projeto"><svg><use href="#i-close"></use></svg></button>
      <div id="case-cover"></div>
      <div className="case-copy">
        <p className="eyebrow" id="case-sector"></p>
        <h2 id="case-title"></h2>
        <p id="case-intro" className="case-intro"></p>
        <div className="case-detail"><div><h3>O objetivo</h3><p id="case-objective"></p></div><div><h3>A abordagem</h3><p id="case-approach"></p></div></div>
        <div id="case-extra"></div>
        <p id="case-private" className="private-notice" hidden>Projeto particular, sem acesso público. A ficha e as capturas apresentam o funcionamento sem abrir o sistema ou seus canais privados.</p>
        <div className="case-footer"><a className="button button-dark" id="case-url" target="_blank" rel="noopener noreferrer">Visitar site <svg><use href="#i-up"></use></svg></a><span id="case-domain"></span></div>
      </div>
    </div>
  </dialog>
<dialog id="image-dialog" className="image-dialog" aria-labelledby="image-title">
    <div className="image-dialog-heading"><h2 id="image-title">Captura do projeto</h2><button type="button" className="image-close" aria-label="Fechar imagem"><svg><use href="#i-close"></use></svg></button></div>
    <p>Captura autêntica de projeto particular. Sem link de acesso público.</p>
    <div className="image-scroll"><img id="image-expanded" alt="" /></div>
  </dialog>
  </>);
}

export function HomePage() {
  return <>
    <main id="conteudo" className="portfolio-home">
      <HomeHero />
      <HomeProjects />
      <HomeCapabilities />
    </main>
    <HomeProjectDialogs />
  </>;
}
