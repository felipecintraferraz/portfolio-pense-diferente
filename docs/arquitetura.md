# Arquitetura e dados

Atualizado em 13 de novembro de 2026 para a migração local Next.js + React. Os registros de produção citados continuam referentes às verificações originais.

## Modelo de aplicação

O frontend usa **Next.js 16 e React 19**, com App Router e `output: 'export'`. As rotas de `app/` renderizam componentes JSX e são geradas estaticamente durante a build. Layout, CSS, textos, assets, URLs públicas e interações foram preservados. As páginas repetidas usam modelos compartilhados para serviços, cases e guias; cabeçalho, rodapé, breadcrumbs, capas, cards e chamadas para contato também são componentes.

`public/` contém os estilos, assets e scripts progressivos; `site/` contém os dados editoriais. `out/` é a exportação do Next, e `dist/` recebe a aplicação pronta para a hospedagem existente, com PHP e regras Apache. Essas saídas são geradas, não fontes de edição. O backend PHP de contato e métricas permanece em `server/api/`, fora de `public/`, e é copiado somente após a exportação. A hospedagem não precisa executar Node.js.

Não há login de clientes ou execução dos sistemas demonstrados neste site. O painel de métricas tem proteção própria por senha. As referências a IA descrevem os projetos do portfólio; o site não chama modelos de IA para tratar solicitações comerciais.
O backend exige PHP >= 8.2, conforme o manifesto Composer, e utiliza PHPMailer fixado em **7.1.1** pelo lockfile. O código também depende de OpenSSL, mbstring, sessão e PDO/SQLite. A documentação operacional registra PHP 8.3.36 no ambiente publicado; esse ambiente não foi consultado novamente nesta análise.

```text
portfolio-pense-diferente/
├── app/                         Rotas App Router e metadados
│   ├── page.jsx                 Home
│   ├── servicos/                Índice e páginas por slug
│   ├── projetos/                Índice e cases por slug
│   ├── guias/                   Índice e artigos por slug
│   └── privacidade.html/        URL pública de privacidade preservada
├── components/                  JSX da home, modelos internos e componentes comuns
├── lib/                         Acesso ao conteúdo e helpers de metadados
├── site/
│   ├── content.mjs              Serviços, notas dos cases, guias e datas editoriais
│   ├── projects.mjs             Catálogo de projetos e visibilidade
│   └── generated.json           Manifesto gerado da publicação
├── public/
│   ├── styles.css               Design e responsividade preservados
│   ├── assets/                  WebP, SVG, imagem social e fontes locais
│   ├── site.js / internal.js    Interações progressivas preservadas
│   └── projetos.js              Catálogo clássico gerado para essas interações
├── server/
│   ├── api/                     Fonte PHP de contato, segurança e métricas
│   ├── composer.json / composer.lock
│   └── contact-config.example.php
├── scripts/                     Desenvolvimento, build, exportação, verificação e deploy
├── dist/                        Publicação gerada: HTML, _next, assets, PHP e .htaccess
├── out/                         Exportação Next gerada
├── tests/ / cypress/             Integração PHP e verificações de interface
├── revisao/                     Capturas e relatórios históricos
└── docs/
```

Configuração real, biblioteca instalada e estado SQLite ficam fora da raiz pública em produção. Não estão versionados. A pasta `server/vendor/`, quando instalada localmente, é usada pelos testes e pelo script de publicação; ela não integra o frontend.

## Fluxo entre componentes

```mermaid
flowchart TD
    D[site: conteúdo e projetos] --> R[app + componentes React]
    R --> N[Next build: exportação estática]
    N --> X[out + preparação de dist]
    X --> H[HTML, CSS, assets e bundles Next]
    H --> J[Runtime cliente após hidratação]
    J --> P[Filtros, fichas e galeria]
    J --> G[GET api/contato.php: sessão e token]
    G --> F[Formulário habilitado]
    F --> A[POST JSON com CSRF e UUID]
    A --> B[PHP: validações e Turnstile]
    B --> Q[SQLite privado: limites e deduplicação]
    Q --> M[PHPMailer e SMTP autenticado]
    M --> E[E-mail institucional]
```

A conexão SMTP é feita pelo PHP. O navegador nunca recebe credenciais nem conversa com o SMTP. Os links de portfólio levam a sites externos; os casos particulares utilizam capturas locais e não expõem acesso aos seus serviços, repositórios ou canais.

## Inicialização e estado do frontend

As páginas e seus cards iniciais são renderizados pelo React na build, portanto o conteúdo e os links continuam disponíveis sem JavaScript. Um componente cliente inicializa os scripts progressivos somente após a hidratação. Na home, `projetos.js` precede `site.js`; nas páginas internas, `internal.js` cuida do menu, filtros do índice e ampliação de capturas. O gerenciador de privacidade precede os recursos de medição.

Os links de navegação continuam como `<a>` com carregamento completo da página, preservando a reinicialização dos scripts que capturam o DOM e o canonical. Adotar navegação cliente com `next/link` exigiria adaptar o ciclo de vida dessas interações. Não inicialize os mesmos scripts antes da hidratação nem altere sua ordem isoladamente.

A inicialização renderiza o portfólio, registra filtros/fichas, navegação, atalhos e galeria, configura o formulário e observa a entrada de seções. A preparação do contato é adiada até o formulário chegar a 400 px da área visível, usando `IntersectionObserver`; sem essa API, o GET é iniciado imediatamente. Esse adiamento evita criar antecipadamente a sessão de contato.

| Estado | Uso |
| --- | --- |
| `currentFilter`, inicialmente `todos` | Seleção entre o catálogo inteiro e categorias |
| `expanded`, inicialmente `false` | Limita “Todos” a quatro cartões até a expansão; não é revertido ao trocar filtros |
| `lastCaseTrigger` / `lastImageTrigger` | Retorno de foco ao fechar a ficha ou a imagem |
| `sending` | Evita submissões simultâneas pela interface |
| `contactToken` | CSRF obtido por GET; mantido em memória |
| `requestId` / `lastPayload` | UUID v4 reutilizado para retentativas do mesmo payload na página |

Filtros, expansão, fichas e estado de envio permanecem em memória e reiniciam ao recarregar a página. As escolhas de privacidade usam localStorage, e o contexto opcional do atendimento usa sessionStorage conforme a política. O cookie de sessão é emitido pelo servidor para proteção do formulário.

`renderProjects()` substitui o HTML do grid, aplica filtro, contador e `aria-pressed`. A filtragem considera `categories`, quando presente, ou o único `category`. Os filtros específicos mostram todos os resultados; a expansão atua apenas em “Todos”. O texto do botão usa o tamanho real do catálogo.

As fichas são preenchidas em um único `<dialog>`; um segundo diálogo amplia imagens, inclusive sobre a ficha. Eventos de projeto e imagem são delegados no documento, permitindo abrir fichas pelos destaques e pelo grid. O código inclui retorno de foco, fechamento por botão/Escape/alvo externo e controle de Tab dentro dos diálogos.

## Contrato do catálogo editorial

`site/projects.mjs` exporta o catálogo como módulo, incluindo o export padrão `projectData` e o helper `getVisibleProjects`. A preparação gera `public/projetos.js` para o script clássico existente. A ordem dos projetos visíveis determina os quatro primeiros cartões e a numeração das capas. Os dados são carregados integralmente no navegador; não há paginação remota.

| Campos | Contrato e função |
| --- | --- |
| `id` | String única, usada em `data-project` e `.visual-{id}` |
| `visible` | `false` oculta cards, destaques e geração do case; ausente ou `true` mantém o projeto visível |
| `category` | Categoria principal: `institucional`, `vendas`, `plataforma`, `automacao` ou `ia` |
| `categories` | Array opcional; substitui a categoria simples na filtragem, permitindo sobreposição |
| `sector`, `title`, `domain`, `summary` | Rótulos, nome, domínio/fluxo visual e resumo |
| `objective`, `approach` | Textos principais da ficha |
| `url` | URL HTTPS dos oito sites públicos; ausente nos particulares |
| `private` | Marca os sistemas sem acesso público e oculta o link de visita |
| `maturity` | Explicita estágio dos particulares; não equivale a homologação global |
| `details` | Array opcional de pares `[título, texto]`, renderizado após objetivo/abordagem |
| `gallery` | Array opcional de `{src, width, height, alt, caption}` para capturas ampliáveis |
| `flow` | Sequência de etapas para a capa técnica quando não existe imagem |
| `cover.kicker`, `cover.line`, `cover.caption` | Texto da composição visual |
| `cover.image`, `cover.alt` | Imagem local e descrição; opcionais nas capas técnicas com `flow` |

Há 14 IDs cadastrados: oito projetos web e seis sistemas particulares. A Rota do Faturamento está oculta, deixando 13 projetos visíveis. A soma das categorias pode superar o total porque há projetos em mais de uma categoria. As contagens da interface consideram somente os visíveis.

O endereço de contato e o destinatário SMTP continuam definidos nos componentes e na configuração privada do backend. Alterar textos do catálogo não reconfigura o envio.

## Contratos da interface

Os elementos de ligação incluem:

- Portfólio: `project-grid`, `project-count`, `show-more`, `[data-filter]` e `[data-explore]`.
- Projetos: `[data-project]`, `case-dialog`, `.case-close`, os campos `case-*`, `case-private` e `case-extra`.
- Capturas: `[data-image]`, `image-dialog`, `.image-close`, `image-expanded` e `image-title`.
- Navegação: `.menu-toggle`, `menu`, `.header-inner` e `.is-open`.
- Serviços: `[data-interest]` com valor correspondente a uma opção de `interesse`.
- Contato: `brief-form`, `brief-submit`, `brief-status`, `form-note` e os campos nome/e-mail/telefone/interesse/mensagem/website.

Renomear IDs, classes ou atributos exige revisar o JavaScript e as regras CSS. Os ícones são símbolos SVG embutidos e referenciados por fragmentos, sem biblioteca externa.

## Backend, estado e fronteiras de confiança

O entrypoint define `PD_CONTACT_ENTRY`, desativa exibição de erros e inclui `contact-app.php`. A aplicação impede acesso direto à implementação sem essa constante. Configuração é carregada de `PD_PRIVATE_DIR` ou da pasta `.private` calculada a partir de `DOCUMENT_ROOT`. O protocolo detalhado está em [API de contato](api-contato.md).

O GET confere os requisitos de configuração, origem e HTTPS e prepara a sessão/token. Essa prontidão é estrutural: não testa autenticação SMTP a cada GET. O POST valida sessão, token, JSON, campos, honeypot e UUID, antes de consultar o estado privado.

SQLite contém `attempts` (HMAC do IP e horário) e `submissions` (UUID, HMAC do conteúdo, HMAC do IP, estado e horário). Não guarda os campos da mensagem. Limites, deduplicação e reserva do envio são transacionais; o envio SMTP ocorre depois do commit, sem manter a transação aberta durante a rede. A limpeza é oportunista em novos POSTs que chegam a essa fase: uma hora para tentativas e 24 horas para submissões.

Os estados são `pending`, `sent`, `failed` e `uncertain`. Falhas anteriores à fase DATA podem permitir retentativa; resultados pendentes/incertos bloqueiam reenvio automático. A confirmação da interface indica aceitação pelo serviço de e-mail, sem comprovar leitura ou chegada à caixa de entrada. A mensagem fica na caixa institucional para atendimento conforme a política publicada.

O catálogo, detalhes e galerias são tratados como conteúdo editorial confiável. As páginas estáticas são construídas em JSX; os scripts progressivos preservados também usam esses dados para preencher fichas e atualizar o grid. Campos enviados pelo visitante não percorrem essa renderização: vão por JSON ao PHP e compõem e-mail de texto simples com remetente configurado, destinatário fixo e Reply-To validado. Uma futura origem editorial externa exige rever essa fronteira de confiança.

## Layout, SEO e privacidade

A identidade usa Manrope e Space Grotesk locais, variáveis CSS e capas compostas com CSS/texto/imagens. Há adaptações em 1100, 820, 640 e 360 px, além de regras adicionais para galerias, quatro serviços e navegação. `prefers-reduced-motion` desativa animações/transições/rolagem suave. Fontes WOFF2 incluem termos SIL OFL; imagens são locais, com carregamento lazy quando indicado.

O HTML fornece idioma, link de salto, labels, foco visível, filtros pressionáveis, regiões de status e títulos dos diálogos. Esses mecanismos e os relatórios automatizados não substituem avaliação manual de acessibilidade.

Cada página pública mantém canonical, Open Graph, imagem social, Twitter Card e JSON-LD. As rotas, sitemap, robots e datas editoriais são derivados do conteúdo compartilhado. `site/generated.json` registra a saída e apoia as verificações de SEO.

A etapa de exportação gera as duas `.htaccess`, permite os assets `/_next/` e calcula os hashes CSP dos scripts inline gerados, incluindo dados estruturados e scripts do Next. Mudanças no conteúdo exigem nova build, sem edição manual desses hashes. Google Analytics e Clarity dependem dos IDs públicos configurados no build e da autorização correspondente; sem IDs, permanecem ausentes. SMTP, segredos do Turnstile, vendor e estado SQLite continuam fora da pasta pública.

## Implantação

`npm run build` prepara a publicação estática e os arquivos PHP. `npm run preview` e `npm start` servem `dist/` com PHP em `127.0.0.1:8081`; `next start` não se aplica a esta exportação. A migração foi realizada localmente, sem nova implantação remota.

A arquitetura documentada mantém o checkout na raiz `public_html` e serve URLs públicas sem `/dist/` por regras da `.htaccess` raiz. Diretórios como docs, revisão, scripts, testes e metadados ficam bloqueados; desafios ACME são permitidos de forma específica. `dist/.htaccess` cobre o layout alternativo com publicação direta e o tratamento de caminhos legados. O comportamento depende do servidor Apache/LiteSpeed e não é reproduzido pelo servidor PHP de desenvolvimento.

O deploy SSH faz backup de `public_html`, prepara release, transfere vendor privado, valida sintaxe PHP, aplica arquivos por rsync e troca `.htaccess` por último. Não executa os sistemas demonstrados. O processo preserva o checkout e arquivos alheios; suas limitações de atomicidade, limpeza e rollback de dependências estão em [Problemas potenciais](problemas-potenciais.md). Detalhes específicos e restauração estão em [Publicação e restauração](publicacao.md).
