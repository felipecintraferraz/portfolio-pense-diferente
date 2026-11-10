# Pense Diferente · site institucional

**Formulário ativo em produção:** envio SMTP e recebimento em `contato@pensediferente.tec.br` confirmados em 2026-11-05, com teste de duplicidade aprovado. Evidência: [formulario-producao.json](revisao/expansao/formulario-producao.json).

HTML, CSS, JavaScript e um endpoint PHP com SMTP autenticado. A identidade usa Manrope/Space Grotesk locais, fundos pretos com acentos verde-lima, capa animada, navegação desktop após a marca à esquerda, CTA à direita e menu móvel. A geração estática usa Node sem dependências, apenas durante desenvolvimento/publicação; não há servidor Node em produção.

## Desenvolvimento

```sh
node scripts/build-site.mjs
python3 scripts/seo-check.py
php -S 127.0.0.1:8081 -t dist
```

Acesse `http://127.0.0.1:8081`. Python `http.server` também serve a parte visual, mas não executa o formulário. Sem configuração SMTP, o envio fica desabilitado com uma explicação e o e-mail institucional continua disponível.

## Fonte e SEO

Edite `site/home.html` para a home, `site/privacidade.html` para o texto da política, `site/content.mjs` para serviços, cases e guias e `scripts/build-site.mjs` para templates, metadados, sitemap e regras Apache. Os HTMLs de `dist/`, a cópia `404.html` da raiz, sitemap, robots e as duas `.htaccess` são gerados: regenere antes de publicar. O catálogo `dist/projetos.js`, CSS, assets, JavaScript e backend PHP continuam sendo fontes manuais. `site/generated.json` controla apenas as saídas geradas e suas datas editoriais. Não atualize datas artificialmente.

As 25 páginas indexáveis incluem cinco serviços, 13 cases, dois guias e seus índices, além de home e privacidade. O índice de projetos funciona sem JavaScript. A home mantém filtros e modais com links reais para os cases. O deploy regenera e verifica os arquivos antes de enviar. Plano, matriz, mensuração e evidências: [docs/seo/plano-seo.md](docs/seo/plano-seo.md), [mapa-de-paginas.csv](docs/seo/mapa-de-paginas.csv), [medicao.md](docs/seo/medicao.md) e [validacao.md](docs/seo/validacao.md).

O tracker próprio conta comportamento agregado sem cookies de analytics ou identificadores de visitantes. O painel `/metricas/` exige senha; configure com `php scripts/setup-metrics.php`. O acesso fica apenas em `.private/metricas-acesso.txt`; o deploy instala a configuração inicial fora da pasta pública e preserva credenciais existentes. Não publique esse arquivo. A política permite desativação e documenta retenção e limites de interpretação. Sucesso de contato é contado no backend após nova aceitação SMTP, sem armazenar os campos em métricas. Testes: `python3 tests/metrics_integration.py` e `scripts/metrics-browser-qa.cjs` com API interceptada.

A faixa inferior **Cookies e privacidade** ocupa toda a largura sem bloquear o conteúdo e centraliza as autorizações: estatísticas e contexto do atendimento começam desligados. Pode ser reaberto no rodapé; fechar sem escolher adia na mesma aba. O formulário funciona com todos os opcionais recusados. Google Analytics e Clarity estão preparados para receber IDs públicos no `.env`, conforme `.env.example`; sem IDs, não são carregados nem exibidos como opções. Refaça o build após configurar. Fontes, migração, política, ativação dos fornecedores e testes: [cookies e privacidade](docs/cookies-e-privacidade.md).

A hospedagem mantém o certificado ativo; o HTTPS é forçado pelas regras do projeto, com a opção duplicada da Hostinger desligada. O painel também possui um redirect exato de `/dist` para a raiz para contornar a normalização do LiteSpeed. Não reative a regra duplicada sem repetir a matriz HTTP. O cache externo da Cloudflare é uma configuração separada.

`php -S` serve as páginas para desenvolvimento, mas não reproduz `.htaccess`. Use o teste Apache documentado para validar redirects, bloqueios e 404. `python3 scripts/seo-http-check.py` verifica todas as páginas em produção sem enviar formulários.

| Arquivo | Papel |
| --- | --- |
| `dist/index.html` | Página institucional, demonstrações de IA, serviços, contato e dialogs |
| `dist/styles.css` | Design system aprovado, capas, evidências e responsividade |
| `dist/projetos.js` | Oito projetos web e seis sistemas, estágio, capacidades e limites |
| `dist/site.js` | Filtros, fichas, galerias, menu e envio assíncrono do formulário |
| `dist/api/contato.php`, `contact-app.php`, `turnstile.php` | Validação, sessão/CSRF, Turnstile, limites, idempotência e PHPMailer |
| `server/composer.json`, `composer.lock` | Dependência SMTP fixa; vendor instalado fora da pasta pública |
| `server/contact-config.example.php` | Exemplo sem segredos, para configurar somente fora da raiz pública |
| `.htaccess` | Roteamento na raiz da implantação Git existente, HTTPS e proteção de metadados |
| `dist/.htaccess` | Configuração para eventual publicação direta do conteúdo de dist |
| `dist/privacidade.html`, `robots.txt`, `sitemap.xml` | Privacidade, indexação e URLs canônicas |
| `scripts/`, `tests/` | Deploy e testes repetíveis, sem dependências de navegador no frontend |

## Conteúdo e maturidade

Os oito projetos web permanecem cadastrados; a Rota do Faturamento está temporariamente oculta. Linave apresenta a competência em saúde de forma ampla, mantendo a descrição factual da especialidade na ficha. Filtros incluem sites, páginas de venda, plataformas/sistemas, automações e IA. O portfólio começa com quatro sites e permite abrir os 13 projetos visíveis, entre 14 cadastrados.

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

Cada registro de `dist/projetos.js` tem a flag `visible`. Use `visible: false` para ocultar e `visible: true` para reativar. O projeto, seus textos, imagens e endereço permanecem no repositório. Registros futuros sem a flag são visíveis por padrão.

A Rota do Faturamento (`id: "rota"`) está com `visible: false`. Para reativar, basta mudar essa flag para `true` e publicar. O mesmo controle se aplica a todos os projetos existentes e futuros. Filtros, contadores, expansão e abertura de fichas consideram somente os registros visíveis.

Destaques editoriais também respeitam a flag. Ao criar um destaque em HTML, marque seu contêiner com `data-project-feature="id-do-projeto"` e `hidden`; o JavaScript exibe o bloco apenas quando esse projeto estiver visível. O build usa a mesma flag para gerar cards, destaques, índice e páginas dos cases; sem JavaScript, os projetos visíveis continuam acessíveis por links reais. Após mudar uma flag, execute `node scripts/build-site.mjs` e publique os arquivos gerados.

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
# Em outro terminal, mantenha o site disponível (PHP não é necessário nesta suíte):
python3 -m http.server 8081 --bind 127.0.0.1 --directory dist
# Com o servidor ativo:
npm run test:e2e
# Interface interativa opcional:
npm run test:e2e:open
```

`cypress/e2e/project-modal.cy.js` lê o catálogo real, expande a lista e valida todos os projetos visíveis em desktop e celular. Confere fechamento pelo ícone X no topo e pelo botão após rolar a ficha, além do retorno de foco ao card, sem forçar cliques. Novos projetos visíveis entram automaticamente na suíte; projetos ocultos permanecem excluídos. A API de contato é simulada, sem SMTP ou Turnstile externos. Para outro servidor, use `npm run test:e2e -- --config baseUrl=http://127.0.0.1:8082`.

Os testes SMTP utilizam PHP real, PHPMailer, SQLite e um servidor TLS local, com dados sintéticos, sem e-mails externos. `PD_BASE_URL` permite validar a produção e `PD_AXE_PATH` permite adicionar axe-core. As dependências Cypress ficam fora de `dist/` e não fazem parte do frontend publicado.

Deploy autorizado por SSH: `scripts/deploy.sh`. O script confirma o diretório, faz backup remoto verificável, prepara a release, instala vendor privado, valida PHP e transfere somente a aplicação, sem `--delete`. A `.htaccess` entra por último, por rename. O checkout Git e os arquivos estranhos ao projeto são preservados. A integração GitHub existente também é preservada.

Restauração, configuração e evidências ficam em [docs/publicacao.md](docs/publicacao.md) e [revisao/expansao/README.md](revisao/expansao/README.md). O funcionamento real do formulário e qualquer pendência de autenticação devem ser confirmados nesses relatórios; os testes locais não constituem evidência de entrega no provedor real.

As fontes locais Manrope e Space Grotesk mantêm suas licenças SIL OFL em `dist/assets/`.

## Documentação do projeto

O [índice em `docs/`](docs/README.md) reúne contexto, funcionalidades, arquitetura, contrato da API, manutenção e validação. Os problemas potenciais e riscos de operação estão em [um documento separado](docs/problemas-potenciais.md), com evidências e ações sugeridas.
