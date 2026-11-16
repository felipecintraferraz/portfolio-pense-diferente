# Diagnóstico e fontes dos cases — 2026-11-05

Todo o trabalho foi executado no contexto principal, sem agentes auxiliares.

## Site e infraestrutura antes das alterações

- Commit de origem local e GitHub: `80903397f0563e91dbebcfc66db4fd16ab324939`.
- Oito projetos: Linave Vieira, Nagomi, AutoKar, Clube dos Magnatas, Rota do Faturamento, Código DPV, Nautubone e Varixly.
- HTML/CSS/JS sem build, fontes locais e identidade aprovada: papel claro, fundo escuro, verde-lima, Manrope e Space Grotesk.
- Navegação após a marca à esquerda; CTA à direita; menu móvel; filtros 2 institucionais / 4 vendas / 2 plataformas; quatro cards iniciais e expansão para oito; fichas nativas com `dialog`.
- Smoke do original: expansão, três filtros, ficha/Escape e menu móvel passaram, sem erros JavaScript. Formulário apenas preparava texto; WhatsApp sem número; depoimentos vazios; `noindex,nofollow`; rodapé com `Ltda.` sem comprovação no repositório.
- Produção: `/` retornava 302 para `/dist/`; `/dist/` retornava 401 Basic. O gerenciador autenticado confirmou os mesmos hashes dos 17 arquivos em `dist/`, incluindo assets.
- Diretório confirmado: `/home/u927825156/domains/pensediferente.tec.br/public_html`. O conteúdo publicado inclui o repositório inteiro, `.git`, `dist`, `revisao`, `.htaccess` e `.htpasswd`.
- Plano Business Web Hosting, ativo; PHP 8.3.36; extensões `openssl`, `mbstring`, `pdo_sqlite`, `sqlite3` e `curl` disponíveis. Não é necessário Node, Docker, processos Python ou banco externo para o site.
- SSL ativo, redirecionamento HTTPS ativo, CDN e cache de site desativados. Espaço observado: 10,12 GB / 50 GB; inodes 269,25 mil / 600 mil, compartilhados pelo plano.
- SSH ativo e autenticado pela chave existente, porta 65002; SFTP disponível pelo mesmo serviço SSH. FTP configurado, porta 21; nenhum uso de FTP sem criptografia foi necessário. Gerenciador de arquivos autenticado acessível via MCP/REST.
- Auto-deploy GitHub já habilitado: `DevFerraz/portfolio-pense-diferente`, branch `main`, diretório raiz. Preservar esse layout; a `.htaccess` da raiz serve apenas a aplicação em `dist/` por URLs públicas sem `/dist/`.
- E-mail: os registros MX e SPF apontam para **Purelymail**, não para o SMTP Hostinger. Não há caixa do domínio na lista de e-mails Hostinger. Não presumir credenciais do provedor. Não alterar DNS nem caixas existentes.

## Backup

Cópia privada integral em `.backups/production-20261105T082515Z/public_html.zip`, 57 arquivos, 3.018.664 bytes, com manifesto SHA-256 e teste de integridade ZIP aprovado. Inclui configurações de acesso e histórico `.git`; não deve entrar no Git nem ser publicado. Esse backup permite restaurar inclusive o acesso restrito anterior. Outro ponto de restauração será mantido fora da raiz pública no servidor antes do deploy.

## Evidências editoriais

| Projeto | Revisão consultada no GitHub | Evidências e decisão |
| --- | --- | --- |
| GarimpBot | `42cbfe93427391cc3eefd2325956ff245904e45f` | README, `docs/regras-de-negocio.md`, `garimpbot/headline.py`, `headline_prompts.py`, `headline_validation.py`, `business.py`, `config.py`, `whatsapp/`, persistência e testes. Curadoria Amazon BR e distribuição WhatsApp/Evolution; Telegram só administrativo opcional. Capturas reais fornecidas pelo proprietário. Solução demonstrável. |
| Argos.base | `53ce1355d5ab017475f974f75f6bbe3976ed18d3` | README, `main.py`, `config/watchlist.py`, `analysis/`, `reports/`, `messaging/`, persistência e testes. 23 termos, BR e 27 UFs, digest diário em texto e PDFs periódicos, recuperação persistente e limites de APIs. Capturas reais fornecidas. Solução demonstrável. |
| AdCombo Sales Bot | `ccb8923b3ea907d916f6abceaa65e42b59a574f1` | README, `config.py`, `main.py`, `db.py`, `report.py`, `telegram_client.py`, webhooks e `tests/test_db.py`. Pedidos, postbacks, SQLite, alertas, PNG e horários 13h/22h São Paulo. Funcionalidades implementadas; sem inferir homologação atual em produção ou outras plataformas. |
| Argos Platform | `10a5c89b0de61684fb43fbb2f542cf0b59be2fd5` | A cópia local original estava em `d69b90a`; foi consultado um clone temporário da versão atual. README, núcleo, `gateway/`, `auth/`, `bff/`, `Argos_front/` e roadmap. Núcleo existente e plataforma multiusuário em desenvolvimento. Serviços presentes não equivalem a produto integralmente homologado. |
| IDEIABASE Data Gateway | `665b0ee8e38dd5504675062d8839f30169fde689` | README, `app/`, migrations, testes e `docs/roadmap/MASTER_ROADMAP.md`, relatórios de fases. Ingestão, normalização, PostgreSQL, leitura autenticada, origem, freshness, histórico e MCP documentados. AdCombo/MonadLead validados; expansão depende de gates específicos. Núcleo implementado e validado; não apresentar fontes pendentes como prontas. |
| GATC Intelligence | `967959f04e8eb6ce18001e093c43464e17c37975` | README, `gatc/pipeline.py`, classificação, analytics, landing, PDF, delivery e `docs/11_M12_E2E_RESULTS.md`. Gates reais de 10/100/500 criativos com PDF; teto 10.000 pendente. IA e Telegram implementados, porém desativados nos gates citados; URLs de landing ausentes limitaram enriquecimento. Em validação progressiva. |
| Sistemas Modulares | Sem HEAD; GitHub reporta tamanho 0 | Repositório vazio, excluído do portfólio. |

Os HEADs foram conferidos por `git ls-remote` autenticado. Nenhum case privado recebe link para repositório, canal de mensagens ou sistema. A aplicação de análise não acessa APIs dos cases.

### Precisão no GarimpBot

O escopo inicial cita cinco candidatas, mas o código vigente tem `GENERATOR_SCHEMA.maxItems = 3` e validação `len(candidates) > 3`. A página informa **até três**, respeitando a implementação. Modelos configurados: GPT-5.6 Terra/xhigh e GPT-5.6 Sol/high. Nota editorial consultiva; fatos e estrutura são eliminatórios. O caminho `openai_terra_local_gate` aceita candidata já validada em certas falhas/rejeições subjetivas. Rejeição factual explícita bloqueia; falha de rede do editor retorna estado transitório e aguarda nova tentativa.

### Capturas

As quatro imagens foram fornecidas pelo proprietário e convertidas em WebP. Os recortes removem fundo irrelevante, entrada de mensagens e convite do grupo WhatsApp. Não há alteração generativa, distorção nem reconstituição de texto. Links visíveis de produtos fazem parte da evidência, não são hiperlinks da página. Identidades exibidas são dos próprios projetos; não há participantes identificados, IDs de chat, tokens ou credenciais. As imagens mantêm proporções e podem ser ampliadas em `dialog` por teclado ou toque.

## Inclusão da Fundação e do Centro Educacional — 2026-11-14

Em 14/11/2026, foram acrescentados dois cases ao catálogo: **Fundação Ricardo Moysés Jr.** (`fundacao-rmj`) e **Centro Educacional Ricardo Moysés Jr.** (`centro-educacional-rmj`). O catálogo passa a ter **16 registros, 15 projetos visíveis e 15 páginas de cases**, totalizando **30 páginas indexáveis**. São dez projetos web cadastrados, contando os oito anteriores e as duas propostas; a Rota do Faturamento permanece oculta. Esta inclusão foi preparada localmente, sem deploy.

Os dois cases organizam a apresentação em **site antigo → nova proposta → CMS previsto**. Os links oficiais identificam a referência anterior; não são links para a nova proposta. A comparação descreve a reorganização do conteúdo e a direção visual, sem apresentar a nova versão como publicada ou o CMS como disponível em produção.

| Case | Evidências locais consultadas | Referência pública anterior | Estágio e limites |
| --- | --- | --- | --- |
| Fundação Ricardo Moysés Jr. | `/home/ferraz/Repositories/forgejo/fundacao-rmj/README.md`; `src/data/content.ts`; `src/components/admin-shell.tsx`; `src/components/admin-dashboard.tsx`; `src/lib/types.ts`; `docs/asset-sources.json` | [fundacao.ricardomoysesjr.org.br](https://fundacao.ricardomoysesjr.org.br/) | Portal e painel editorial demonstrativo em Next.js, React e TypeScript, exportados como arquivos estáticos. A demonstração contém notícias, destaques, página inicial, mídias, programas, eventos, transparência, mensagens, perfis e histórico. Edições ficam no `localStorage`; não há backend, banco de dados ou autenticação real. O agendamento não publica automaticamente e os formulários não enviam mensagens. A implementação do CMS para produção permanece futura. O endereço de rede interna documentado no repositório não é oferecido como acesso público. |
| Centro Educacional Ricardo Moysés Jr. | `/home/ferraz/Repositories/forgejo/NEW_CERMJR/.docs/design-systems.md`; `.docs/site-estatico.md`; `src/components/sections/hero.jsx`; componentes de notícias, galeria, tour e contato; `public/assets/media-sources.json`. O repositório `/home/ferraz/Repositories/forgejo/CERMJR` registra a versão visual anterior. | [novo.centroeducacionalrmjr.com.br](https://novo.centroeducacionalrmjr.com.br/) | Nova proposta de frontend com composição editorial, creme, amarelo e fotografias reais, preservando marca, conteúdo, rotas e serviços próprios. Apesar do subdomínio `novo`, a referência pública é o site anterior à proposta local. O CMS é uma etapa futura; não existe painel implementado nessa aplicação. O formulário prepara uma mensagem no aplicativo de e-mail, sem backend, confirmação de recebimento ou agendamento automático. A navegação pública aos portais acadêmicos não comprova integração ou autenticação nesses serviços. |

As duas referências públicas foram consultadas em 14/11/2026. O documento `site-estatico.md` da escola registra a origem do conteúdo em 22/09/2026 e a versão estática anterior; a implementação corrente consultada usa Next.js. As datas históricas do conteúdo não foram tratadas como atualização editorial atual nem como disponibilidade vigente de matrículas.

### Fotografias institucionais

As capas adicionadas são fotografias existentes nos repositórios de origem, convertidas em WebP: `fundacao-rmj/public/hero-original.jpg`, com saída de **900 × 705 px**, e `NEW_CERMJR/public/assets/media/17de0a55-WhatsApp-Image-2022-07-18-at-20.14.39.jpeg`, com saída de **640 × 461 px**. As referências originais estão em `docs/asset-sources.json` da Fundação e `public/assets/media-sources.json` da escola. **Não são screenshots dos sites antigos ou das novas propostas.** A apresentação não atribui às fotografias evidência de uma interface publicada. Nenhuma imagem de painel administrativo com dados pessoais foi copiada.

## Preservação das versões antes e depois — 2026-11-15

Foram salvas as páginas iniciais dos sites oficiais em uso em 15/11/2026 e das duas propostas locais. O escopo é a página inicial com seus recursos de apresentação, não um espelhamento de todas as páginas, serviços ou áreas administrativas. As cópias de apresentação ficam disponíveis pelos links Antes e Depois dos cases e das fichas da home.

| Instituição | Antes | Depois | Recursos locais |
| --- | --- | --- | --- |
| Fundação | `/versoes/fundacao-rmj/2026-11-15/antes/`, obtida de `https://fundacao.ricardomoysesjr.org.br/` | `/versoes/fundacao-rmj/2026-11-15/depois/`, obtida da exportação de `fundacao-rmj`, revisão `daf87c7e92d6c3b354da44df6e9d02991a74d46e` | 144 no antes; 10 no depois |
| Centro Educacional | `/versoes/centro-educacional-rmj/2026-11-15/antes/`, obtida de `https://novo.centroeducacionalrmjr.com.br/` | `/versoes/centro-educacional-rmj/2026-11-15/depois/`, obtida do HTML pré-renderizado e recursos de `NEW_CERMJR`, revisão `6770c537b40bd8df6d8b047b24dea68fa6d6a07f` | 43 no antes; 14 no depois |

O [manifesto público](../public/versoes/manifest.json) registra as origens, a data, o escopo, as revisões das propostas, o inventário e hashes SHA-256. Não houve falha na obtenção dos 211 recursos. Os quatro ZIPs em `revisao/antes-depois/2026-11-15/` preservam o HTML e os recursos originais, com manifesto próprio; não são copiados para `dist/`.

As apresentações derivadas mantêm o conteúdo e os estilos, com os recursos visuais resolvidos localmente. Scripts, incorporações externas, rastreadores, envio de formulários e navegação do site de origem estão desativados. Uma faixa identifica a versão, a data, o escopo e os links para o case e a outra versão. Isso permite consultar o registro sem depender de alterações futuras nos domínios oficiais. A versão Depois continua identificada como proposta; o CMS não passou a ser operacional.

O arquivador está em [scripts/archive-institution-sites.py](../scripts/archive-institution-sites.py), com dependências `requests` e `beautifulsoup4`. Uma versão registrada não é sobrescrita; futuras preservações devem usar outra data. `--resume-incomplete` recupera somente capturas interrompidas ainda não registradas. A exportação valida o manifesto, gera rotas explícitas e aplica CSP sem scripts, formulários, conexões ou frames às cópias. As versões recebem `noindex,nofollow` e permanecem fora do sitemap e do cadastro de métricas.

A build passou, assim como **3.273 verificações estáticas**, incluindo quatro versões, recursos locais, links, CSP e roteamento. A integridade dos ZIPs e dos hashes foi conferida. A revisão visual em navegador ficou indisponível nesta sessão. Não houve publicação remota.

### Correção da apresentação da Fundação — 2026-11-16

A cópia Depois da Fundação continha os sete blocos da página inicial em um segmento oculto de streaming do React, depois do rodapé. O conteúdo principal exibia apenas “Preparando esta história...”, pois o script que moveria os blocos para o lugar correto foi removido durante a preservação. A verificação anterior de arquivos e links não detectava essa dependência.

Os blocos foram colocados dentro do conteúdo principal, na posição da mensagem de carregamento, antes do rodapé. O arquivador agora resolve os segmentos concluídos antes de retirar os scripts e rejeita capturas com conteúdo ainda pendente. A validação da exportação também verifica se restaram segmentos ocultos ou limites de streaming por resolver.

A correção altera somente a apresentação derivada e seu `presentationSha256` no manifesto público. A data de captura, os recursos visuais, o ZIP original e seu `archiveSha256` permanecem preservados. A cópia continua sem scripts ativos, formulários ou navegação do site de origem.
