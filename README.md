# Pense Diferente · site institucional

Esta branch `vercel` usa Next.js 16 e React 19 para as páginas e para o backend de contato e métricas. A `main` mantém a versão anterior para Apache/PHP. A migração preserva a apresentação, o conteúdo individual de cada projeto, o formulário e as quatro versões institucionais arquivadas.

O formulário usa SMTP autenticado, sessão/CSRF, Turnstile, limites de envio e prevenção de duplicidade. PostgreSQL guarda os estados de proteção e os totais de métricas; os campos das mensagens não são persistidos nesse banco. A configuração fica em variáveis de ambiente privadas. Não depende de PHP, Apache, Composer, SQLite local ou disco persistente na Vercel.

A preparação do código não comprova envio no provedor real. Os registros de recebimento SMTP de novembro de 2026 referem-se à instalação PHP anterior, preservados em `revisao/`. O envio da versão Vercel precisa ser conferido após configurar seus serviços.

## Desenvolvimento

Use Node.js 22.x, conforme `package.json`. Para executar as APIs, configure também um PostgreSQL e as variáveis do [.env.example](.env.example).

```sh
npm ci
# Crie o .env a partir do exemplo e preencha a configuração privada.
npm run db:migrate
npm run dev
```

Acesse `http://localhost:3000`; use essa mesma origem em `PD_SITE_ORIGIN` no desenvolvimento. O Next serve páginas e APIs no mesmo processo. Sem SMTP, banco ou proteção configurados, o formulário sinaliza indisponibilidade e mantém o contato por e-mail. Não use credenciais reais para testes comuns.

Mudanças em `site/*.mjs`, no arquivo JSON externo configurado e no `.env` atualizam os dados públicos e reiniciam a prévia. Para testar a build de produção:

```sh
npm run build
npm run preview
```

Acesse `http://127.0.0.1:8081`. `npm start` inicia o Next de produção na porta 3000. Não publique `dist/` nem configure um diretório de exportação estática: a saída desta branch é `.next/`, incluindo os Route Handlers.

## Publicar na Vercel

O passo a passo está em [docs/vercel.md](docs/vercel.md). Importe a branch `vercel`, selecione **Next.js**, use `npm run build` e mantenha o diretório de saída padrão. Configure PostgreSQL, SMTP, Turnstile, segredo HMAC e acesso ao painel; aplique as migrações SQL antes de ativar as APIs. Preview e produção devem usar bancos e credenciais adequados a cada ambiente.

A migração não copia automaticamente o SQLite nem as credenciais da instalação anterior. O site funciona com um banco novo; métricas anteriores permanecem na instalação de origem. O guia descreve a continuidade dos estados de contato durante uma troca de domínio.

## Onde editar o conteúdo

A estrutura das páginas fica em `app/` e `components/`; os textos ficam em módulos JavaScript de `site/`. Os componentes consomem `lib/content.mjs`.

| Arquivo | Conteúdo |
| --- | --- |
| `site/home.mjs` | Hero, introduções e chamadas da home |
| `site/capabilities.mjs` | Os quatro cards de serviços da home |
| `site/contact.mjs` | Rótulos, opções e mensagens do formulário |
| `site/projects.mjs` | Cases, imagens, links, ordem e visibilidade |
| `site/case-notes.mjs` | Decisões, tecnologias, estágio e limites dos cases |
| `site/services.mjs` | Serviços e perguntas frequentes |
| `site/articles.mjs` | Guias e artigos |
| `site/solutions.mjs` | Soluções e exemplos |
| `site/interface.mjs` | Rótulos compartilhados, filtros e diálogos |
| `site/navigation.mjs` | Marca, menu e rodapé |
| `site/privacy.mjs` | Política e preferências de privacidade |
| `site/pages.mjs` | Títulos e descrições das páginas |
| `site/settings.mjs`, `site/media.mjs` | Configurações editoriais públicas e mídia |

Os módulos exportam objetos e listas sem JSX. `site/index.mjs` reúne os dados; `site/content.mjs` mantém exports de compatibilidade. Preserve datas editoriais, relações entre páginas e valores comerciais aceitos em `lib/contact-contract.mjs`. Os rótulos desses valores podem mudar.

Para ocultar um projeto, use `visible: false` em `site/projects.mjs`; para reativar, use `true`. A Rota do Faturamento permanece oculta. A ordem do array define a apresentação: Fundação RMJ e Centro Educacional RMJ ficam depois de Nagomi e antes de AutoKar. São 15 cases visíveis entre 16 cadastrados.

Não edite saídas geradas: `.next/`, `site/generated.json`, `site/.cache/`, `public/projetos.js`, `public/interface-content.js`, `public/privacy-config.js`, `public/robots.txt` e `public/sitemap.xml`.

## Conteúdo externo

Sem configuração, o site usa os módulos locais. Para carregar JSON de fora, configure **uma** fonte no ambiente de build ou no `.env`:

```dotenv
PD_CONTENT_FILE=/caminho/para/conteudo.json
# Alternativa:
# PD_CONTENT_URL=https://seu-cms.example/conteudo.json
```

Objetos são combinados com os dados locais; listas são substituídas inteiras. Por exemplo:

```json
{
  "home": {
    "hero": {
      "description": "O novo texto de apresentação do seu negócio."
    }
  }
}
```

`npm run content:export -- /tmp/conteudo.json` exporta o formato completo. A preparação consulta a fonte uma vez, valida os dados e salva um snapshot ignorado pelo Git. HTML, metadados e scripts usam a mesma versão. Mudanças no CMS exigem nova build; falhas na fonte interrompem a geração. Um arquivo local precisa existir no ambiente de build da Vercel; para um CMS remoto, prefira `PD_CONTENT_URL`.

## Formulário, métricas e privacidade

`GET /api/contato` prepara a sessão e o CSRF; `POST /api/contato` recebe JSON, valida o pedido e envia SMTP com TLS. O destinatário padrão é `contato@pensediferente.tec.br`; `PD_CONTACT_TO` permite configurá-lo no servidor. Os valores de serviço seguem `lib/contact-contract.mjs`. Uma retentativa do mesmo preenchimento mantém o UUID. Resultados pendentes ou incertos bloqueiam o reenvio automático para evitar duplicidade.

O controlador conserva os campos nas falhas e os limpa após sucesso. Sucesso significa aceitação pelo SMTP, sem garantir chegada à caixa ou leitura. Turnstile confere token, domínio e ação `contact` antes do envio; produção sem proteção configurada não libera o formulário.

`POST /api/metricas` recebe somente eventos e caminhos da allowlist, sem campos do formulário, cookies de analytics ou identificadores de visitantes. Totais agregados ficam limitados a 90 dias. `/metricas/` usa autenticação Basic sobre HTTPS; configure `PD_METRICS_USER` e o hash emitido por `npm run metrics:password`. O sucesso comercial só é contado no backend após uma nova aceitação SMTP, com a medição autorizada.

**Cookies e privacidade** centraliza consentimento. Estatísticas e contexto do atendimento começam desligados; recusa não impede o contato. O resumo de navegação só acompanha a mensagem se houver autorização no momento do envio. Google Analytics e Clarity só são incluídos após configurar os IDs públicos e refazer a build.

## Arquivos principais

| Caminho | Responsabilidade |
| --- | --- |
| `app/` | Páginas Next, metadados e Route Handlers |
| `components/` | Estrutura React, formulário e preferências |
| `site/`, `lib/content*.mjs` | Conteúdo e seleção/validação da fonte |
| `lib/server/` | APIs, segurança, SMTP e banco; código exclusivo do servidor |
| `server/migrations/` | Esquema PostgreSQL versionado |
| `public/` | CSS, imagens, fontes e scripts progressivos |
| `public/versoes/` | Quatro versões antes/depois, sem scripts, envio ou indexação |
| `scripts/`, `tests/`, `cypress/` | Build, migrações e validações |

As 30 páginas canônicas incluem soluções, serviços, cases, guias, índices, home e privacidade. As quatro versões preservadas oferecem “Veja como era” e “Veja como ficou depois de nossa intervenção”; não entram no sitemap nem nas métricas de páginas. Os ZIPs originais e os registros de proveniência ficam em `revisao/antes-depois/`, fora da publicação.

## Validação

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

A conferência SEO lê respostas reais do Next e verifica conteúdo, links, metadados, snapshots e CSP. Use `--base-url` ou `PD_BASE_URL` para outro servidor. Os testes HTTP não enviam contatos. Cypress intercepta as APIs e usa dados sintéticos. Os testes PHP anteriores documentam a versão da `main`; não validam o runtime Node desta branch.

A configuração e a operação atuais estão em [Vercel](docs/vercel.md) e [Manutenção](docs/manutencao-e-publicacao.md). Os documentos anteriores sobre Apache/PHP e deploy SSH são registros da hospedagem original, preservados para referência. Não execute `scripts/deploy.sh` para publicar esta branch na Vercel.

As fontes locais Manrope e Space Grotesk mantêm suas licenças SIL OFL em `public/assets/`.
