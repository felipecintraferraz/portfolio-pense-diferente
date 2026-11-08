# Validação de SEO

Registro iniciado em 06/11/2026. Resultados finais e comandos executados serão acrescentados após a implementação. Código, servidor local e produção são níveis distintos de evidência.

## Estado inicial

- HEAD `9033ddc`; `git status --short` vazio; não havia alterações preexistentes.
- Sem AGENTS.md no repositório ou ancestrais consultados; sem uso de subagentes.
- Produção observada nesta sessão antes das alterações: home 200, HTML idêntico a `dist/index.html`, robots e sitemap 200; HTTP e `/dist/` redirecionavam 301 para HTTPS na raiz. Novas rotas ainda não existiam.
- Auditoria histórica: ver `medicao.md`. Nova medição antes/depois será mantida com configuração igual.

## Implementação e resultados locais

- `node scripts/build-site.mjs`: 25 páginas indexáveis, 13 cases, 32 arquivos gerados (inclui mapa privado de caminhos permitidos para o coletor). Home e política preservam os endereços existentes. Três hubs, cinco serviços, 13 cases e dois guias são as 23 URLs novas indexáveis. Painel e 404 ficam fora do sitemap.
- `python3 scripts/seo-check.py`: 1.471 verificações aprovadas; 25 páginas alcançáveis desde a home, nenhum link/asset interno quebrado, nenhuma órfã; metadados exclusivos, um H1, dimensões, JSON-LD parseável e hashes coerentes com a CSP. Todos os 13 cases aparecem no HTML do índice. Não é uma certificação de elegibilidade de rich results do Google.
- Build executado duas vezes, hashes idênticos; logo SVG idêntico ao HEAD inicial. `revisao/seo/build.json`. Datas explícitas na fonte, sem relógio de build. `modified` pode ser definido na entrada do serviço, artigo ou case quando houver revisão própria; não mudar a data global por uma edição isolada.
- `python3 scripts/seo-http-check.py --apache --output revisao/seo/http-apache.json`: matriz completa em Apache 2.4 com TLS sintético; resultado final no JSON. A cópia de teste contém apenas arquivos públicos. Foram corrigidos o ErrorDocument que poderia virar redirect e a variante `/dist` sem barra. Diretórios sem barra exigem `RewriteOptions AllowNoSlash`, conforme a [documentação Apache](https://httpd.apache.org/docs/2.4/mod/mod_rewrite.html#rewriteoptions). Esta imagem não executa PHP: autenticação, SMTP e coleta são testados separadamente em PHP real.
- `scripts/seo-browser-qa.cjs`: 34 verificações de alto nível, todas as 25 páginas em 320, 390, 768 e 1440 px, sem overflow; alinhamento da navegação; axe nas regras WCAG A/AA executadas; navegação sem JS em todas as páginas; filtros, modal, links de nova aba, galeria, foco, acesso/preseleção do formulário, erro recuperável e sucesso sintético. Nenhum erro JS ou recurso local ausente. Evidências em `revisao/seo/browser-local/`. Axe não cobre toda a acessibilidade.
- `scripts/portfolio-visibility-qa.cjs`: 16 verificações aprovadas de flags, reativação, filtros, contagens, fechamento de case oculto, ficha futura e fallback estático; dados temporários só no contexto isolado. Evidência em `revisao/seo/visibility/local.json`.
- `python3 tests/contact_integration.py`: 14 testes aprovados com SMTP TLS local e dados sintéticos, incluindo CSRF, origem, validação, limites, replay, idempotência, estado incerto e contagem de apenas uma nova aceitação SMTP. Opt-out não altera o envio.
- `php tests/turnstile.php`: 27 verificações aprovadas, sem requisições externas.
- `python3 tests/metrics_integration.py`: cinco testes de integração aprovados, incluindo agregação, painel autenticado, rejeição de dados extras/paths arbitrários/sucesso forjado, origem, limites, DNT/GPC e retenção. PHP e SQLite reais em pasta temporária. O driver Python 3.14 emitiu ResourceWarning de fechamento de conexão em uma execução; as asserções passaram. Isso foi corrigido nos testes para fechar explicitamente as conexões.
- `scripts/metrics-browser-qa.cjs`: nove verificações aprovadas, com todos os requests interceptados: sem query/hash, cookies ou referrer; marcos de rolagem, cliques, início sem campos, opt-out persistente e DNT/GPC/armazenamento bloqueado. Evidência em `revisao/seo/metrics-browser.json`.
- Sintaxe de JS, PHP e shell e `git diff --check` sem erros. Nenhuma requisição POST real ao formulário em produção.

## Desempenho comparável

Lighthouse 13.6.0, móvel 412×823 com DPR 1,75, CPU 4×, `throttlingMethod=simulate`, mesma versão/configuração/URL local e Chrome. Execução final sem QA de navegador concorrente; configuração comparada automaticamente. Relatório resumido: `revisao/seo/lighthouse-comparison.json`.

| Métrica de laboratório | Antes | Depois, com tracker |
| --- | --- | --- |
| Desempenho | 98 | 100 |
| Acessibilidade | 100 | 100 |
| Boas práticas | 100 | 100 |
| SEO | 100 | 100 |
| LCP | 1,5 s | 1,4 s |
| CLS | 0,003 | 0,003 |
| TBT | 130 ms | 0 ms |

Uma amostra por estado não isola causalidade e pode variar; não foi observada regressão relevante. Não são notas atuais de campo nem posições no Google. A medição local não valida cache de borda; headers e assets publicados são conferidos separadamente.

## Reprodução

```sh
node scripts/build-site.mjs
python3 scripts/seo-check.py
python3 tests/contact_integration.py
php tests/turnstile.php
python3 tests/metrics_integration.py
# Requer Docker e portas 8087/8447 livres; imagem gratuita oficial httpd:2.4.
bash scripts/seo-apache-qa.sh
# Desenvolvimento com configuração sintética em pasta privada temporária nova:
php scripts/setup-metrics.php /tmp/pd-seo-dev-private http://127.0.0.1:8086
PD_PRIVATE_DIR=/tmp/pd-seo-dev-private php -S 127.0.0.1:8086 -t dist
# Chrome de teste, sem perfil pessoal, com CDP local:
google-chrome --headless=new --remote-debugging-port=9256 --user-data-dir=/tmp/pd-seo-chrome --no-first-run --no-default-browser-check --disable-dev-shm-usage about:blank
PD_PLAYWRIGHT_MODULE=/caminho/para/@playwright/test PD_AXE_PATH=/caminho/para/axe.min.js node scripts/seo-browser-qa.cjs
PD_PLAYWRIGHT_MODULE=/caminho/para/@playwright/test node scripts/metrics-browser-qa.cjs
node /caminho/para/lighthouse/cli/index.js http://127.0.0.1:8086/ --port=9256 --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=/tmp/pd-seo-final.json --quiet
```

Ferramentas de browser e Lighthouse ficam fora do frontend (reutilizadas de instalações locais). Nenhuma dependência de runtime adicionada. Para reproduzir a medição “antes”, use o checkout `9033ddc` em uma pasta isolada e a mesma configuração, sem substituir o trabalho atual. O arquivo completo da medição anterior está em `/tmp/pd-seo-before.json` nesta máquina; o resumo versionado preserva configuração e métricas.

Durante a execução, sockets e processos foram bloqueados pelo sandbox em algumas tentativas. Os mesmos testes foram repetidos com a permissão de execução necessária; falhas de ambiente não foram tratadas como aprovação. Um servidor PHP local interrompido também foi reiniciado antes de completar o QA. Nenhum resultado desses testes interrompidos é declarado aprovado.

## Publicação e dependências

A publicação usa `bash scripts/deploy.sh`, já autorizado no projeto e neste pedido. O script regenera e verifica a fonte, faz backup verificável, instala só a configuração inicial privada de métricas, preserva os demais segredos e troca a regra de raiz por último. O identificador inclui a impressão dos arquivos públicos, inclusive alterações ainda sem commit. Os arquivos de origem não são expostos pelo roteamento.

### Resultado observado em produção

Release final: `20261106T232349Z-9033ddc-17cae7a5d1bd6d8f`. Fingerprint público `17cae7a5d1bd6d8f`, igual ao working tree conferido. O Git permanece sem commit desta evolução, para revisão do responsável; o HEAD inicial é apenas a referência de origem, não o conteúdo completo da release. Backups anteriores a cada publicação foram verificados em `DOMAIN_ROOT/.backups/`.

- As **25 páginas canônicas** retornaram 200 e bytes idênticos aos HTMLs gerados. Os scripts e CSS efetivamente referenciados pelo HTML, com hash de conteúdo na query, correspondem à fonte publicada. Sitemap com 25 URLs válido e acessível.
- QA do navegador **em produção**: 34 verificações aprovadas, incluindo desktop/mobile/sem JS, axe nas regras executadas, filtros, modais, galerias, foco, links e formulário sintético; nenhum erro de console/JS ou recurso local quebrado. `revisao/seo/browser-production/report.json`. Todos os POSTs de métricas e contato foram interceptados antes da navegação, sem contaminar a base real.
- Painel exige autenticação (401 sem senha), abre com credenciais corretas (200), usa `noindex` e `no-store`; bibliotecas têm proteção de entrada; coletor recusa GET. Formulário responde com configuração válida e Turnstile ativo. **Sete verificações de leitura aprovadas**, sem evento sintético ou solicitação real. `revisao/seo/production-private-checks.json`.
- URLs inexistentes retornam **404 com a página visual do próprio site**, confirmada na última leitura. Foi necessária a cópia física gerada de `404.html` na raiz: o LiteSpeed não estava resolvendo o ErrorDocument virtual somente pelo roteamento para `dist`. A cópia é parte do build e do deploy, sem fonte editorial duplicada.
- Apache local: **123 verificações aprovadas** em `revisao/seo/http-apache.json`.
- Matriz estrita em produção: **121 verificações**, **120 aprovadas e uma divergência de cache ainda aberta**, explicitamente mantidas em `revisao/seo/http-production.json`. Não foi declarada equivalência total entre Apache local e LiteSpeed/borda.

### Atualização: conexão Hostinger e normalização corrigidas

A autorização do conector foi renovada com sucesso por `codex mcp login hostinger`. O domínio correto e as configurações foram lidos pela API autenticada; não foi necessário pedir senha no chat ou reiniciar o aplicativo. Estado e ações em `revisao/seo/hostinger-reconnection.json`.

- Certificado SSL ativo antes/depois, mesma validade. A opção duplicada `httpsRedirect` da hospedagem passou de `true` para `false`; a aplicação continua impondo HTTPS. As variantes HTTP passaram a retornar diretamente o destino canônico HTTPS.
- Foi criado no painel um redirecionamento exato de `https://pensediferente.tec.br/dist` para `https://pensediferente.tec.br/`, confirmado pela leitura da lista de redirects e HTTP 301 público. Isso antecipa a normalização de diretório: a [documentação LiteSpeed](https://docs.litespeedtech.com/lsws/configuration/#directives) lista `DirectorySlash Off` como não suportado. Os redirects equivalentes e os 404 continuaram corretos na matriz completa.
- A API aceitou `hosting_cache_clear` com `scope: all`. CDN e cache de servidor da Hostinger permaneceram desligados. O cache restante foi isolado como Cloudflare por DNS, headers e comparação com a origem real; não foi declarada purga externa inexistente.
- SHA-256 das duas `.htaccess` remotas continuam iguais aos arquivos locais; nenhum código foi substituído pelo cadastro de redirect. Fingerprint público mantido em `17cae7a5d1bd6d8f`.
- Matriz pública repetida: **120 de 121 verificações aprovadas**. Os cinco casos antes com dois redirecionamentos agora usam um salto e chegam corretamente ao destino, sem loops. A única falha preservada no relatório é a cópia antiga do robots na Cloudflare. `revisao/seo/http-production.json` e `edge-dependencies.json`.
- Painel e formulário novamente conferidos com sete verificações de leitura aprovadas, sem envio de formulário, evento fictício ou exposição de credenciais.

### Dependências externas ainda abertas

1. **Cache antigo de `/robots.txt` na Cloudflare.** A URL normal ainda trouxe a cópia antiga com `CF-Cache-Status: HIT`; ela permite as novas páginas e aponta para o mesmo sitemap. A consulta direta à origem conhecida da Hostinger, com Host e certificado corretos, retorna 200 e bytes idênticos à fonte, com `Cache-Control: no-store, max-age=0, no-transform`. Uma consulta versionada também confirma a cópia atual, sem afirmar que o Google usa essa query. Os nameservers autoritativos são `emily.ns.cloudflare.com` e `milan.ns.cloudflare.com`. A purga precisa ser feita na conta da Cloudflare que administra a zona, usando apenas a URL `https://pensediferente.tec.br/robots.txt`; ver procedimento em `medicao.md`. A reconexão Hostinger foi concluída e não é mais um impedimento.
2. **Search Console sem propriedade acessível nesta conexão.** Não foram inventados dados, verificação DNS, submissão de sitemap ou estado de indexação. O procedimento gratuito para o responsável está em `medicao.md`.

`python3 scripts/seo-edge-check.py` complementa a matriz, seguindo variantes com limite de cinco saltos, verificando o robots normal e o versionado e registrando as pendências reais. Não substitui a expectativa estrita da matriz principal.

Nenhuma mensagem, cadastro empresarial, compra, DNS ou site de cliente foi alterado. Não foram instalados serviços pagos ou rastreadores de terceiros.
