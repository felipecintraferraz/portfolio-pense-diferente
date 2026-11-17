# Manutenção e publicação

Guia da branch `vercel`, com Next.js/Node.js e PostgreSQL. O fluxo de Apache/PHP continua na `main`; os documentos anteriores de publicação e contato são registros daquela instalação. O procedimento atual está em [Vercel](vercel.md).

## Executar localmente

Use Node.js 22.x, conforme `package.json`. Instale dependências, preencha o `.env` usando o exemplo e aplique o esquema no PostgreSQL de desenvolvimento:

```sh
npm ci
npm run db:migrate
npm run dev
```

Acesse `http://localhost:3000` e configure essa origem em `PD_SITE_ORIGIN`. O Next executa as APIs; não há servidor PHP auxiliar. Sem configuração válida, o contato fica indisponível e oferece e-mail. Não use SMTP de produção para conferir mudanças comuns de interface.

Para conferir a build:

```sh
npm run build
npm run preview
```

Acesse `http://127.0.0.1:8081`. O comando inicia o Next de produção. A saída é `.next/`, com páginas e funções; não use um servidor estático para publicar o formulário.

## Onde alterar

| Mudança | Fonte |
| --- | --- |
| Rotas, metadados e slugs | `app/`, `lib/content.mjs`, `lib/seo.mjs` |
| Estrutura visual e formulário | `components/` |
| Hero e cards de serviços | `site/home.mjs`, `site/capabilities.mjs` |
| Projetos, ordem e visibilidade | `site/projects.mjs`, `site/case-notes.mjs` |
| Serviços, soluções e guias | `site/services.mjs`, `site/solutions.mjs`, `site/articles.mjs` |
| Rótulos e mensagens do formulário | `site/contact.mjs` |
| Navegação e rótulos compartilhados | `site/navigation.mjs`, `site/interface.mjs` |
| Privacidade e metadados editoriais | `site/privacy.mjs`, `site/pages.mjs`, `site/settings.mjs` |
| CSS, mídia e scripts progressivos | `public/` |
| Seleção de conteúdo externo | `lib/content-source.mjs` |
| Validação, sessão, envio e métricas | `lib/server/`, `app/api/`, `app/metricas/` |
| Esquema PostgreSQL | `server/migrations/` |
| SMTP, origem, segredos e painel | Variáveis privadas de cada ambiente |
| Build e preparação de assets | `scripts/build-site.mjs`, `scripts/prepare-public.mjs` |

`site/*.mjs` contém dados, sem JSX. A fonte externa pode substituir campos por JSON; a interface de leitura permanece em `lib/content.mjs`. Consulte [o mapa de conteúdo](../README.md#onde-editar-o-conteúdo).

Não edite `.next/`, `site/generated.json`, `site/.cache/` ou scripts públicos gerados. A build recompõe esses arquivos e o Git os ignora. Alterar `PD_CONTENT_URL`, IDs de analytics ou conteúdo do CMS exige nova build. As datas editoriais refletem mudanças reais, sem atualização artificial.

## Projetos e formulário

A ordem de `site/projects.mjs` define os cards. `visible: false` remove um projeto das páginas, filtros, contadores e índices; não é uma regra de sigilo. IDs devem ser únicos, imagens precisam de dimensões e descrição, e estágios/limites devem corresponder à evidência do case.

Os valores das opções comerciais seguem `lib/contact-contract.mjs`. Os rótulos podem mudar em `site/contact.mjs`; valores usados em CTAs de projetos, serviços e soluções precisam corresponder ao contrato. A preparação rejeita inconsistências antes da publicação.

O formulário usa `GET /api/contato` para sessão/CSRF e POST JSON com UUID v4. A retentativa do mesmo conteúdo preserva esse identificador. Mudar campos, limites ou texto de e-mail exige revisar JSX, controlador e backend. O contexto de navegação continua opcional, descartado quando inválido e consultado no instante do envio.

O banco registra somente proteção e estado de entrega. Não grave os campos da mensagem em logs ou relatórios. Estados `pending` e `uncertain` impedem reenvio automático; confira a referência na caixa antes de uma decisão manual. Sucesso comprova aceitação SMTP, sem garantir recebimento ou leitura.

## Banco, privacidade e painel

Migrações SQL devem ser versionadas em novos arquivos e aplicadas com `npm run db:migrate` ao banco correto. Não altere uma migração já aplicada para simular uma atualização. Use bancos separados em testes, preview e produção. Não faça migrações destrutivas sem plano de retenção e restauração.

`PD_RATE_SECRET` deve ser estável entre instâncias e deploys do mesmo ambiente. Trocar o segredo muda as impressões HMAC e pode afetar a prevenção de repetição durante a janela de retenção. Não remova estados incertos apenas para liberar o formulário.

O painel `/metricas/` usa `PD_METRICS_USER` e `PD_METRICS_PASSWORD_HASH`; gere o hash com `npm run metrics:password`. Senha não entra no código. Métricas são contagens agregadas de eventos, sem representar pessoas únicas, atribuição orgânica ou leitura de mensagens. As limpezas mantêm até 90 dias de totais; retenção de backups é configurada no provedor do banco.

Estatísticas e resumo de atendimento começam desligados. O formulário deve funcionar com todos os opcionais recusados. Alterações nessa regra exigem revisar política, diálogo, controlador e testes de consentimento.

## CSP e arquivos preservados

A CSP das páginas usa nonce por resposta, incluindo scripts Next e JSON-LD. As páginas são renderizadas sob demanda e seu HTML não usa cache compartilhado; considere as execuções de funções da Vercel ao avaliar consumo. Assets estáticos continuam separados. Preserve a propagação do nonce ao alterar layout e dados estruturados. Não libere scripts inline de forma geral para resolver um erro de carregamento.

Os HTMLs em `public/versoes/` usam uma política sem scripts, frames, conexões ou envio, com `noindex,nofollow`. Eles preservam conteúdo histórico e assets locais; não devem entrar no sitemap ou na allowlist de métricas. Os ZIPs originais ficam fora de `public/`.

## Conferir antes de publicar

```sh
npm run test:content
npm run test:contact-client
npm run test:privacy
npm run test:server
npm run build
# Em outro terminal:
npm run preview
# Com o servidor ativo:
npm run test:seo
npm run test:vercel-http
npm run test:e2e
```

O SEO agora verifica o HTML e os cabeçalhos realmente servidos pelo Next. `--base-url` permite conferir outro preview. Cypress usa APIs interceptadas e dados sintéticos. Os testes PHP anteriores pertencem à implementação da `main`.

Publique pelo projeto Vercel configurado para esta branch. Não use `scripts/deploy.sh`, `.htaccess` ou a exportação `dist/` do fluxo anterior. Após configurar segredos ou mudar a fonte editorial, faça novo deploy. Confira variáveis por ambiente, esquema PostgreSQL, Turnstile e acessibilidade do SMTP antes de habilitar o domínio.

Registre revisão, ambiente, comandos e resultados efetivos sem segredos. Uma build aprovada não comprova envio SMTP real, migração dos dados anteriores ou funcionamento de serviços ainda não configurados. Não reescreva relatórios antigos para representar uma rodada nova.
