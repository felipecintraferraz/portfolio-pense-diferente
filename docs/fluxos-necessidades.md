# Fluxos de “O que você quer resolver?”

Recuperados em 13/11/2026 a partir de `origin/experimento/next-react`, commit `168f8d4` de 10/11/2026. Esse commit não faz parte da ancestralidade da branch `convert-to-next`: as páginas continuavam no Git, mas a migração atual partiu da linha `main` sem incorporá-las. Os quatro cards locais apontavam para `#contato`.

| Item da home | Destino | Assunto sugerido no contato |
| --- | --- | --- |
| Apresentar meu negócio | `/solucoes/apresentar-meu-negocio/` | Site profissional; CTA secundário para Página de venda |
| Organizar pedidos e operação | `/solucoes/organizar-pedidos-e-informacoes/` | Sistema ou plataforma |
| Reduzir tarefas repetitivas | `/solucoes/reduzir-tarefas-repetitivas/` | Automação ou integração |
| Ainda preciso de ajuda para definir | `#contato` | Quero ajuda para definir |

O quarto item já era contato direto no fluxo original. As três páginas recuperam os textos e exemplos da branch, links para os cases, navegação entre necessidades e retorno a `/#necessidades`. O assunto do formulário continua editável; navegar não envia a solicitação.

## Manutenção

- `site/solutions.mjs`: textos, slugs, exemplos e assuntos de contato recuperados do original.
- `components/solution-page.jsx`: apresentação compartilhada, com capas atuais e exemplos filtrados pelo catálogo visível.
- `app/solucoes/[slug]/page.jsx`: rotas estáticas e metadados na arquitetura atual.
- `lib/content.mjs`: metadados e registro das páginas; sitemap, allowlist do contexto de contato, roteamento Apache e CSP são derivados desse registro no build.
- `components/home-page.jsx` e `public/styles.css`: destinos e apresentação responsiva.
- `cypress/e2e/needs-journeys.cy.js`: regressão de navegação, cases, CTAs, teclado e formulário em 1440, 390 e 320 px, com API de contato simulada.

Foi feita a adaptação dos fluxos, sem importar integralmente a outra branch. A privacidade e o backend da migração atual foram preservados. A recuperação é local e não inclui publicação.

## Validação local

- `npm run build`: três rotas de soluções exportadas, total de 28 páginas indexáveis.
- `npm run test:seo`: 2540 verificações aprovadas, incluindo links, âncoras, canonical, sitemap, páginas alcançáveis e CSP.
- Cypress em Firefox: 67 testes aprovados nas suítes de jornadas, contato e páginas Next; três capturas opcionais da suíte geral ficaram desativadas. Os 18 testes de jornadas passaram em 1440, 390 e 320 px, com capturas próprias geradas e revisão visual de desktop e celular.
- APIs de contato simuladas; nenhum formulário enviado. Produção não foi alterada.

No ambiente do IDE, a variável herdada `ELECTRON_RUN_AS_NODE` impedia a inicialização do Cypress. Comando usado:

```sh
env -u ELECTRON_RUN_AS_NODE node_modules/.bin/cypress run --browser firefox --spec cypress/e2e/needs-journeys.cy.js,cypress/e2e/project-contact.cy.js,cypress/e2e/next-pages.cy.js --expose captureNeeds=true --config screenshotOnRunFailure=false
```
