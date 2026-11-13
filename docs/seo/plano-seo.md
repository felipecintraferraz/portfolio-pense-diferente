# Plano de SEO — Pense Diferente

Planejado em 06/11/2026, antes da geração das páginas. Execução em um único agente, sem delegação. Pesquisa e implementação usam ferramentas gratuitas; nenhum serviço pago foi contratado.

## Diagnóstico e fonte

- Git inicial limpo, HEAD `9033ddc`. Não havia AGENTS.md no repositório ou nos ancestrais consultados; `.agents/` e `.codex/` estavam vazios.
- Inicialmente `dist/` era a fonte manual, sem build. `dist/index.html`, `site.js`, `projetos.js`, CSS e assets eram publicados pelo Git/SSH em `public_html/dist`; a `.htaccess` de `public_html` expunha URLs sem `/dist/`.
- URLs editoriais existentes: `/` (apresentação, serviços, projetos, contato) e `/privacidade.html` (política). Sitemap com ambas, data 05/11. `robots.txt` permitia a home e assets e bloqueava API e caminhos legados.
- Home com título, descrição, canonical próprio, `pt-BR`, um H1, headings por seção, Open Graph, Twitter card e `ProfessionalService` em JSON-LD. A política tinha metadados próprios, sem navegação completa.
- Links internos iniciais eram majoritariamente âncoras. A grade era vazia no HTML; JavaScript inseria quatro projetos, a expansão inseria os demais e cliques preenchiam o dialog. Capturas e descrições de GarimpBot/Argos estavam no HTML, mas escondidas até o script ajustar as flags.
- Catálogo: 14 registros, 13 visíveis. Rota do Faturamento deve continuar oculta. Sites de terceiros são demonstrações de trabalho e não têm disponibilidade ou resultados comerciais garantidos por este case.
- Formulário existente usa PHP, SMTP, CSRF, origem, honeypot, limites, idempotência e Turnstile. Nenhuma mudança de contrato ou de destinatário é necessária. Páginas internas apontarão para `/#contato`.
- Evidências de produção e laboratório são registradas separadamente em `medicao.md` e `validacao.md`; notas históricas não substituem medição atual.

## Pesquisa qualitativa e arquitetura

Buscas públicas em português em 06/11/2026: “criação de sites Juiz de Fora agência site institucional orçamento”, “automação Telegram WhatsApp integração sistemas desenvolvimento sob medida” e “site ou landing page para empresa diferenças”. Amostra exploratória: não é uma auditoria de posições, volume ou dificuldade.

Apresentações observadas nas próprias páginas dos fornecedores: [Criação de Sites Juiz de Fora](https://www.criacaodesitesjuizdefora.com.br/loja/sites-institucionais/criacao-de-sites-institucionais/), [WSWD](https://wswd.com.br/orcamento/), [CWMTI](https://cwmti.com/desenvolvimento/) e [TeleZap](https://telezzap.com/). A amostra oferece escopos, caminhos para orçamento e distinções de automações. Não foram usados seus preços, promessas nem textos. Inferência editorial: uma oferta explícita com cases e dependências é mais útil ao contratante do que multiplicar páginas por cidade.

O mapa completo de intenção, público, termos, metadados, evidências, conteúdo exclusivo, entradas, saídas, CTA, prioridade e sobreposição está em `mapa-de-paginas.csv`. Termos são hipóteses qualitativas, sem volume conhecido.

1. **P1:** cinco serviços em `/servicos/`, indexados em um hub; criação de sites combina intenção nacional e Juiz de Fora na mesma URL. Landing pages atende uma oferta específica. Automações reúne mensageria e integração; sistemas trata aplicação própria; IA trata interpretação, produção e avaliação.
2. **P1:** `/projetos/` com todos os cases publicados no HTML. Cada case tem URL, contexto, objetivo, solução, decisões, estágio e CTA. Os 13 registros visíveis têm material distinto: sete experiências web e seis sistemas. Rota continua fora da geração e do sitemap. Páginas geradas não representam acesso aos sistemas privados.
3. **P2:** `/guias/` e dois artigos: escolha entre site e landing page (decisão anterior à compra) e preparação do briefing (facilita proposta e integrações). Têm exemplos do próprio portfólio e links comerciais. Não publicamos artigo genérico de custo sem conhecer o escopo; os fatores já são respondidos nos serviços e no briefing.
4. **P2:** nenhuma página própria de Perfil da Empresa no Google nesta rodada. O serviço aparece na home e no formulário, mas falta material específico para justificar uma URL. Não recomendar cadastro da própria Pense Diferente enquanto não houver atendimento presencial elegível comprovado.

## Decisões de implementação

- Stack atualizada em 13/11/2026 para Next.js 16 + React 19, App Router e exportação estática, preservando backend PHP e apresentação. As fontes ficam em `app/`, `components/`, `site/content.mjs` e `site/projects.mjs`; CSS, assets e scripts progressivos ficam em `public/`, e PHP em `server/api/`. `npm run build` exporta o Next e prepara `dist/`, incluindo a página 404 também na raiz para o ErrorDocument físico do LiteSpeed. As URLs de CSS/JS mantêm hash do conteúdo, e os bundles Next usam `/_next/`. Não editar HTML gerado diretamente.
- Fonte do catálogo continua única: `site/projects.mjs`, que também gera `public/projetos.js` para as interações existentes. Flags de visibilidade determinam páginas e links no build; qualquer alteração editorial exige regenerar. `site/generated.json` registra as páginas exportadas, e a preparação remove saídas obsoletas para não manter cases ocultados.
- Home mantém capa, composição, quatro trabalhos iniciais, filtros/modais progressivos e contato; adiciona links comerciais, portfólio completo e guias. Índice tem todos os cases no HTML; filtros só ocultam elementos existentes. Acionadores de modal serão links de verdade, com clique modificado e nova aba preservados.
- URLs novas com barra final. Variantes equivalentes sem barra e `/index.html` redirecionam para a canônica. `/privacidade.html` é preservada. Legado `/dist/` mantém caminho equivalente; inexistentes retornam 404, sem fallback para home. As regras precisam de Apache real e leitura de produção, não apenas `php -S`.
- Schema: `Organization`, `WebSite`, `WebPage`, `BreadcrumbList`, `Service` e `Article`, ligados por `@id`. Sem endereço completo, preços, ratings, coordenadas ou perfis inventados. Juiz de Fora aparece como contexto visível; atendimento é remoto nacional. Sem FAQPage para tentar obter rich results: FAQs serão conteúdo visível. Validade Schema.org não equivale a elegibilidade do Google.
- `lastmod` vem de data editorial explícita, nunca do relógio do build. Privacidade foi atualizada em 06/11 pela inclusão do tracker; alterações futuras devem usar a data real do texto. Sitemap contém somente páginas canônicas válidas e indexáveis; 404 fica fora.
- Sem APIs de SEO pagas ou envio externo de teste do formulário. Durante a execução, o proprietário pediu e escolheu um tracker próprio e gratuito: foi incluída medição agregada e painel privado, com atualização pontual da privacidade e instrumentação opcional depois do sucesso real do SMTP. Detalhes e limites em `medicao.md`. As proteções do formulário são preservadas.

## Calendário de 90 dias

Capacidade proposta: uma pessoa responsável, revisão semanal de 30 minutos e um material a cada duas semanas, com pausa para corrigir problemas detectados. Datas a partir da publicação, sem obrigação de publicar conteúdo sem evidência.

| Período | Trabalho | Objetivo comercial e controle |
| --- | --- | --- |
| Dias 1–7 | Conferir URLs prioritárias, sitemap e acesso GSC; revisar serviços/cases com responsável | Garantir que páginas de contratação sejam descobertas e estejam corretas |
| Dias 8–14 | Divulgar o guia de formatos em perfis já existentes, após aprovação | Ajudar quem ainda escolhe entre apresentação institucional e oferta dedicada |
| Dias 15–28 | Publicar uma apresentação do AutoKar com link para o case; revisar primeiras consultas | Mostrar experiência local verificável, sem alegar resultado do cliente |
| Dias 29–42 | Próxima pauta: “Quais tarefas vale automatizar primeiro?”; exemplos de alertas de pedidos e relatórios | Qualificar pedidos de automação com evento, dados e exceções definidos |
| Dias 43–56 | Próxima pauta: “Formulário, agenda e atendimento: como definir o fluxo?” | Diferenciar link externo de integração e preparar escopos executáveis |
| Dias 57–70 | Revisar guia de briefing e páginas com impressões; publicar apresentação GarimpBot/Argos com autorização do responsável | Relacionar qualidade e limites da IA aos processos reais; usar apenas capturas já autorizadas |
| Dias 71–84 | Próxima pauta, condicionada às perguntas recebidas: “O que considerar no custo e na manutenção de um site?” | Explicar responsabilidades e custos recorrentes sem tabela inventada |
| Dias 85–90 | Comparar janela de 28 dias com a anterior; corrigir títulos e links quando dados justificarem | Priorizar páginas que já aparecem para buscas pertinentes, sem metas artificiais |

Conteúdos futuros não são gerados nesta rodada. Revisar fatos, links e estágio dos cases antes de cada divulgação. Não atualizar datas só para simular novidade.

## Autoridade e divulgação gratuitas

- Atualizar links nos perfis profissionais/empresariais já existentes após o responsável aprovar o destino. Esses perfis não foram presumidos nem alterados.
- Preparar pequenas apresentações do problema, solução e limite de um case, apontando para sua página. Usar os próprios projetos como evidência, sem promessas de retorno.
- Em conversas que já existam com clientes e parceiros, apresentar o case pertinente e abrir espaço para indicações. Não foi autorizada comunicação externa nesta tarefa.
- Avaliar participações gratuitas abertas em associações empresariais, comunidades de tecnologia e encontros locais de Juiz de Fora; conferir pertinência, disponibilidade e eventual custo antes de aderir. Não cadastrar em diretórios em massa.
- Crédito no site de um cliente somente com autorização dele e quando útil ao visitante. Não trocar esse crédito por promessas nem comprar links.
- Perfil da Empresa no Google: a fonte informa atendimento remoto; não há comprovação de contato presencial. A [regra oficial de elegibilidade](https://support.google.com/business/answer/13763036) exige contato presencial, salvo exceções. Confirmar modelo real antes de qualquer recomendação; não usar endereço fictício.

## Referências oficiais consultadas em 06/11/2026

- [Guia inicial](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) e [conteúdo útil](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).
- [Links rastreáveis](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) e [conteúdo adiado](https://developers.google.com/search/docs/crawling-indexing/javascript/lazy-loading): conteúdo essencial não deve depender de clicar.
- [Canonicals e consolidação](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
- [Dados estruturados](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data): marcação precisa corresponder ao conteúdo, sem garantir apresentação especial.
- [Políticas de spam](https://developers.google.com/search/docs/essentials/spam-policies): evitar páginas de entrada repetitivas e conteúdo em escala sem valor.
- [Search Console](https://developers.google.com/search/docs/monitor-debug/search-console-start): indexação e desempenho são verificações distintas.

Consulte `medicao.md` para acesso e acompanhamento e `validacao.md` para resultados executados, inclusive limitações.

Fontes específicas adicionais consultadas: [Organization](https://developers.google.com/search/docs/appearance/structured-data/organization), [Article](https://developers.google.com/search/docs/appearance/structured-data/article) e [Service](https://schema.org/Service). Nenhum recurso enriquecido é prometido.
