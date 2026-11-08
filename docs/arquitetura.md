# Arquitetura e dados

Referência: commit `d506e55`, analisado em 5 de novembro de 2026.

## Modelo de aplicação

O frontend é uma página institucional em HTML, CSS e JavaScript, sem framework, módulos ES, gerenciador de pacotes ou build. `dist/` contém os arquivos editáveis e publicáveis. Existe ainda uma página de privacidade e um backend PHP para contato. Não há login de clientes, painel administrativo, execução dos sistemas demonstrados ou integração de IA em tempo de execução neste site.

O backend exige PHP >= 8.2, conforme o manifesto Composer, e utiliza PHPMailer fixado em **7.1.1** pelo lockfile. O código também depende de OpenSSL, mbstring, sessão e PDO/SQLite. A documentação operacional registra PHP 8.3.36 no ambiente publicado; esse ambiente não foi consultado novamente nesta análise.

```text
portfolio-pense-diferente/
├── .htaccess                    Roteamento/proteções da implantação na raiz Git
├── README.md
├── dist/                        Aplicação pública
│   ├── index.html               Seções, demonstrações, formulário e dois diálogos
│   ├── privacidade.html         Política e explicação do fluxo de dados
│   ├── styles.css               Layout, identidade, galerias e movimento
│   ├── projetos.js              Catálogo editorial e configuração legada
│   ├── site.js                  Interface e comunicação com a API
│   ├── .htaccess                Regras para layout com raiz direta em dist
│   ├── robots.txt / sitemap.xml
│   ├── api/contato.php          Entrypoint HTTP
│   ├── api/contact-app.php      Validação, estado e envio SMTP
│   └── assets/                 WebP, marca SVG, imagem social e fontes locais
├── server/
│   ├── composer.json / composer.lock
│   └── contact-config.example.php
├── scripts/                     Verificação em navegador e deploy SSH
├── tests/                       Integração com PHP/SMTP sintético local
├── revisao/                     Capturas e relatórios de duas rodadas
└── docs/
```

Configuração real, biblioteca instalada e estado SQLite ficam fora da raiz pública em produção. Não estão versionados. A pasta `server/vendor/`, quando instalada localmente, é usada pelos testes e pelo script de publicação; ela não integra o frontend.

## Fluxo entre componentes

```mermaid
flowchart TD
    H[index.html] --> C[styles.css e assets locais]
    H --> D[projetos.js: catálogo editorial]
    D --> J[site.js]
    J --> P[Filtros, fichas e galeria]
    J --> G[GET api/contato.php: sessão e token]
    G --> F[Formulário habilitado]
    F --> A[POST JSON com CSRF e UUID]
    A --> B[contact-app.php: validações]
    B --> Q[SQLite privado: limites e deduplicação]
    Q --> M[PHPMailer e SMTP autenticado]
    M --> E[E-mail institucional]
```

A conexão SMTP é feita pelo PHP. O navegador nunca recebe credenciais nem conversa com o SMTP. Os links de portfólio levam a sites externos; os casos particulares utilizam capturas locais e não expõem acesso aos seus serviços, repositórios ou canais.

## Inicialização e estado do frontend

O HTML carrega `projetos.js` antes de `site.js`, ambos scripts clássicos com `defer`. A ordem permite que `site.js` use `projectData` depois de o HTML estar disponível. Trocar a ordem ou converter isoladamente um arquivo em módulo quebra esse contrato.

A inicialização renderiza o portfólio, registra filtros/fichas, navegação, atalhos e galeria, configura o formulário e observa a entrada de seções. A preparação do contato é adiada até o formulário chegar a 400 px da área visível, usando `IntersectionObserver`; sem essa API, o GET é iniciado imediatamente. Esse adiamento evita criar antecipadamente a sessão de contato.

| Estado | Uso |
| --- | --- |
| `currentFilter`, inicialmente `todos` | Seleção entre o catálogo inteiro e categorias |
| `expanded`, inicialmente `false` | Limita “Todos” a quatro cartões até a expansão; não é revertido ao trocar filtros |
| `lastCaseTrigger` / `lastImageTrigger` | Retorno de foco ao fechar a ficha ou a imagem |
| `sending` | Evita submissões simultâneas pela interface |
| `contactToken` | CSRF obtido por GET; mantido em memória |
| `requestId` / `lastPayload` | UUID v4 reutilizado para retentativas do mesmo payload na página |

Não há persistência desse estado em URL, localStorage ou sessionStorage. O cookie de sessão é emitido pelo servidor para proteção do formulário. Recarregar a página reinicia o estado do JavaScript.

`renderProjects()` substitui o HTML do grid, aplica filtro, contador e `aria-pressed`. A filtragem considera `categories`, quando presente, ou o único `category`. Os filtros específicos mostram todos os resultados; a expansão atua apenas em “Todos”. O texto do botão usa o tamanho real do catálogo.

As fichas são preenchidas em um único `<dialog>`; um segundo diálogo amplia imagens, inclusive sobre a ficha. Eventos de projeto e imagem são delegados no documento, permitindo abrir fichas pelos destaques e pelo grid. O código inclui retorno de foco, fechamento por botão/Escape/alvo externo e controle de Tab dentro dos diálogos.

## Contrato do catálogo editorial

`projectData` começa com oito sites e recebe seis registros particulares por `push`. Sua ordem determina os quatro primeiros cartões e a numeração das capas. Os dados são carregados integralmente no navegador; não há paginação remota.

| Campos | Contrato e função |
| --- | --- |
| `id` | String única, usada em `data-project` e `.visual-{id}` |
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

Há 14 IDs únicos: oito públicos e seis particulares. Os resultados por filtro são 2 institucionais, 4 vendas, 4 plataformas/sistemas, 4 automações e 3 IA. A soma supera 14 porque GarimpBot, Argos.base e GATC pertencem a duas categorias.

`siteConfig` ainda declara `email`, `whatsapp` e `testimonials`, mas **não é consumido pelo `site.js` atual**. Alterar esses valores não altera os links, o destinatário SMTP ou o formulário. O contato está no HTML e no backend; o placeholder de depoimentos foi removido. Esse resíduo é um cuidado de manutenção, não um modo ativo de briefing local/WhatsApp.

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

O catálogo, detalhes e galerias são tratados como conteúdo editorial confiável e interpolados em HTML. Campos enviados pelo visitante não percorrem essa renderização: vão por JSON ao PHP e compõem e-mail de texto simples com remetente configurado, destinatário fixo e Reply-To validado. Uma futura origem editorial externa exige rever essa fronteira de confiança.

## Layout, SEO e privacidade

A identidade usa Manrope e Space Grotesk locais, variáveis CSS e capas compostas com CSS/texto/imagens. Há adaptações em 1100, 820, 640 e 360 px, além de regras adicionais para galerias, quatro serviços e navegação. `prefers-reduced-motion` desativa animações/transições/rolagem suave. Fontes WOFF2 incluem termos SIL OFL; imagens são locais, com carregamento lazy quando indicado.

O HTML fornece idioma, link de salto, labels, foco visível, filtros pressionáveis, regiões de status e títulos dos diálogos. Esses mecanismos e os relatórios automatizados não substituem avaliação manual de acessibilidade.

A página pública contém canonical, Open Graph, imagem social, Twitter Card, JSON-LD, `index,follow`, sitemap e robots. As duas `.htaccess` incluem um hash CSP do JSON-LD; editar esse script exige atualizar ambos os hashes. A política limita scripts/conexões à própria origem e evita liberar analytics injetado na borda. O código não integra rastreadores ou serviços externos de IA.

## Implantação

A arquitetura documentada mantém o checkout na raiz `public_html` e serve URLs públicas sem `/dist/` por regras da `.htaccess` raiz. Diretórios como docs, revisão, scripts, testes e metadados ficam bloqueados; desafios ACME são permitidos de forma específica. `dist/.htaccess` cobre o layout alternativo com publicação direta e o tratamento de caminhos legados. O comportamento depende do servidor Apache/LiteSpeed e não é reproduzido pelo servidor PHP de desenvolvimento.

O deploy SSH faz backup de `public_html`, prepara release, transfere vendor privado, valida sintaxe PHP, aplica arquivos por rsync e troca `.htaccess` por último. Não executa os sistemas demonstrados. O processo preserva o checkout e arquivos alheios; suas limitações de atomicidade, limpeza e rollback de dependências estão em [Problemas potenciais](problemas-potenciais.md). Detalhes específicos e restauração estão em [Publicação e restauração](publicacao.md).
