# Pense Diferente · site institucional

**Formulário ativo em produção:** envio SMTP e recebimento em `contato@pensediferente.tec.br` confirmados em 2026-11-05, com teste de duplicidade aprovado. Evidência: [formulario-producao.json](revisao/expansao/formulario-producao.json).

Next.js 16 + React 19 com App Router e exportação estática, mantendo o backend PHP com SMTP autenticado. A identidade visual foi preservada: Manrope/Space Grotesk locais, fundos pretos com acentos verde-lima, capa animada, navegação desktop após a marca à esquerda, CTA à direita e menu móvel. Node.js é necessário no desenvolvimento e na build; a publicação estática continua compatível com a hospedagem PHP existente, sem servidor Node em produção.

A versão principal reúne os textos e a apresentação personalizados com o formulário de contato. As chamadas dos cases, serviços e soluções abrem o formulário com o assunto selecionado. O envio mantém sessão/CSRF, Turnstile, prevenção de duplicidade e preservação do preenchimento em caso de falha. O contexto de navegação continua opcional e depende de consentimento próprio.

## Desenvolvimento

Requisitos: Node.js 22 ou superior e PHP >= 8.2. Instale as dependências e inicie o ambiente:

```sh
npm ci
npm run dev
```

Acesse `http://localhost:3000`. O comando inicia o Next e um servidor PHP em `127.0.0.1:8082`, com proxy das requisições `/api/` para manter a mesma origem no navegador. `PD_PHP_ORIGIN` permite usar outro backend PHP. Sem configuração SMTP, o envio fica desabilitado com uma explicação e o e-mail institucional continua disponível.

Alterações no catálogo, nos textos editoriais e no `.env` regeneram os dados públicos e reiniciam o Next para manter o HTML e as interações sincronizados.

Para conferir a aplicação exportada, incluindo o PHP:

```sh
npm run build
npm run test:seo
npm run preview
```

Acesse `http://127.0.0.1:8081`. `npm start` também executa essa prévia. Não use `next start`: o projeto usa `output: 'export'`. O servidor PHP local não reproduz as regras Apache/LiteSpeed de `.htaccess`.

## Fonte e SEO

As rotas ficam em `app/`, a estrutura visual em `components/` e o conteúdo editável em `site/`. Os componentes leem os dados por `lib/content.mjs`; o adaptador em `lib/content-source.mjs` seleciona a fonte local ou externa. `public/styles.css`, `public/assets/` e os scripts progressivos cuidam da apresentação e das interações.

### Onde editar o conteúdo

| Arquivo | Conteúdo |
| --- | --- |
| `site/home.mjs` | Hero, introduções, chamadas e textos específicos da home |
| `site/capabilities.mjs` | Os quatro cards de serviços da home (`capabilities`) |
| `site/contact.mjs` | Textos, rótulos e mensagens do formulário de contato |
| `site/projects.mjs` | Cases, capas, links, ordem e visibilidade |
| `site/case-notes.mjs` | Decisões, tecnologias, estágio e limites dos cases |
| `site/services.mjs` | Páginas de serviços e perguntas frequentes |
| `site/articles.mjs` | Guias e artigos |
| `site/solutions.mjs` | Páginas de soluções e seus exemplos |
| `site/interface.mjs` | Rótulos compartilhados, filtros, legendas e textos dos diálogos |
| `site/navigation.mjs` | Marca, menu, links e rodapé |
| `site/privacy.mjs` | Política e textos das preferências de privacidade |
| `site/pages.mjs` | Títulos e descrições das páginas e textos de metadados |
| `site/settings.mjs`, `site/media.mjs` | Configurações públicas, idioma e referências de mídia |

Os arquivos exportam objetos e listas JavaScript sem JSX. `site/index.mjs` reúne esses dados; `site/content.mjs` mantém apenas exports de compatibilidade. Para trocar um texto, edite o módulo correspondente e execute `npm run build`. Durante `npm run dev`, alterações nos módulos de `site/` são aplicadas automaticamente. Não edite `site/generated.json`, `site/.cache/`, `public/interface-content.js` ou outros arquivos gerados.

### Conteúdo de um arquivo externo ou CMS

Sem configuração, o site usa os módulos locais. Para usar JSON externo, defina **uma** das opções no ambiente ou no `.env`:

```dotenv
PD_CONTENT_FILE=/caminho/para/conteudo.json
# Alternativa: endpoint HTTP(S) que devolva JSON.
# PD_CONTENT_URL=https://seu-cms.example/conteudo.json
```

O JSON pode conter apenas os campos que você quer substituir. Objetos são combinados com a fonte local; listas são substituídas inteiras. Exemplo:

```json
{
  "home": {
    "hero": {
      "description": "O novo texto de apresentação do seu negócio."
    }
  },
  "ui": {
    "projects": {
      "fullCaseLink": "Conheça este projeto →"
    }
  }
}
```

Para obter o formato completo, execute `npm run content:export -- /tmp/conteudo.json`. A fonte externa é consultada uma vez na preparação do build/dev, validada e salva em um snapshot local ignorado pelo Git. HTML, metadados e scripts usam esse mesmo conteúdo. A publicação continua estática: mudanças no CMS exigem novo build e publicação. No desenvolvimento, alterações no arquivo JSON configurado também reiniciam a prévia automaticamente. Erros na fonte interrompem a geração, sem publicar silenciosamente conteúdo antigo.

Valide o adaptador com `npm run test:content`. Os rótulos das opções do formulário podem mudar; seus valores seguem o contrato de `lib/contact-contract.mjs` e do backend PHP. Interesses inválidos em chamadas de projetos, serviços ou soluções interrompem o build.

`npm run build` executa o Next, gera `out/` e prepara `dist/` com os arquivos estáticos, backend PHP, sitemap, robots, 404 e regras Apache. A API tem fonte em `server/api/`; ela é copiada após a exportação e não fica em `public/`, evitando servir código PHP como asset no Next. `public/projetos.js` é gerado a partir do catálogo. Os HTMLs, `.htaccess`, `404.html` da raiz e `site/generated.json` também são saídas geradas: não os edite manualmente. `scripts/build-site.mjs` coordena a build, sem templates HTML. As datas editoriais continuam explícitas no conteúdo; não as atualize artificialmente.

As saídas do build são ignoradas pelo Git. A publicação a partir de um checkout deve executar `npm ci` e `npm run build` no destino ou transferir a exportação completa gerada localmente, incluindo `dist/_next/` e as `.htaccess`. O deploy SSH já regenera e transfere a exportação completa.

Os scripts de interação são inicializados por um componente cliente após a hidratação do React. A navegação usa links `<a>` completos para preservar a inicialização e o comportamento atuais em cada página.

As 30 páginas indexáveis incluem três soluções, cinco serviços, 15 cases, dois guias e seus índices, além de home e privacidade. Os três primeiros itens de “O que você quer resolver?” abrem páginas próprias; o quarto leva ao contato com ajuda para definir. Origem e manutenção: [fluxos de necessidades](docs/fluxos-necessidades.md). O índice de projetos funciona sem JavaScript. A home mantém filtros e modais com links reais para os cases. O deploy regenera e verifica os arquivos antes de enviar. Plano, matriz, mensuração e evidências: [docs/seo/plano-seo.md](docs/seo/plano-seo.md), [mapa-de-paginas.csv](docs/seo/mapa-de-paginas.csv), [medicao.md](docs/seo/medicao.md) e [validacao.md](docs/seo/validacao.md).

O tracker próprio conta comportamento agregado sem cookies de analytics ou identificadores de visitantes. O painel `/metricas/` exige senha; configure com `php scripts/setup-metrics.php`. O acesso fica apenas em `.private/metricas-acesso.txt`; o deploy instala a configuração inicial fora da pasta pública e preserva credenciais existentes. Não publique esse arquivo. A política permite desativação e documenta retenção e limites de interpretação. Sucesso de contato é contado no backend após nova aceitação SMTP, sem armazenar os campos em métricas. Testes: `python3 tests/metrics_integration.py` e `scripts/metrics-browser-qa.cjs` com API interceptada.

O popup **Cookies e privacidade** centraliza as autorizações: estatísticas e contexto do atendimento começam desligados. Pode ser reaberto no rodapé; fechar sem escolher adia na mesma aba. O formulário funciona com todos os opcionais recusados. Google Analytics e Clarity estão preparados para receber IDs públicos no `.env`, conforme `.env.example`; sem IDs, não são carregados nem exibidos como opções. Refaça o build após configurar. Fontes, migração, política, ativação dos fornecedores e testes: [cookies e privacidade](docs/cookies-e-privacidade.md).

A hospedagem mantém o certificado ativo; o HTTPS é forçado pelas regras do projeto, com a opção duplicada da Hostinger desligada. O painel também possui um redirect exato de `/dist` para a raiz para contornar a normalização do LiteSpeed. Não reative a regra duplicada sem repetir a matriz HTTP. O cache externo da Cloudflare é uma configuração separada.

`php -S` serve as páginas para desenvolvimento, mas não reproduz `.htaccess`. Use o teste Apache documentado para validar redirects, bloqueios e 404. `python3 scripts/seo-http-check.py` verifica todas as páginas em produção sem enviar formulários.

| Arquivo ou diretório | Papel |
| --- | --- |
| `app/` | Rotas Next, metadados e geração das páginas estáticas |
| `components/` | Componentes React da home, modelos internos, projetos, navegação e privacidade |
| `site/*.mjs` | Conteúdo editorial por área; `index.mjs` reúne a fonte local e `content.mjs` mantém compatibilidade |
| `lib/content-source.mjs`, `lib/content.mjs` | Seleção e validação da fonte de conteúdo; interface de leitura para páginas e scripts |
| `public/styles.css`, `public/assets/` | Design system aprovado, imagens, fontes e marca |
| `public/site.js`, `public/internal.js` | Filtros, fichas, galerias e menu |
| `public/contact.js`, `components/contact-section.jsx` | Formulário e envio assíncrono, com segurança e mensagens vindas do conteúdo |
| `server/api/` | Validação, sessão/CSRF, Turnstile, métricas, limites, idempotência e envio PHP |
| `server/composer.json`, `composer.lock` | Dependência SMTP fixa; vendor instalado fora da pasta pública |
| `server/contact-config.example.php` | Exemplo sem segredos, para configurar somente fora da raiz pública |
| `scripts/build-site.mjs`, `scripts/export-site.mjs` | Build Next e preparação da publicação estática/PHP |
| `dist/`, `out/`, `site/generated.json` | Saídas da build e manifesto das páginas geradas |
| `.htaccess`, `dist/.htaccess` | Roteamento, HTTPS, CSP e proteções geradas para os layouts existentes |
| `scripts/`, `tests/`, `cypress/` | Verificações e procedimentos de publicação |

## Conteúdo e maturidade

Os dez projetos web permanecem cadastrados: os oito anteriores e as duas novas propostas institucionais. A Rota do Faturamento está temporariamente oculta. Linave apresenta a competência em saúde de forma ampla, mantendo a descrição factual da especialidade na ficha. Filtros incluem sites, páginas de venda, plataformas/sistemas, automações e IA. O portfólio começa com quatro sites e permite abrir os 15 projetos visíveis, entre 16 cadastrados.

Em 14/11/2026, foram incluídos os cases da **Fundação Ricardo Moysés Jr.** (`fundacao-rmj`) e do **Centro Educacional Ricardo Moysés Jr.** (`centro-educacional-rmj`). Cada case apresenta o site antigo, a nova proposta e a etapa de CMS prevista. Na Fundação, o painel já possui uma demonstração no navegador, com dados em `localStorage`, sem backend ou autenticação real; sua implementação para produção permanece futura. No Centro Educacional, o CMS é uma etapa futura, ainda sem painel implementado. As imagens são fotografias institucionais convertidas em WebP, não capturas dos sites. Fontes e limites estão no [apêndice de 14/11/2026](docs/diagnostico-e-fontes.md#inclusão-da-fundação-e-do-centro-educacional--2026-11-14). Esta inclusão foi preparada localmente, sem deploy.

Em **15/11/2026**, foram preservadas quatro versões das **páginas iniciais**: o site em uso e a nova proposta de cada instituição. Os cases e suas fichas oferecem “Abrir o antes salvo” e “Abrir o depois salvo”. As cópias em `public/versoes/` mantêm estilos, imagens e fontes locais, com data e navegação entre as versões; links do site original, scripts, rastreadores e formulários ficam desativados. O [manifesto](public/versoes/manifest.json) registra origens, revisões das propostas e hashes. Os originais estão em ZIPs em `revisao/antes-depois/2026-11-15/`, fora da publicação. As quatro versões não entram no sitemap nem nas métricas de páginas e usam `noindex,nofollow`. Não houve deploy. O procedimento e a validação estão no [registro de preservação](docs/diagnostico-e-fontes.md#preservação-das-versões-antes-e-depois--2026-11-15).

GarimpBot e Argos.base possuem demonstrações próprias e as quatro capturas reais fornecidas pelo proprietário. As imagens podem ser ampliadas, inclusive dentro das fichas. Não há links para os sistemas ou canais particulares: a ausência de acesso público é explicada na página e nas fichas.

- **Demonstráveis:** GarimpBot, Argos.base.
- **Funcionalidades implementadas:** AdCombo Sales Bot.
- **Núcleo implementado e validado:** IDEIABASE Data Gateway; expansão de fontes condicionada a gates.
- **Em validação progressiva:** GATC Intelligence; amostras reais validadas, teto e etapas opcionais com limites explícitos.
- **Em desenvolvimento:** Argos Platform; núcleo existente separado da evolução multiusuário.
- Sistemas Modulares não aparece porque o repositório está vazio.

A geração atual do GarimpBot permite **até três** candidatas, confirmadas no código vigente, em vez das cinco mencionadas no escopo inicial. GPT-5.6 Terra/xhigh gera e GPT-5.6 Sol/high edita e avalia. Fatos e estrutura são obrigatórios; a pontuação editorial é consultiva e o fallback tem condições restritas. Detalhes e versões de origem: [docs/diagnostico-e-fontes.md](docs/diagnostico-e-fontes.md).

Não há estatísticas de faturamento, conversão, depoimentos fictícios, número de WhatsApp inventado nem razão social presumida. O rodapé usa “© 2026 Pense Diferente. Todos os direitos reservados.”

## Ocultar e reativar projetos

Cada registro de `site/projects.mjs` tem a flag `visible`. Use `visible: false` para ocultar e `visible: true` para reativar. O projeto, seus textos, imagens e endereço permanecem no repositório. Registros futuros sem a flag são visíveis por padrão.

A Rota do Faturamento (`id: "rota"`) está com `visible: false`. Para reativar, basta mudar essa flag para `true` e publicar. O mesmo controle se aplica a todos os projetos existentes e futuros. Filtros, contadores, expansão e abertura de fichas consideram somente os registros visíveis.

Destaques editoriais também respeitam a flag. Ao criar um destaque em JSX, marque seu contêiner com `data-project-feature="id-do-projeto"` e condicione `hidden` à visibilidade do projeto, como em `components/home-page.jsx`. O build usa a mesma flag para gerar cards, destaques, índice e páginas dos cases; sem JavaScript, os projetos visíveis continuam acessíveis por links reais. Após mudar uma flag, execute `npm run build` e publique os arquivos gerados.

É um controle editorial de exibição, não uma restrição de acesso aos dados no arquivo JavaScript. Após alterar a flag, faça commit e publique a versão atualizada.

## Formulário

Nome, e-mail, telefone opcional, serviço e descrição. `GET /api/contato.php` inicia uma sessão protegida e fornece token CSRF somente quando o SMTP está configurado. `POST` valida JSON, origem, campos e identificador; envia por SMTP com TLS, remetente autorizado e `Reply-To` do interessado. O destino é fixo: `contato@pensediferente.tec.br`.

PHPMailer 7.1.1 é instalado pelo Composer. Credenciais, biblioteca e SQLite de proteção ficam em `DOMAIN_ROOT/.private/`, fora de `public_html`. O site não armazena texto de mensagens no banco. Limites: cinco tentativas/IP/hora e 60 globais/hora; honeypot; verificação de tempo; limite de corpo; hashes HMAC; deduplicação por solicitação e conteúdo durante 24h; estados incertos impedem reenvio automático. A interface conserva os dados em falhas e informa apenas aceitação pelo SMTP, sem prometer leitura ou entrega à caixa de entrada.

Veja [docs/contato-e-operacao.md](docs/contato-e-operacao.md). O provedor do domínio é **Purelymail**, confirmado por DNS; não usar credenciais presumidas da Hostinger. Nunca commitar `.private`, `.env`, vendor, tokens ou backups.

## Turnstile e configuração privada

O arquivo `env` fornecido foi movido para `.private/turnstile.env`, com permissão 0600. Ele contém `TURNSTILE_SITE_KEY` e `TURNSTILE_SECRET_KEY`, fica fora do Git e é instalado fora de `public_html`. O exemplo versionado sem valores é `server/turnstile.env.example`. Nunca envie o arquivo real para uma pasta pública.

O widget carrega quando o visitante se aproxima do contato. A interface trata expiração e falha de carregamento com retentativa e preservação de campos. Em produção, o servidor exige verificação do token pela Cloudflare, do domínio e da ação `contact` antes do SMTP. Erros do provedor não liberam envio. Uma nova verificação preserva o identificador da solicitação comercial; reenvios já confirmados não exigem consumir o token outra vez nem duplicam e-mail.

Todas as seções, cards e fichas usam fundos pretos; as capturas reais continuam como evidência do conteúdo dos sistemas.

Relatório da integração e do tema preto: [docs/turnstile-e-tema-preto.md](docs/turnstile-e-tema-preto.md).

## Testes e publicação

```sh
composer install --working-dir=server --no-dev --prefer-dist
python3 tests/contact_integration.py
php tests/turnstile.php
# Playwright deve estar instalado fora do frontend:
PD_PLAYWRIGHT_MODULE=/caminho/@playwright/test node scripts/browser-qa.cjs
```

O teste Cypress requer Node.js 22, 24 ou 26+ e usa apenas dependências de desenvolvimento:

```sh
npm ci
npm run build
npm run test:seo
npm run test:privacy
# Em outro terminal, mantenha a exportação disponível:
npm run preview
# Com o servidor ativo:
npm run test:e2e
# Interface interativa opcional:
npm run test:e2e:open
```

`cypress/e2e/project-modal.cy.js` lê o catálogo real, expande a lista e valida todos os projetos visíveis em desktop e celular. Confere fechamento pelo ícone X no topo e pelo botão após rolar a ficha, além do retorno de foco ao card, sem forçar cliques. Novos projetos visíveis entram automaticamente na suíte; projetos ocultos permanecem excluídos. A API de contato é simulada, sem SMTP ou Turnstile externos. Para outro servidor, use `npm run test:e2e -- --config baseUrl=http://127.0.0.1:8082`.

Os testes SMTP utilizam PHP real, PHPMailer, SQLite e um servidor TLS local, com dados sintéticos, sem e-mails externos. `PD_BASE_URL` permite validar a produção e `PD_AXE_PATH` permite adicionar axe-core. As dependências Cypress ficam fora de `dist/` e não fazem parte do frontend publicado.

A migração para Next/React foi preparada localmente, sem implantação remota. O procedimento de deploy SSH existente fica em `scripts/deploy.sh` e deve ser executado em uma publicação solicitada. O script confirma o diretório, faz backup remoto verificável, prepara a release, instala vendor privado, valida PHP e transfere somente a aplicação, sem `--delete`. A `.htaccess` entra por último, por rename. O checkout Git e os arquivos estranhos ao projeto são preservados. A integração GitHub existente também é preservada.

Restauração, configuração e evidências ficam em [docs/publicacao.md](docs/publicacao.md) e [revisao/expansao/README.md](revisao/expansao/README.md). O funcionamento real do formulário e qualquer pendência de autenticação devem ser confirmados nesses relatórios; os testes locais não constituem evidência de entrega no provedor real.

As fontes locais Manrope e Space Grotesk mantêm suas licenças SIL OFL em `public/assets/`, copiadas para a exportação.

## Documentação do projeto

O [índice em `docs/`](docs/README.md) reúne contexto, funcionalidades, arquitetura, contrato da API, manutenção e validação. Os problemas potenciais e riscos de operação estão em [um documento separado](docs/problemas-potenciais.md), com evidências e ações sugeridas.
