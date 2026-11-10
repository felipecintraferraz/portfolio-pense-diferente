# Mensuração e dependências

## Search Console

Consulta em 06/11/2026 pela conexão HYPD disponível: `search_console_list_sites` retornou `{"sites":[]}`. Propriedades acessíveis: nenhuma nesta conexão. Isso não prova ausência de propriedade, indexação ou tráfego em outras contas. Não há dados de consultas, cliques, impressões, CTR ou posição que permitam publicar um ranking. Nenhuma pesquisa ou auditoria paga da HYPD foi utilizada.

Não foi possível consultar sitemaps submetidos, inspeção de URL ou dados por página; também não foi enviado sitemap pela API. A disponibilização de `/sitemap.xml` não comprova que o Google o tenha baixado.

Procedimento manual indispensável, gratuito:

1. Abrir [Search Console](https://search.google.com/search-console) com a conta responsável e procurar `sc-domain:pensediferente.tec.br` ou a propriedade de prefixo `https://pensediferente.tec.br/`.
2. Se ela já existir, conceder acesso à conta que fará a análise ou exportar os relatórios. Não é necessário contratar HYPD para usar o Search Console.
3. Se precisar verificar, usar exclusivamente o token TXT emitido pelo Google no gerenciador DNS efetivamente autoritativo. Alternativamente, para propriedade de prefixo, usar o arquivo ou meta tag exatos do Google. O proprietário pode fornecer o arquivo/token para uma alteração específica. A regra atual bloqueia arquivos de raiz desconhecidos: será necessário liberar apenas o nome real de verificação se esse método for escolhido. Não foram inventados tokens nem alterado DNS.
4. Após publicar as páginas e validar o arquivo, em “Sitemaps” enviar `https://pensediferente.tec.br/sitemap.xml`.
5. Inspecionar a home, criação de sites, automações, `/projetos/`, AutoKar e GarimpBot. Conferir descoberta, indexação, canonical escolhido e última leitura. Solicitar indexação de amostras prioritárias, sem prometer prazo.
6. Não solicitar propriedades nem acesso aos sites dos clientes apresentados no portfólio.

## Baselines e comparabilidade

- Histórico, 05/11/2026: `revisao/expansao/lighthouse-production.json`, móvel de laboratório, quatro categorias em 100; LCP 1,1 s, CLS 0, TBT 60 ms. Houve mudanças posteriores de tema, proteção e visibilidade; esse histórico não representa uma nova execução.
- Nova comparação: mesma versão instalada do Lighthouse, mesmo Chrome, URL local, configuração móvel padrão e mesmas categorias antes/depois. Resumos de configuração, métricas e avisos em `revisao/seo/`. Relatórios completos podem ficar em `/tmp` para evitar imagens base64 e dados excessivos no Git. Comandos e limitações em `validacao.md`.
- Inspeção pública usa requisições GET/HEAD e compara conteúdo/status; não representa renderização pelo Googlebot ou indexação. PHP local não interpreta `.htaccess`; Apache é uma verificação separada.
- Não há CrUX ou outro conjunto de dados de campo disponível nesta execução. Medidas de laboratório não garantem Core Web Vitals dos visitantes.

## Rotina de acompanhamento

Primeiras duas semanas: conferir semanalmente descoberta e indexação de amostras. Depois, comparar janelas completas de 28 dias e registrar data da extração, superfície “web”, país/dispositivo quando filtrados e se há dados recentes provisórios.

| Dimensão | O que registrar | Como interpretar |
| --- | --- | --- |
| Indexação | URL, descoberta, indexada ou motivo, canonical escolhido, data de inspeção | Priorizar páginas comerciais e corrigir causas reais; publicada não significa indexada |
| Página e intenção | Impressões, cliques, CTR e posição média; agrupar sites, landing pages, automação, sistemas e IA | Comparar contexto equivalente; médias podem mudar pela composição das consultas |
| Consultas | Marca (“Pense Diferente” e domínio) separada de termos comerciais; novas consultas relevantes | Consultas raras podem ser omitidas; linhas não somam necessariamente o total |
| CTR | Consulta e posição junto da taxa, país e dispositivo quando relevantes | Uma taxa baixa sem contexto não justifica reescrever todos os títulos |
| Solicitações | Total agregado de propostas realmente aceitas pelo backend e contatos por e-mail, quando contabilizados pelo responsável | Não atribuir origem orgânica sem evidência; não capturar campos pessoais em analytics |

Planilha manual gratuita sugerida, uma linha por período e página: `data_extracao, inicio, fim, superficie, filtros, url, grupo_intencao, impressoes, cliques, ctr, posicao_media, indexacao, observacao`. Outra aba pode conter totais agregados de solicitações, sem nome, telefone, e-mail ou mensagem.

## Tracker próprio solicitado durante a execução

O proprietário pediu acompanhamento de comportamento e escolheu explicitamente a opção própria e gratuita. Isso ampliou a orientação inicial de não instalar rastreadores por padrão. Foi implementado um tracker de primeira parte, sem dependência externa, cookies de analytics, IDs de visitantes ou gravação de sessões.

- `dist/tracker.js`: conta visualizações, marcos de leitura de 25/50/75/100%, cliques em serviços/cases/guias/contato, outros links e início do formulário. Envia só caminho canônico, nome do evento e destino de uma lista fixa. Não envia query strings, fragmentos, referrer, cookies, dados do dispositivo ou campos do formulário. Cliques de saída usam somente o rótulo “externo”; mailto usa “email”.
- `POST /api/metricas.php`: valida origem, tamanho, nomes, caminhos e campos; rejeita dados extras e não aceita `form_accepted` do navegador. Armazena contadores por dia UTC, página, evento e destino em `DOMAIN_ROOT/.private/metrics/aggregate.sqlite`. Sem tabela de sessões ou eventos individuais. A proteção de abuso usa HMAC do IP por janela de 15 minutos, sem vínculo com os contadores, retido por até uma hora; há também limite global de eventos.
- `GET /metricas/`: painel protegido por HTTP Basic sobre HTTPS, `noindex` e `no-store`. Exibe 7/28/90 dias; sem exportação pública nem rastreadores. Credenciais são geradas por `php scripts/setup-metrics.php` e guardadas em `.private/metricas-acesso.txt` (0600), fora do Git e da pasta pública. Não são impressas em relatórios. Deploy preserva configuração existente e instala a inicial fora de `public_html`. Backups do banco e configuração ficam na pasta privada remota de backups; precisam acompanhar a política operacional de acesso/retenção dos backups.
- `form_accepted`: incremento opcional no backend somente após nova aceitação SMTP e persistência do estado `sent`, com opção de medição habilitada no navegador. Duplicatas confirmadas, falhas, estados incertos e mudança visual de sucesso não incrementam. Erro de métricas não muda a entrega nem a resposta do contato. `X-PD-Metrics: 1` informa a preferência; nenhum campo é copiado para analytics.
- Retenção dos contadores: 90 dias, com limpeza na próxima coleta ou acesso ao painel após o vencimento. Não é tarefa cron presumida. Desde 10/11, o tracker exige autorização explícita de estatísticas no popup “Cookies e privacidade”. Sem escolha, JavaScript, armazenamento de preferência, ou com Do Not Track/Global Privacy Control, não há coleta. A escolha fica em localStorage por até 180 dias e pode ser alterada pelo rodapé. Veja [configuração, migração e integrações opcionais](../cookies-e-privacidade.md).

**Limites de interpretação:** visualizações incluem recargas e não representam pessoas únicas. Não há funil individual, gravação de sessão, origem de tráfego, atribuição orgânica ou garantia de contagem completa. Rolagem indica alcance de um marco do conteúdo, não leitura comprovada. Páginas curtas podem atingir todos os marcos sem rolar. Bloqueadores, preferências e automações podem afetar a amostra. Contato aceito significa aceitação SMTP, não leitura nem entrega final à caixa. O painel começa a acumular dados após a publicação; testes interceptam a coleta ou usam banco temporário para não gerar comportamento fictício na base real.

A privacidade foi atualizada em 10/11 pelo gerenciador de consentimento e pelo contexto opcional de contato. O contrato comercial, CSRF, validação, Turnstile, limites e idempotência continuam preservados. GA4 e Clarity têm integração condicional preparada, ainda sem IDs reais; não estão ativos na configuração entregue.

## Hostinger reconectado e cache externo

A autenticação do conector `https://mcp.hostinger.com` foi renovada com `codex mcp login hostinger`, a pedido do responsável. O login concluiu sem precisar digitar novamente a senha. A conexão foi confirmada por consulta autenticada do domínio e das configurações efetivas. Evidência sem tokens em `revisao/seo/hostinger-reconnection.json`.

O certificado permanece ativo. Foi removida a regra duplicada de HTTPS da hospedagem (`httpsRedirect: false`), mantendo o HTTPS obrigatório nas regras do projeto; a resposta HTTP 301 foi conferida publicamente. Um redirecionamento exato de `https://pensediferente.tec.br/dist` para a raiz foi cadastrado no painel para antecipar a normalização de diretórios do LiteSpeed. Os cinco casos antes pendentes passaram a usar um único salto, e os hashes das duas `.htaccess` publicadas permaneceram idênticos à fonte.

A limpeza do cache da Hostinger foi aceita. O CDN e o cache de servidor da Hostinger estão desligados, como já estavam antes da ação. Os nameservers autoritativos consultados são `emily.ns.cloudflare.com` e `milan.ns.cloudflare.com`: o cache antigo restante pertence à Cloudflare e não foi invalidado pela operação da Hostinger. Nenhum DNS foi alterado.

A origem conhecida da Hostinger já entrega o `robots.txt` correto com `Cache-Control: no-store, max-age=0, no-transform`; a leitura pública sem query ainda entrega uma cópia antiga com `CF-Cache-Status: HIT`. Essa cópia permite as páginas de serviços/cases/guias e mantém o mesmo sitemap, mas ainda bloqueia `/dist/`.

Ação manual restante: na conta Cloudflare que administra `pensediferente.tec.br`, selecionar a zona e executar uma [purga por URL](https://developers.cloudflare.com/cache/how-to/purge-cache/purge-by-single-file/) somente para `https://pensediferente.tec.br/robots.txt`. Não é necessário alterar DNS, desligar proxy, remover SSL ou comprar serviço. Não há acesso autenticado à Cloudflare nesta conexão Hostinger.

Depois da purga ou expiração da cópia antiga, executar `python3 scripts/seo-http-check.py` e `python3 scripts/seo-edge-check.py`. A matriz atual tem 120 verificações aprovadas e uma divergência de cache em 121. Não se conclui estado de indexação ou posição no Google a partir desses testes; o acesso ao Search Console continua sendo uma dependência separada.
