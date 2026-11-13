import {ProjectCard, GuideCards} from './projects';
import {projects} from '../lib/content.mjs';

function HomeHero() {
  return (
<section className="hero" aria-labelledby="hero-title">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="eyebrow hero-label"><i></i> ESTÚDIO DE TECNOLOGIA <span></span> BRASIL</p>
          <h1 id="hero-title">Sites para ser<br />encontrado<span className="lime">.</span><br /><em>Tecnologia para<br />ir além<span>.</span></em></h1>
          <p className="hero-description">Criamos sites profissionais para pequenos negócios e prestadores de serviços. Quando a rotina pede mais, conectamos sistemas, automações e inteligência artificial.</p>
          <div className="hero-actions">
            <a className="button button-lime" href="#projetos">Explorar projetos <svg><use href="#i-down"></use></svg></a>
            <a className="text-link light" href="#contato">Quero um orçamento <svg><use href="#i-up"></use></svg></a>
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
      <div className="shell hero-footer"><span><i></i> DE JUIZ DE FORA PARA TODO O BRASIL</span><a href="#projetos">01 / PROJETOS SELECIONADOS <svg><use href="#i-down"></use></svg></a></div>
    </section>
  );
}

function HomeNeeds() {
  return (
<section id="necessidades" className="needs" aria-labelledby="needs-title">
      <div className="shell">
        <div className="needs-heading"><p className="eyebrow">POR ONDE COMEÇAR</p><h2 id="needs-title">O que você quer resolver?</h2></div>
        <div className="needs-grid">
          <a href="/solucoes/apresentar-meu-negocio/"><span>01</span><strong>Apresentar meu negócio</strong><svg><use href="#i-up"></use></svg></a>
          <a href="/solucoes/organizar-pedidos-e-informacoes/"><span>02</span><strong>Organizar pedidos e operação</strong><svg><use href="#i-up"></use></svg></a>
          <a href="/solucoes/reduzir-tarefas-repetitivas/"><span>03</span><strong>Reduzir tarefas repetitivas</strong><svg><use href="#i-up"></use></svg></a>
          <a href="#contato" data-interest="Quero ajuda para definir"><span>04</span><strong>Ainda preciso de ajuda para definir</strong><svg><use href="#i-up"></use></svg></a>
        </div>
      </div>
    </section>
  );
}

function HomeProjects() {
  return (
<section id="projetos" className="section projects">
      <div className="shell">
        <p className="eyebrow section-label"><span>01</span> / PORTFÓLIO</p>
        <div className="section-intro">
          <h2>Projetos<br />em campo<span>.</span></h2>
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
          <p className="project-count" id="project-count" aria-live="polite">{`4 de ${projects.length} projetos`}</p>
        </div>
        <div className="project-grid" id="project-grid">{projects.slice(0, 4).map(project => <ProjectCard key={project.id} project={project} modal />)}</div>
        <p className="card-summary" id="project-empty" hidden>Nenhum projeto disponível nesta categoria. Experimente outro filtro.</p>
        <div className="show-more-wrap" data-home-controls="" hidden><button type="button" className="button button-outline" id="show-more">Ver todos os projetos <svg><use href="#i-down"></use></svg></button></div>
        <p className="portfolio-all"><a className="text-link" href="/projetos/">Conheça todos os projetos e seus cases →</a></p>
      </div>
    </section>
  );
}

function HomeAutomation() {
  return (
<section id="automacoes" className="section automation" aria-labelledby="automation-title" hidden={!projects.some(project => ["garimpbot", "argosbase"].includes(project.id))}>
      <div className="shell">
        <p className="eyebrow section-label"><span>02</span> / AUTOMAÇÕES &amp; IA APLICADA</p>
        <div className="section-intro">
          <h2 id="automation-title">Menos repetição.<br />Mais possibilidade<span>.</span></h2>
          <p>Acompanhar informações, preparar publicações ou organizar pedidos pode tomar tempo. Estes projetos mostram como a tecnologia pode apoiar essas rotinas.</p>
        </div>
        <p className="private-notice">Projetos particulares, sem acesso público. As capturas demonstram os sistemas reais; você pode ampliá-las para ver os detalhes.</p>
        <article className="feature-case garimp-feature" data-project-feature="garimpbot" aria-labelledby="garimp-title" hidden={!projects.some(project => project.id === "garimpbot")}>
          <div className="feature-heading">
            <div><p className="eyebrow">CURADORIA + CONTEÚDO COMERCIAL</p><h3 id="garimp-title">GarimpBot<span>.</span></h3></div>
            <span className="maturity">Solução demonstrável</span>
          </div>
          <div className="feature-columns">
            <div className="feature-description">
              <h4>Menos etapas manuais entre a escolha do produto e a publicação.</h4>
              <p>O GarimpBot seleciona produtos da Amazon Brasil, confere os dados e prepara a publicação. A IA cria e avalia a headline; a integração com o WhatsApp entrega a mensagem.</p>
              <p>A curadoria combina categorias, scoring comercial e memória do que já foi publicado. Preço, estoque, imagem e link são conferidos antes do envio.</p>
              <div className="feature-tags"><span>Curadoria de produtos</span><span>Conteúdo com IA</span><span>WhatsApp</span></div>
              <button className="text-link" type="button" data-project="garimpbot" aria-haspopup="dialog">Conhecer o sistema <svg><use href="#i-up"></use></svg></button>
            </div>
            <div className="evidence-gallery product-evidence">
              <figure><button type="button" className="evidence-button" data-image="/assets/garimpbot-fone.webp" aria-label="Ampliar captura ↗ — publicação de fones do GarimpBot" aria-haspopup="dialog"><img src="/assets/garimpbot-fone.webp" width="246" height="480" loading="lazy" decoding="async" alt="Publicação real de fones com a headline O TREINO MUDA A ESCOLHA DO FONE" /><span>Ampliar captura ↗</span></button><figcaption>O produto inspira o contexto de uso.</figcaption></figure>
              <figure><button type="button" className="evidence-button" data-image="/assets/garimpbot-relogio.webp" aria-label="Ampliar captura ↗ — publicação de relógio do GarimpBot" aria-haspopup="dialog"><img src="/assets/garimpbot-relogio.webp" width="246" height="530" loading="lazy" decoding="async" alt="Publicação real de relógio GMT com a headline VIAGENS PEDEM MAIS QUE HORA LOCAL" /><span>Ampliar captura ↗</span></button><figcaption>A função GMT orienta a mensagem.</figcaption></figure>
            </div>
          </div>
          <div className="editorial-process">
            <h4>Como a IA chega à headline</h4>
            <ol>
              <li><span>01</span><strong>Entende o produto</strong><p>Descrição, categoria e características verificadas formam o contexto.</p></li>
              <li><span>02</span><strong>Cria alternativas</strong><p>Um modelo de linguagem explora diferentes maneiras de comunicar o produto.</p></li>
              <li><span>03</span><strong>Confere e avalia</strong><p>Regras locais e um segundo modelo revisam fatos, clareza, naturalidade e repetição.</p></li>
              <li><span>04</span><strong>Escolhe uma opção</strong><p>A avaliação orienta a seleção. Violações factuais ou estruturais são eliminatórias.</p></li>
              <li><span>05</span><strong>Publica no canal</strong><p>A headline acompanha imagem, dados do produto e link no WhatsApp.</p></li>
            </ol>
            <details><summary>Modelos, avaliação e fallback controlado</summary><p>A implementação atual usa GPT-5.6 Terra com raciocínio xhigh para gerar até três candidatas estruturadas e GPT-5.6 Sol com raciocínio high para edição e avaliação independente. A revisão considera fidelidade, relevância, força comunicativa, naturalidade, originalidade, consistência e similaridade com o histórico. A nota é consultiva; as validações factuais e estruturais são obrigatórias.</p><p>Em certas falhas técnicas ou rejeições apenas subjetivas do editor, uma candidata Terra aprovada nas validações locais pode ser utilizada. Rejeições factuais ou estruturais bloqueiam esse caminho; falhas de rede do editor aguardam nova tentativa. O Telegram é um painel administrativo opcional, separado da distribuição editorial no WhatsApp pela Evolution API.</p></details>
          </div>
          <p className="application-note"><strong>Possibilidades para outros negócios:</strong> curadoria de catálogos, produção de conteúdo comercial, operação de afiliados e integração entre sistemas e canais, com validações de qualidade.</p>
        </article>
        <article className="feature-case argos-feature" data-project-feature="argosbase" aria-labelledby="argos-title" hidden={!projects.some(project => project.id === "argosbase")}>
          <div className="feature-heading">
            <div><p className="eyebrow">MONITORAMENTO + INTELIGÊNCIA DE MERCADO</p><h3 id="argos-title">Argos.base<span>.</span></h3></div>
            <span className="maturity">Solução demonstrável</span>
          </div>
          <div className="feature-columns">
            <div className="feature-description">
              <h4>Acompanhar sinais do mercado de forma simples para você.</h4>
              <p>O Argos.base coleta indicadores, mantém o histórico e identifica mudanças relevantes. A IA interpreta as evidências, e o Telegram recebe análises diárias e relatórios periódicos.</p>
              <p>A watchlist documentada acompanha 23 termos no Brasil e nas 27 UFs. Gráficos e PDFs são produzidos por código; orçamento de APIs e recuperação de entregas fazem parte da operação.</p>
              <div className="data-flow" aria-label="Fluxo do Argos.base"><span>Dados</span><b aria-hidden="true">→</b><span>Processamento</span><b aria-hidden="true">→</b><span>Análise por IA</span><b aria-hidden="true">→</b><span>Relatório</span><b aria-hidden="true">→</b><span>Telegram</span></div>
              <details><summary>Como são produzidas as entregas</summary><p>A DataForSEO fornece indicadores relativos, persistidos em SQLite. GPT-5.6 Terra interpreta o digest diário, entregue em texto. GPT-5.6 Sol participa dos fechamentos periódicos em PDF. Séries e cálculos são processados antes da interpretação por IA, com registros para retomar entregas e evitar duplicidade.</p></details>
              <button className="text-link" type="button" data-project="argosbase" aria-haspopup="dialog">Conhecer o sistema <svg><use href="#i-up"></use></svg></button>
            </div>
            <div className="evidence-gallery argos-evidence">
              <figure className="report-evidence"><button type="button" className="evidence-button" data-image="/assets/argos-relatorio.webp" aria-label="Ampliar captura ↗ — análise e relatório do Argos.base no Telegram" aria-haspopup="dialog"><img src="/assets/argos-relatorio.webp" width="608" height="725" loading="lazy" decoding="async" alt="Telegram com análise real do Argos.base e arquivo do relatório semanal em PDF" /><span>Ampliar captura ↗</span></button><figcaption>Entrega real: análise em mensagem e relatório semanal.</figcaption></figure>
              <figure className="identity-evidence"><button type="button" className="evidence-button" data-image="/assets/argos-identidade.webp" aria-label="Ampliar ↗ — identidade do grupo Argos.base" aria-haspopup="dialog"><img src="/assets/argos-identidade.webp" width="445" height="466" loading="lazy" decoding="async" alt="Identidade do grupo particular Argos Gestão de Tráfego" /><span>Ampliar ↗</span></button></figure>
            </div>
          </div>
          <p className="application-note"><strong>Possibilidades para outros negócios:</strong> monitoramento de mercados, inteligência competitiva, alertas e relatórios executivos recorrentes. Os indicadores são relativos; não representam volume absoluto nem garantia de vendas.</p>
        </article>
        <div className="automation-footer"><p>Também desenvolvemos acompanhamento de pedidos, infraestrutura de dados e plataformas em evolução. Cada ficha informa o estágio do projeto.</p><a className="text-link" href="#projetos" data-explore="automacao">Explorar outros sistemas <svg><use href="#i-up"></use></svg></a></div>
      </div>
    </section>
  );
}

function HomeServices() {
  return (
<section id="servicos" className="section services">
      <div className="shell">
        <p className="eyebrow section-label"><span>03</span> / SERVIÇOS</p>
        <div className="section-intro">
          <h2>Do primeiro clique<br />à rotina da empresa<span>.</span></h2>
          <p>Comece com a solução que seu negócio precisa agora. Cada frente pode virar um projeto independente.</p>
        </div>
        <div className="service-grid">
          <article className="service service-primary">
            <div className="service-top"><svg><use href="#i-site"></use></svg><span>01 / PRESENÇA</span></div>
            <h3>Sites &amp;<br />presença digital</h3>
            <p>Mostre o que você faz, ajude o cliente a encontrar seu negócio e facilite o primeiro contato.</p>
            <ul><li>Sites profissionais para prestadores de serviços</li><li>Páginas de venda e campanhas</li><li>SEO técnico e otimização de Perfil da Empresa no Google</li></ul>
            <a href="#contato" className="text-link" data-interest="Site profissional">Quero um site <svg><use href="#i-up"></use></svg></a>
          <p className="service-detail"><a href="/servicos/criacao-de-sites/">Conhecer o serviço →</a></p>
          </article>
          <article className="service">
            <div className="service-top"><svg><use href="#i-ops"></use></svg><span>02 / OPERAÇÃO</span></div>
            <h3>Sistemas &amp;<br />plataformas</h3>
            <p>Organize as informações e etapas que sua equipe precisa acompanhar todos os dias.</p>
            <ul><li>Aplicações e ferramentas sob medida</li><li>Painéis administrativos e bancos de dados</li><li>Catálogos, pedidos e fluxos internos</li></ul>
            <a href="#contato" className="text-link light" data-interest="Sistema ou plataforma">Quero organizar minha operação <svg><use href="#i-up"></use></svg></a>
          <p className="service-detail"><a href="/servicos/sistemas-sob-medida/">Conhecer o serviço →</a></p>
          </article>
          <article className="service">
            <div className="service-top"><svg><use href="#i-integration"></use></svg><span>03 / INTEGRAÇÕES</span></div>
            <h3>Automações &amp;<br />integrações</h3>
            <p>Conecte ferramentas que sua empresa já usa e reduza tarefas manuais onde fizer sentido.</p>
            <ul><li>Bots para WhatsApp e Telegram</li><li>Notificações e relatórios recorrentes</li><li>APIs, webhooks e fluxos comerciais</li></ul>
            <a href="#contato" className="text-link light" data-interest="Automação ou integração">Quero automatizar um processo <svg><use href="#i-up"></use></svg></a>
          <p className="service-detail"><a href="/servicos/automacoes/">Conhecer o serviço →</a></p>
          </article>
                  <article className="service">
            <div className="service-top"><svg><use href="#i-integration"></use></svg><span>04 / INTELIGÊNCIA</span></div>
            <h3>Inteligência<br />artificial aplicada</h3>
            <p>Use IA em etapas bem definidas, com dados de origem e critérios de qualidade para o seu contexto.</p>
            <ul><li>Análise e interpretação de dados</li><li>Produção editorial e classificação</li><li>Fluxos de avaliação de qualidade</li></ul>
            <a href="#contato" className="text-link light" data-interest="Inteligência artificial aplicada">Conversar sobre IA <svg><use href="#i-up"></use></svg></a>
          <p className="service-detail"><a href="/servicos/inteligencia-artificial/">Conhecer o serviço →</a></p>
          </article>
        </div>
        <p className="service-scope"><a href="/servicos/landing-pages/">Conheça também o serviço de landing pages e páginas de venda →</a></p>
        <p className="service-scope">Soluções sob demanda: escopo, integrações e viabilidade são definidos para cada negócio.</p>
        <div className="sectors">
          <h3>Por tipo de negócio</h3>
          <div className="sector-grid">
            <div><strong>Prestadores de serviços</strong><p>Do pedido de orçamento ao agendamento e acompanhamento do serviço.</p></div>
            <div><strong>Comércio</strong><p>Da consulta ao catálogo até a encomenda, reserva ou pedido.</p></div>
            <div><strong>Alimentação</strong><p>Do cardápio digital ao pedido direto para retirada ou entrega.</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HomeAbout() {
  return (
<section id="sobre" className="section about">
      <div className="shell">
        <p className="eyebrow section-label"><span>04</span> / QUEM SOMOS</p>
        <div className="about-grid">
          <div>
            <h2>Design e código.<br />Na mesma conversa<span>.</span></h2>
            <p className="about-lead">A Pense Diferente é um estúdio de tecnologia de Juiz de Fora, com atendimento remoto para todo o Brasil.</p>
            <p>Projetamos sites, plataformas, automações e aplicações de IA para pequenos negócios e prestadores de serviços. O trabalho começa entendendo como o cliente chega até você e o que precisa acontecer depois. A partir daí, definimos o que vale construir e como entregar.</p>
            <a className="text-link" href="#contato">Vamos falar do seu negócio <svg><use href="#i-up"></use></svg></a>
          </div>
          <div className="process">
            <h3>Como trabalhamos</h3>
            <ol>
              <li><span>01</span><div><strong>Entender o negócio</strong><p>Mapeamos público, objetivo e o caminho que seu cliente percorre hoje.</p></div></li>
              <li><span>02</span><div><strong>Definir e aprovar</strong><p>Combinamos escopo, prazo e custos. Você revisa a proposta visual antes da implementação.</p></div></li>
              <li><span>03</span><div><strong>Construir e entregar</strong><p>Implementamos, testamos o fluxo e combinamos como o projeto será mantido.</p></div></li>
            </ol>
          </div>
        </div>

      </div>
    </section>
  );
}

function HomeContact() {
  return (
<section id="contato" className="section contact">
      <div className="shell">
        <p className="eyebrow section-label"><span>05</span> / CONTATO</p>
        <div className="contact-grid">
          <div className="contact-copy">
            <h2>O que você <br />quer tirar<br />do papel<span>?</span></h2>
            <p>Conte o que seu negócio faz e o que você quer resolver. Vamos analisar sua solicitação e conversar sobre suas necessidades, sem compromisso. Quando houver informações suficientes, podemos definir o escopo e preparar uma proposta.</p>
            <div className="contact-note"><i></i> Atendimento remoto em todo o Brasil</div>
            <a className="contact-email" href="mailto:contato@pensediferente.tec.br">contato@pensediferente.tec.br</a>
          </div>
          <form className="contact-form" id="brief-form" data-clarity-mask="true" action="/api/contato.php" method="post">
            <h3>Conte sobre seu projeto</h3>
            <p className="form-intro">Não precisa chegar com uma solução pronta. Conte o que acontece hoje e o que gostaria de melhorar.</p>
            <label htmlFor="nome">Seu nome</label>
            <input id="nome" name="nome" required minLength="2" maxLength="100" autoComplete="name" placeholder="Como podemos chamar você?" />
            <label htmlFor="email">E-mail</label>
            <input id="email" name="email" type="email" required maxLength="254" autoComplete="email" inputMode="email" placeholder="voce@exemplo.com.br" />
            <label htmlFor="telefone">Telefone / WhatsApp <span>(opcional)</span></label>
            <input id="telefone" name="telefone" type="tel" maxLength="30" autoComplete="tel" inputMode="tel" placeholder="DDD + número" />
            <label htmlFor="interesse">O que você procura?</label>
            <select id="interesse" name="interesse" required>
              <option value="">Selecione uma opção</option><option>Site profissional</option><option>Página de venda</option><option>Perfil da Empresa no Google</option><option>Sistema ou plataforma</option><option>Automação ou integração</option><option>Inteligência artificial aplicada</option><option>Quero ajuda para definir</option>
            </select>
            <label htmlFor="mensagem">O que você quer resolver?</label>
            <textarea id="mensagem" name="mensagem" rows="4" minLength="10" maxLength="3000" required placeholder="Conte sobre seu negócio e o que precisa construir ou melhorar."></textarea>
            <div className="honeypot" aria-hidden="true"><label htmlFor="website">Deixe este campo vazio</label><input id="website" name="website" tabIndex="-1" autoComplete="off" /></div>
            <div className="contact-security" id="contact-security" hidden>
              <p className="security-label">Verificação de segurança</p>
              <div id="turnstile-widget"></div>
              <p className="form-note" id="security-status" role="status" aria-live="polite"></p>
              <button type="button" className="text-link light security-retry" id="security-retry" hidden>Tentar verificação novamente</button>
            </div>
            <p className="form-note">Usaremos seus dados para responder à solicitação. <a href="/privacidade.html">Leia a política de privacidade.</a></p>
            <button className="button button-lime" type="submit" id="brief-submit" disabled>Enviar solicitação <svg><use href="#i-up"></use></svg></button>
            <p className="form-note" id="form-note">Se preferir, escreva diretamente para <a href="mailto:contato@pensediferente.tec.br">nosso e-mail</a>.</p>
            <p id="brief-status" role="status" aria-live="polite" tabIndex="-1"></p>
            <noscript><p className="form-note">Para usar o formulário, ative o JavaScript ou envie seu projeto para <a href="mailto:contato@pensediferente.tec.br">contato@pensediferente.tec.br</a>.</p></noscript>
          </form>
        </div>
      </div>
    </section>
  );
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
        <div id="case-conversation" className="case-explanation" hidden><p id="case-closing"></p><a className="button button-lime" id="case-contact" href="#contato"></a></div>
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

function HomeGuides() {
  return <section className="section home-guides" aria-labelledby="guides-title"><div className="shell"><p className="eyebrow section-label">ANTES DE CONTRATAR</p><div className="section-intro"><h2 id="guides-title">Decida com<br />mais clareza<span>.</span></h2><p>Do formato da página às informações para uma proposta.</p></div><GuideCards /><p className="portfolio-all"><a className="text-link" href="/guias/">Explorar os guias →</a></p></div></section>;
}

export function HomePage() {
  return <>
    <main id="conteudo">
      <HomeHero />
      <HomeNeeds />
      <HomeProjects />
      <HomeAutomation />
      <HomeServices />
      <HomeGuides />
      <HomeAbout />
      <HomeContact />
    </main>
    <HomeProjectDialogs />
  </>;
}
