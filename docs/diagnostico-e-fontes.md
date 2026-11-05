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
