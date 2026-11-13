# Cookies e privacidade

Implementação de 10/11/2026; caminhos de fonte atualizados em 13/11/2026 para Next.js + React. A branch `forgejo/melhorias-conversao` em `d2fd2e7` foi integrada antes desta alteração. Nela não havia Google Analytics, Clarity, gerenciador de consentimento nem percurso do contato. A `main` local acrescentava métricas próprias por padrão, com a antiga chave `pd_metrics_optout`. O gerenciador agora exige autorização explícita para opcionais. Não há painéis permanentes nem autorização repetida no formulário.

## Fontes e responsabilidades

- `components/privacy-dialog.jsx`, incluído por `components/site-shell.jsx`: único modal, com resumo e personalização, gerado em todas as páginas públicas. Link no rodapé, fallback para a política sem JavaScript. Escape/X descartam a edição; Voltar mantém o rascunho; só escolhas explícitas aplicam alterações.
- `public/privacy.js`: preferência versionada por finalidade/fornecedor, validade, sessão adiada, foco/teclado, sincronização entre abas e percurso local. O modal usa `showModal`, portanto o conteúdo de fundo fica inerte enquanto aberto.
- `public/tracker.js`: fila de 24 eventos, lotes de até 12 e intervalo de 1,2 s preservados. Antes de enfileirar/enviar, confere a permissão atual. Revogar limpa a fila, aborta requisições em andamento quando possível e bloqueia novos registros. Requisições já transmitidas podem ter sido processadas.
- `public/privacy-vendors.js`: carrega uma única tag por fornecedor somente quando a respectiva permissão é válida. Estatísticas controlam o tracker e GA4; análise da navegação controla somente Clarity; contexto controla somente o resumo. DNT/GPC bloqueiam estatísticas e Clarity.
- `public/site.js`: registra abertura de fichas conhecidas e lê novamente a permissão imediatamente antes do POST. CSRF, Turnstile, validações, tratamento de erros e UUID de idempotência continuam independentes de consentimento opcional.
- `server/api/contact-app.php`: exige `contextConsent: true`, versão conhecida e no máximo 20 eventos. Aceita apenas pares `kind/path`, com caminhos da allowlist gerada. Contexto inválido é descartado sem impedir o contato. O resumo entra somente no e-mail, nunca em tabelas de métricas. Não entra no fingerprint comercial: revogar ou mudar o percurso numa retentativa não duplica uma mensagem já aceita.
- `components/privacy-page.jsx` e `components/privacy-dialog.jsx`: texto da política e opções condicionais em JSX. `lib/settings.mjs` e `scripts/privacy-config.mjs` fornecem a mesma configuração aos componentes e à preparação pública. `scripts/prepare-public.mjs` gera `public/privacy-config.js`; `scripts/build-site.mjs` coordena Next e exportação; `scripts/export-site.mjs` gera as regras e hashes CSP. O runtime de `components/site-runtime.jsx` inicializa os scripts após a hidratação. Não edite os HTMLs exportados nem as cópias geradas de `privacy-config.js` diretamente.

## Preparar o .env e ativar fornecedores

Copie `.env.example` para `.env` na raiz do projeto, mantenha esse arquivo fora do Git e configure somente os IDs públicos reais:

```dotenv
PD_GOOGLE_ANALYTICS_ID=
PD_CLARITY_PROJECT_ID=
PD_GOOGLE_ANALYTICS_RETENTION_MONTHS=2
```

Um ID GA4 tem o formato `G-…`; o projeto Clarity usa seu ID alfanumérico. Valores vazios desabilitam completamente o fornecedor: sem tag remota, opção indisponível, menção na política ou liberação de domínio na CSP. IDs inválidos interrompem o build com uma mensagem que não imprime o valor recebido. Variáveis do processo/CI prevalecem sobre `.env`, inclusive um valor vazio. Não há expansão de shell. Somente essas três variáveis são lidas e somente a configuração pública derivada é exportada; outras chaves e segredos não vão para o frontend.

SMTP e Turnstile seguem os arquivos privados existentes: `.private/contact-config.php` e `.private/turnstile.env`, fora da pasta pública, conforme seus exemplos em `server/`. As chaves Turnstile de teste no `.env.example` foram preservadas por compatibilidade e não são consumidas pelo build. Não substitua o arquivo privado de produção pelas chaves de teste.

Depois de editar, execute:

```sh
npm run build
npm run test:seo
npm run test:privacy
```

Publique a release completa pelo processo existente, incluindo os scripts, HTMLs, bundles `/_next/` e as duas regras Apache geradas. Nenhuma alteração da conta Google/Microsoft nem publicação é executada pelo build. A configuração é decidida no build, não por um `.env` público ou endpoint dinâmico. Remover o ID e reconstruir remove a integração da próxima publicação.

Antes de inserir um ID GA4, configure a propriedade para uso estatístico: desative Google Signals, publicidade/personalização, integrações Ads e todas as opções de medição otimizada, especialmente formulários, pesquisa interna e mudanças automáticas de histórico. O código envia manualmente apenas os eventos sanitizados do tracker; não passe parâmetros personalizados com dados pessoais. Configure a retenção de usuários/eventos em **2 meses** (ou 14 se essa for a decisão do projeto e o `.env` declarar 14), sem renovação por nova atividade. Essa variável documenta o painel; não muda a conta via API. Relatórios agregados não seguem necessariamente esse prazo. Cookies da tag são configurados para 180 dias sem renovação.

Antes de inserir um ID Clarity, ative Consent Mode com os padrões negados para todos os visitantes, mantenha publicidade/UET e integração automática de consentimento com Google desligadas e confirme o mascaramento estrito no painel. A categoria Clarity é independente da autorização GA4. O código mascara o formulário e o gerenciador, não usa `identify` nem envia campos como propriedades personalizadas. O fornecedor pode processar URL/referrer, DOM mascarado, interações e metadados técnicos: não confundir essa análise com o resumo sanitizado de atendimento.

A geração habilita somente domínios necessários à integração configurada. Não há preconnect/dns-prefetch ou modo avançado que carregue tags antes de consentimento. O código permanece sem IDs reais nesta entrega; não há conta de analytics ativada.

## Armazenamento e migração

| Item | Onde | Prazo e dados |
| --- | --- | --- |
| Escolhas `pd_privacy_v1` | localStorage | Até 180 dias; versão, finalidades, escopos de fornecedores, gravação e expiração. Sem ID de pessoa. |
| Adiamento `pd_privacy_dismissed_v1` | sessionStorage | Sessão da aba, associado à configuração atual; sem autorização implícita. |
| Falha de gravação `pd_privacy_storage_failed_v1` | sessionStorage, quando disponível | Mantém os opcionais desligados se a persistência falhar. |
| Resumo `pd_contact_context_v1` | sessionStorage | Até 30 minutos desde o primeiro evento; últimos 20 pares `kind/path`, sem horários individuais. |
| Métricas próprias | SQLite privado | Totais agregados por até 90 dias; proteção de abuso por uma hora. Limpeza no próximo processamento. |

Os prazos de 180 dias, 30 minutos e 20 eventos são decisões desta implementação, pois não existia percurso anterior no checkout. Os demais limites de proteção/métricas foram preservados. A expiração é conferida nas leituras e no envio, além dos timers; uma aba suspensa não pode enviar resumo vencido.

Sem escolha, com JSON inválido, versão incompatível, datas inválidas ou armazenamento indisponível, opcionais ficam desligados. Fechar sem escolher adia somente naquela aba. Se até sessionStorage estiver bloqueado, não há meio de persistir o adiamento entre documentos; nesse caso o site continua utilizável e a coleta permanece desligada.

Ausência da chave antiga de opt-out nunca vira opt-in. A antiga recusa não é revertida automaticamente. Uma nova escolha substitui a chave antiga. Cada finalidade tem escopo próprio: adicionar ou trocar GA4 invalida só a autorização estatística; adicionar/trocar Clarity exige autorização dessa análise. Finalidades compatíveis já autorizadas podem continuar, enquanto o popup solicita nova escolha para a configuração alterada.

Se uma atualização mudar a finalidade ou os dados tratados por uma categoria existente, avance a versão do respectivo escopo em `scripts/privacy-config.mjs` e atualize a política. Assim, uma autorização antiga não libera um tratamento incompatível. Também atualize a data da política quando a publicação mudar o tratamento efetivo.

## Revogação dos fornecedores

Para Google, `ga-disable-ID` é definido antes da atualização de Consent Mode; publicidade permanece negada. Isso é necessário porque Consent Mode negado sozinho pode enviar pings sem cookies. A fila de eventos ainda não processada por uma tag lenta é descartada. Cookies `_ga` e `_ga_*` acessíveis neste domínio são removidos.

Para Clarity, a parada `stop` vem **antes** de enfileirar `consentv2` com ambos os tipos negados. Negar consentimento enquanto o SDK está ativo agenda um reinício interno em modo sem cookies; chamar `stop` apenas depois não cancela esse reinício. Parar primeiro desliga observadores/timers e deixa a negativa na fila inativa, sem disparar esse agendamento. A fila só volta a ser processada depois de nova autorização explícita, quando sua decisão atual substitui a negativa pendente. Configurações de inicialização já enfileiradas pela tag são preservadas. Um carregamento tardio recebe a mesma parada, e a reativação usa a tag existente. Cookies `_clck`/`_clsk` acessíveis neste domínio são removidos. O encerramento do SDK pode enviar um último lote registrado durante a autorização; não é promessa de cancelamento de requisições já transmitidas, nem exclusão dos dados já recebidos pelo fornecedor.

Referências oficiais usadas: [Google: controles de privacidade e ga-disable](https://developers.google.com/tag-platform/security/guides/privacy), [Consent Mode](https://developers.google.com/tag-platform/security/guides/consent), [retenção GA4](https://support.google.com/analytics/answer/7667196), [Clarity ConsentV2](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2), [API stop no código oficial](https://github.com/microsoft/clarity/blob/master/packages/clarity-js/src/clarity.ts), [finalização de upload](https://github.com/microsoft/clarity/blob/master/packages/clarity-js/src/data/upload.ts), [retenção Clarity](https://learn.microsoft.com/en-us/clarity/data-retention).

## Verificações

`npm run test:privacy` verifica o parser, precedência, allowlist, validação dos IDs e mudança de escopo. `python3 tests/contact_integration.py` usa PHP/SQLite e SMTP TLS local: contato com/sem resumo, autorização explícita, descarte de caminhos/dados impróprios, limite e deduplicação. A suíte existente continua verificando CSRF, Turnstile, limites e falhas SMTP.

`PD_PLAYWRIGHT_MODULE=/caminho/playwright node scripts/privacy-browser-qa.cjs` inicia servidores locais e Chrome, verifica as duas telas em desktop/celular, teclas/foco, persistência, ausência de coleta anterior à escolha, recusa/aceite, percurso, envio, revogação entre abas, expiração, armazenamento bloqueado e migração. Gera uma publicação temporária com IDs sintéticos para testar a presença condicional de GA4/Clarity, CSP, consentimento separado e parada. Requisições de fornecedores e contato são interceptadas. Não usa contas reais nem SMTP externo. Evidências e capturas: `revisao/privacidade/`.

Com `PD_CLARITY_SDK_PATH=/caminho/clarity.js`, a mesma suíte também executa o SDK oficial localmente, com transporte interceptado, e confirma captura autorizada, ausência de reinício após revogar e reativação sem nova tag. A verificação desta entrega usou `clarity-js` **0.8.77**, obtido do pacote público da Microsoft apenas em `/tmp`; não foi incluído como dependência publicada. A rodada passou em 16 grupos de verificações, incluindo tela de 320×568 com rolagem interna. Também passaram 17 testes do contato, cinco de métricas, 27 checks Turnstile, dois testes do parser/escopos, 1.582 checks estáticos e 123 checks Apache/TLS locais.

As regressões de navegador existentes passaram em dez verificações de métricas, 16 de visibilidade do portfólio, 12 do fluxo Turnstile e 34 de SEO/contato. Suítes de outros recursos agora recusam explicitamente os opcionais antes de testar a interface. O teste de retentativa do Turnstile também passou a esperar as novas opções do widget, em vez de reutilizar a referência anterior enquanto o GET ainda estava pendente.

Após fornecer IDs reais, confira o comportamento das tags dessas propriedades em uma publicação de teste, nas ferramentas de rede do navegador, incluindo consentimento, cookies, mascaramento e ausência de novos registros depois da revogação. Os testes sintéticos não comprovam a configuração dos painéis ou a retenção efetiva nas contas dos fornecedores.
