# Contexto e funcionalidades

Atualizado em 13 de novembro de 2026 para a migração local Next.js + React. Este documento descreve o código e os arquivos locais. Verificações de produção mencionadas são evidências já registradas no repositório, não novos testes externos realizados nesta análise.

## Propósito e limites do produto

A Pense Diferente se apresenta como um estúdio de tecnologia de Juiz de Fora, com atendimento remoto para pequenos negócios e prestadores de serviços de todo o Brasil. A criação de sites profissionais é a porta de entrada da oferta, complementada por sistemas sob medida, automações, integrações e inteligência artificial aplicada.

O site tem três objetivos: explicar a atuação do estúdio, demonstrar competências por meio de projetos e captar solicitações comerciais. A jornada principal consiste em explorar projetos ou serviços, compreender o problema e a abordagem, escolher um assunto e enviar uma descrição da necessidade ao e-mail institucional.

A implementação usa Next.js 16 + React 19, App Router e exportação estática, com o backend PHP de contato por SMTP preservado. A interface é construída em JSX com CSS e scripts progressivos existentes; a build gera o HTML publicável. Não executa os sistemas privados descritos no portfólio e não chama seus modelos de IA, APIs ou canais de mensagem. As demonstrações são conteúdo editorial e capturas locais. Não há cadastro de clientes, painel comercial, checkout, cálculo de preço ou contratação automática.

Fontes principais: [README](../README.md), [home em JSX](../components/home-page.jsx), [modelos de páginas internas](../components/inner-pages.jsx), [catálogo editorial](../site/projects.mjs), [serviços e guias](../site/content.mjs), [comportamento da interface](../public/site.js) e [aplicação de contato](../server/api/contact-app.php). A procedência dos cases está em [diagnóstico e fontes](diagnostico-e-fontes.md).

## Organização da página e navegação

| Destino | Conteúdo | Ações disponíveis |
| --- | --- | --- |
| `#topo` | Início do documento, cabeçalho e capa | Retorno pela marca ou pelo rodapé |
| `#conteudo` | Conteúdo principal | Atalho “Ir para o conteúdo” |
| `#projetos` | Portfólio de 13 projetos visíveis entre 14 cadastrados | Filtrar, expandir, abrir fichas e visitar os sites públicos |
| `#automacoes` | GarimpBot e Argos.base em destaque | Ler processos, ampliar capturas, abrir fichas e explorar outras automações |
| `#servicos` | Quatro frentes de atuação e exemplos por setor | Pré-selecionar um interesse no formulário |
| `#sobre` | Apresentação do estúdio e processo | Conhecer a forma de trabalho e avançar ao contato |
| `#contato` | Solicitação comercial e e-mail institucional | Enviar formulário ou abrir o programa de e-mail |
| `/projetos/` | Índice completo e páginas dos cases | Ler contexto, decisões, estágio e limites de cada projeto |
| `/servicos/` | Índice e cinco serviços | Conhecer escopo, exemplos e perguntas frequentes |
| `/guias/` | Índice e dois guias | Preparar decisões e informações para uma proposta |
| `/privacidade.html` | Página própria de privacidade | Consultar tratamento de dados e canal de direitos |

As seções institucionais pertencem à mesma página, acessadas por âncoras. O cabeçalho acompanha a rolagem por `position: sticky`, com navegação após a marca e ação comercial à direita em desktop. Capa e seção institucional também oferecem links ao contato.

O rodapé informa “Pense Diferente · Juiz de Fora, MG”, e-mail, link de privacidade e “© 2026 Pense Diferente. Todos os direitos reservados.” A versão atual não usa `Ltda.`. O ano é conteúdo estático dos componentes.

### Menu móvel

Em larguras de até 640 px, os quatro links de navegação ficam em um menu recolhível, e o botão comercial do cabeçalho é ocultado. As ações de orçamento da capa e o contato ao final permanecem disponíveis.

O botão alterna ícone, nome acessível e `aria-expanded`. O menu fecha ao selecionar um link, clicar fora do contêiner do cabeçalho ou pressionar Escape quando a ficha de projeto não estiver aberta. Nesse fechamento por Escape, o foco retorna ao botão. O menu não é modal e não impede interação com o restante do documento.

### Capa, movimento e identidade

A chamada “Sites para ser encontrado. Tecnologia para ir além.” associa presença digital à evolução da operação. A legenda “De Juiz de Fora para todo o Brasil” reforça origem e alcance do atendimento. A composição preserva fundos pretos, acentos verde-lima, Manrope e Space Grotesk locais.

A ilustração SVG da capa é decorativa, com órbitas e escultura animadas, e usa `aria-hidden="true"`. Animações, transições e rolagem suave são desativadas quando a preferência de movimento reduzido está ativa. Alguns blocos recebem animação de entrada por `IntersectionObserver`; isso não depende de chamadas externas.

## Portfólio e catálogo de 14 projetos

O catálogo está em `projectData`, no módulo [site/projects.mjs](../site/projects.mjs). A preparação gera `public/projetos.js` para as interações preservadas. Os oito primeiros registros descrevem sites públicos; os seis seguintes são sistemas particulares, sem link de acesso. Os estágios apresentados pelos sistemas são parte da informação editorial, com fontes e revisões registradas em [diagnostico-e-fontes.md](diagnostico-e-fontes.md).

| Ordem / ID | Projeto | Categoria ou categorias | Contexto e estado apresentados |
| --- | --- | --- | --- |
| 01 / `linave` | Linave Vieira | Institucional | Presença digital para médicos e profissionais da saúde; ficha contextualiza pediatria e oncologia pediátrica |
| 02 / `nagomi` | Nagomi | Plataforma | Comércio e produtos personalizados; escolha, personalização e acompanhamento do pedido |
| 03 / `autokar` | AutoKar | Institucional | Oficina e serviços automotivos; serviços, diagnóstico e contato local |
| 04 / `magnatas` | Clube dos Magnatas | Plataforma | Conteúdo editorial, feed e comunidades |
| 05 / `rota` | Rota do Faturamento | Vendas | Oferta de consultoria estratégica individual; temporariamente oculta (`visible: false`) |
| 06 / `dpv` | Código DPV | Vendas | Livro e método de descoberta, pesquisa e venda |
| 07 / `nautubone` | Nautubone | Vendas | Ofertas localizadas para Sérvia, Bósnia e Herzegovina, Montenegro, Kosovo e Turquia |
| 08 / `varixly` | Varixly | Vendas | Oferta adaptada ao idioma e à moeda da Tailândia |
| 09 / `garimpbot` | GarimpBot | IA e automação | Curadoria Amazon BR, criação/avaliação de headlines e publicação WhatsApp; **solução demonstrável** |
| 10 / `argosbase` | Argos.base | IA e automação | Indicadores, histórico, análise e relatórios Telegram; **solução demonstrável** |
| 11 / `adcombo` | AdCombo Sales Bot | Automação | Pedidos, postbacks, alertas e relatórios Telegram; **funcionalidades implementadas** |
| 12 / `ideiabase` | IDEIABASE Data Gateway | Plataforma | Ingestão, normalização e APIs com procedência; **núcleo implementado e validado** |
| 13 / `gatc` | GATC Intelligence | IA e automação | Análise de dados publicitários e relatórios; **em validação progressiva** |
| 14 / `argosplatform` | Argos Platform | Plataforma | Evolução para plataforma multiusuário; **em desenvolvimento** |

Não há estatísticas de faturamento, conversão ou resultados privados no catálogo. Sistemas Modulares foi excluído do portfólio porque, segundo o diagnóstico registrado, seu repositório estava vazio. A leitura deste projeto não revalida o funcionamento dos sistemas de origem nem a disponibilidade atual de seus links.

### Estado inicial, expansão e filtros

No carregamento, “Todos” está ativo, são renderizados Linave Vieira, Nagomi, AutoKar e Clube dos Magnatas, o contador mostra “4 de 13 projetos” e o botão oferece a expansão dos projetos visíveis. Todos os dados já estão carregados no navegador: não há paginação remota ou busca textual.

Ao expandir, o foco vai ao quinto cartão visível, Código DPV, e o navegador procura trazê-lo à área visível. A expansão continua ativa ao trocar de filtro e voltar a “Todos”. Não há ação de recolhimento; recarregar a página restaura o estado inicial. Filtro e expansão não são persistidos no endereço ou em armazenamento local.

| Filtro | Regra / resultado atual |
| --- | --- |
| Todos | Quatro iniciais ou 13 após expansão |
| Sites institucionais (`institucional`) | 2: Linave Vieira e AutoKar |
| Páginas de venda (`vendas`) | 3 visíveis: Código DPV, Nautubone e Varixly |
| Plataformas e sistemas (`plataforma`) | 4: Nagomi, Clube dos Magnatas, IDEIABASE Data Gateway e Argos Platform |
| Automações e integrações (`automacao`) | 4: GarimpBot, Argos.base, AdCombo Sales Bot e GATC Intelligence |
| Inteligência artificial (`ia`) | 3: GarimpBot, Argos.base e GATC Intelligence |

As categorias se sobrepõem: GarimpBot, Argos.base e GATC participam dos filtros de IA e automação. O código usa `categories` quando presente e, nos demais registros, um vetor contendo `category`. Por isso, somar os totais de filtros não corresponde ao total de projetos visíveis. A flag `visible` é aplicada antes da filtragem e da geração dos cases.

Nos filtros específicos, todos os itens correspondentes aparecem e o botão de expansão fica oculto. Selecionar um filtro já ativo não renderiza novamente. Os botões usam `aria-pressed`, e a contagem é atualizada em região `aria-live="polite"`.

O link “Explorar outros sistemas”, ao final das demonstrações, navega para `#projetos` e aplica o filtro `automacao` por `data-explore`.

### Cartões e fichas

Os cartões compartilham [componentes de projetos](../components/projects.jsx) e contêm setor, título, resumo, capa e, quando existe, um rótulo de maturidade. Na home, a área principal é um link real para o case, aprimorado para abrir a ficha; cada card mantém um link de leitura do case. Nas páginas internas, os links navegam diretamente ao case. A ficha dos projetos públicos oferece “Visitar site” em nova aba, com `rel="noopener noreferrer"`; nos particulares, informa “Projeto particular · sem acesso público”.

Capas públicas são composições editoriais com imagem e domínio. Capas técnicas usam captura ou diagrama de etapas. A capa visual dos cartões é decorativa para tecnologias assistivas; o texto visível do link identifica o projeto.

Um único `<dialog id="case-dialog">` é preenchido dinamicamente para todos os projetos. A ficha recebe capa, setor, título, resumo, objetivo e abordagem. Sistemas podem acrescentar seções explicativas (`details`) e galerias (`gallery`). Seu rodapé mostra a maturidade, e o aviso de acesso particular fica visível. O botão externo é ocultado e seu `href` removido quando o registro não possui URL.

A ficha abre por `showModal()` e volta ao início da rolagem a cada abertura. Os botões “Conhecer o sistema” dos destaques abrem a mesma ficha usada pelo cartão. O fechamento ocorre pelo botão, por Escape nativo ou por clique cujo alvo seja o próprio `dialog`, inclusive na área externa. O foco retorna ao acionador original. Cada projeto visível também tem uma URL `/projetos/<slug>/`, utilizável sem JavaScript, com contexto, solução, decisões, estágio e links relacionados. Abrir a ficha na home não altera o histórico da página.

## Demonstrações de automações e IA

A seção `#automacoes` explica GarimpBot e Argos.base com textos, etapas, rótulos de maturidade, quatro capturas WebP locais e detalhes expansíveis por `<details>`. A pessoa explora evidências e descrições; não fornece prompts nem dispara uma execução dos sistemas.

### GarimpBot

A demonstração descreve seleção de ofertas da Amazon Brasil, conferência de preço, estoque, imagem e link, criação da headline e distribuição editorial no WhatsApp pela Evolution API. Categorias, scoring, histórico de publicação, memória de marcas e quarentena apoiam a curadoria e reduzem repetição.

O fluxo editorial mostrado tem cinco etapas: entender o produto, criar alternativas, conferir e avaliar, escolher e publicar. O texto informa a implementação documentada com GPT-5.6 Terra/xhigh gerando **até três** candidatas e GPT-5.6 Sol/high editando e avaliando de forma independente. Esses nomes e configurações são declarações do case registrado, não uma integração ou recomendação de modelo deste site.

A pontuação editorial é consultiva, enquanto fatos e estrutura são regras eliminatórias. O fallback pode usar uma candidata já aprovada localmente em certas falhas técnicas ou rejeições apenas subjetivas; rejeição factual/estrutural bloqueia esse caminho, e falhas de rede do editor aguardam retentativa. O Telegram é apresentado como painel administrativo opcional, separado do WhatsApp editorial.

As capturas mostram publicações de fones e de relógio GMT, relacionando função e contexto de uso às headlines. O sistema aparece como “Solução demonstrável”, sem acesso ao grupo, canal ou repositório.

### Argos.base

A demonstração descreve coleta via DataForSEO, séries históricas em SQLite, detecção de alterações relevantes, interpretação por IA e entrega no Telegram. A watchlist documentada contém 23 termos, com acompanhamento do Brasil e das 27 UFs.

O digest diário é texto interpretado por GPT-5.6 Terra; os fechamentos periódicos contam com GPT-5.6 Sol e PDFs/gráficos produzidos programaticamente. O fluxo diário não gera PDF. A descrição inclui limite persistente de orçamento de APIs, estado salvo antes da entrega, recuperação e idempotência.

Os índices representam interesse relativo, sem equivaler a volume absoluto de busca, vendas ou garantia de conversão. As duas capturas exibem análise e relatório semanal no Telegram e a identidade do grupo particular. O estágio apresentado também é “Solução demonstrável”.

### Limites dos demais sistemas

- **AdCombo Sales Bot:** registra identificador de pedido por webhook, recebe mudanças por postback, mantém estados em SQLite e avisa aprovações no Telegram com controle de duplicidade. A ficha descreve tabelas PNG com Matplotlib às 13h e 22h, no fuso `America/Sao_Paulo`, ou por comando. A integração demonstrada é AdCombo; isso não comprova outros conectores ou homologação atual em produção.
- **IDEIABASE Data Gateway:** descreve adaptadores, normalização, último snapshot válido em PostgreSQL, origem/idade/histórico e leitura autenticada por API. MCP privado e adaptadores AdCombo/MonadLead têm evidências registradas. Novas fontes dependem de gates; a V1 não depende de IA generativa.
- **GATC Intelligence:** apresenta coleta de informações públicas do Google Ads Transparency Center, classificação, estatísticas, gráficos e PDF. Gates reais registrados cobriram 10, 100 e 500 criativos; o teto de 10.000 permanece pendente. IA e Telegram existem como etapas opcionais, porém estavam desativados nesses gates. Enriquecimento depende de URLs disponíveis; o projeto não mede conversão, gasto ou dados privados de anunciantes.
- **Argos Platform:** distingue o núcleo existente de coleta, variações, gráficos e digest da evolução multiusuário. A arquitetura descrita inclui React, Python, PostgreSQL, gateway, autenticação/2FA, BFF, dashboards e Power BI. A presença de serviços não significa plataforma integralmente homologada ou disponível comercialmente.

### Galeria e ampliação

Botões de captura na página e nas fichas abrem um segundo diálogo, `image-dialog`. O código copia o caminho da imagem e seu texto alternativo, que também identifica o título da ampliação. As imagens mantêm proporções, possuem dimensões declaradas, carregamento lazy e decodificação assíncrona.

A ampliação funciona inclusive sobre uma ficha já aberta. O botão de fechar, Escape e o clique na área externa fecham o diálogo; o foco retorna à captura acionada. Os dois diálogos possuem ciclo explícito de Tab/Shift+Tab entre os controles visíveis, incluindo casos com um único controle. Não há editor de imagem, zoom com escala ajustável ou download específico na interface.

## Serviços, exemplos por setor e processo

As quatro frentes comerciais podem originar projetos independentes. Escopo, integrações e viabilidade são definidos por negócio; as listas não representam recursos disponíveis para executar neste site.

| Frente | Exemplos apresentados | Seleção aplicada ao contato |
| --- | --- | --- |
| Presença | Sites profissionais, páginas de venda, campanhas, SEO técnico e Perfil da Empresa no Google | `Site profissional` |
| Operação | Aplicações sob medida, painéis, bancos de dados, catálogos, pedidos e fluxos internos | `Sistema ou plataforma` |
| Integrações | Bots WhatsApp/Telegram, notificações, relatórios recorrentes, APIs e webhooks | `Automação ou integração` |
| Inteligência | Interpretação de dados, produção editorial, classificação e avaliação de qualidade | `Inteligência artificial aplicada` |

Os quatro links de serviço têm `href="#contato"` e `data-interest`. Ao clicar, atribuem o interesse ao campo correspondente antes da navegação por âncora. A pessoa pode alterar a escolha depois. Os links gerais de contato preservam a seleção existente.

Prestadores de serviços, comércio e alimentação recebem exemplos de orçamento/agendamento, catálogo/pedidos e cardápio/retirada/entrega. Esses blocos são informativos, sem filtro ou seleção própria.

“Quem somos” descreve três etapas: entender negócio e jornada; definir/aprovar escopo, prazo, custos e proposta visual; construir, testar e combinar manutenção. Não há painel de acompanhamento dessas etapas. O bloco de depoimentos vazio foi removido da página. Embora `siteConfig` ainda declare `whatsapp` e `testimonials`, o comportamento atual não utiliza esses campos: preenchê-los não ativa WhatsApp nem publica depoimentos.

## Formulário institucional

O contato principal usa [api/contato.php](../server/api/contato.php), que carrega a [aplicação PHP](../server/api/contact-app.php). O destinatário é sempre `contato@pensediferente.tec.br`; a alternativa `mailto:` está visível no contato e rodapé. Não há fluxo de geração local para copiar nem redirecionamento comercial por `wa.me` nesta versão.

### Campos

| Campo | Validação da interface e regra de negócio |
| --- | --- |
| Nome | Obrigatório, de 2 a 100 caracteres |
| E-mail | Obrigatório, `type="email"`, até 254 caracteres |
| Telefone / WhatsApp | Opcional, até 30 caracteres; quando preenchido, aceita dígitos, espaços e `+ ( ) . -`, com comprimento de 7 a 30 |
| Interesse | Obrigatório; seleção deve pertencer à lista aceita pelo servidor |
| Descrição | Obrigatória, de 10 a 3.000 caracteres |
| `website` | Honeypot oculto, deve ficar vazio; não é um campo comercial |

As sete opções de interesse são Site profissional, Página de venda, Perfil da Empresa no Google, Sistema ou plataforma, Automação ou integração, Inteligência artificial aplicada e Quero ajuda para definir. Não há anexos.

O navegador aplica as restrições HTML. O JavaScript remove espaços nas extremidades, confere o comprimento mínimo do nome/descrição e valida o telefone. O servidor repete validações, limita tamanhos, exige UTF-8, rejeita controles e quebras de linha nos campos de linha única e aceita somente interesses de sua allowlist.

### Preparação e disponibilidade

O botão nasce desabilitado. Quando o formulário se aproxima da área visível, um `IntersectionObserver` com `rootMargin: "400px"` chama `prepareContact()`. Sem suporte à API, a preparação é imediata.

A preparação faz GET ao endpoint com JSON, credenciais da mesma origem e `cache: "no-store"`. Se a configuração privada está pronta, o servidor inicia sessão, fornece token CSRF e a interface habilita “Enviar solicitação”. A sessão é preparada sob demanda, evitando o cookie logo na entrada da página.

Se o GET falhar ou não retornar token, o envio continua desabilitado e a interface orienta usar o e-mail. Os campos permanecem disponíveis, mas não existe botão para copiar ou envio alternativo automático. Sem JavaScript, o aviso solicita ativá-lo ou usar o e-mail. Servir o frontend com Python ou abrir o HTML diretamente não executa o PHP de contato.

### Envio e estados da interface

1. O JavaScript impede a submissão HTML, exige validade, token e ausência de envio em andamento.
2. Converte os campos em JSON e gera `crypto.randomUUID()` para uma solicitação nova. Retentativas com o mesmo payload mantêm o identificador; mudanças nos campos geram outro.
3. Exibe “Enviando…” e “Processando sua solicitação…”, desabilitando o botão durante a chamada.
4. Envia POST com `Content-Type: application/json`, `X-CSRF-Token`, `X-Request-ID` e cookie da mesma origem. A interface aborta a espera após 45 segundos.
5. Somente resposta HTTP positiva com `ok: true` produz estado de sucesso e limpa o formulário. Erros mantêm os dados preenchidos; o status recebe foco ao terminar e usa anúncio acessível.

Erros de rede, demora, validação, sessão, frequência, indisponibilidade ou resultado incerto recebem mensagens próprias ou a mensagem retornada pelo servidor. O botão é reabilitado ao terminar uma tentativa. Um erro de sessão exige recarregar conforme a orientação do endpoint, preservando uma cópia do texto.

### Processamento, entrega e duplicidade

O backend utiliza PHPMailer 7.1.1 com SMTP autenticado e TLS verificado, configuração fora da pasta pública, remetente autorizado e `Reply-To` com e-mail/nome validados do interessado. O corpo é texto simples/base64; o assunto incorpora apenas o interesse validado. O UUID também compõe a referência e o `Message-ID`.

As proteções incluem HTTPS em produção, origem exata, rejeição de `Sec-Fetch-Site: cross-site`, sessão/CSRF, corpo JSON de até 18.000 bytes, honeypot, espera mínima de dois segundos desde a emissão da sessão, cinco tentativas/IP/hora e 60 globais/hora. SQLite privado guarda estado e HMACs para frequência e deduplicação, sem armazenar o conteúdo comercial.

Solicitações já aceitas retornam confirmação sem novo envio. A combinação do conteúdo com o IP também reconhece repetição na janela de 24 horas, mesmo com outro UUID. Falhas anteriores à chamada do método SMTP `data()` podem permitir retentativa; estados `pending` e `uncertain` bloqueiam reenvio para reduzir duplicidade. Não existe fila de entrega ou recuperação automática em segundo plano. A operação de estados incertos exige conferência da caixa/provedor, conforme [contato e operação](contato-e-operacao.md).

Sucesso na tela significa aceitação pelo serviço de e-mail, não comprovação de leitura ou chegada à caixa de entrada. [O relatório de entrega](relatorio-entrega.md) e a [evidência sanitizada de produção](../revisao/expansao/formulario-producao.json) registram que, em 5 de novembro de 2026, houve envio real por Purelymail, recebimento no INBOX confirmado pelo Message-ID, uma única cópia após reenvio e rejeição de e-mail inválido. Esse é o estado documentado naquela verificação, sem novo envio externo nesta análise.

## Privacidade e canais externos

A [política em JSX](../components/privacy-page.jsx), publicada em `/privacidade.html` e datada de 10 de novembro de 2026, descreve nome, e-mail, interesse, descrição e telefone opcional para responder à solicitação e preparar proposta. O formulário não envia o conteúdo a IA nem o utiliza para treinamento pela aplicação.

O texto comercial não fica no SQLite do site. A proteção conserva impressões criptográficas de IP/tentativas por uma hora e registros de identificação, conteúdo em HMAC e estado por 24 horas. A limpeza acontece durante novos POSTs válidos, podendo ocorrer depois dessas janelas se não houver solicitações posteriores. A mensagem recebida permanece no e-mail institucional segundo o atendimento e as obrigações aplicáveis; o site não executa uma exclusão automática dessa caixa.

O cookie essencial de sessão é temporário, HttpOnly, SameSite=Strict e Secure em produção. Os recursos de medição são opcionais e dependem de autorização. Métricas próprias, Google Analytics e Clarity seguem as finalidades e a configuração descritas em [cookies e privacidade](cookies-e-privacidade.md); sem IDs públicos, os fornecedores externos não são carregados. A política reconhece que a infraestrutura pode manter registros e cookies técnicos. Fontes, imagens e capturas são locais; visitar sites públicos do portfólio leva a serviços independentes, com políticas próprias.

O canal para acesso, correção, exclusão e dúvidas é o e-mail institucional. O gerenciador “Cookies e privacidade”, acessível no rodapé, permite aceitar, recusar ou personalizar os opcionais e adiar a escolha. O formulário funciona sem autorização para opcionais; a página apresenta o aviso de uso dos dados e o link de privacidade antes do envio. Não há painel de direitos nem checkbox obrigatório de consentimento no formulário. Isso descreve a implementação, sem constituir avaliação jurídica de conformidade.

## Indexação e evidências de validação

As 25 páginas indexáveis usam `index,follow` e canonical para o domínio público. [lib/seo.mjs](../lib/seo.mjs) gera metadados Open Graph, imagem de compartilhamento, Twitter Card e JSON-LD em `@graph`: `Organization`, `WebSite`, `WebPage` ou `CollectionPage`, com `BreadcrumbList`, `Service` e `Article` conforme a página. [lib/content.mjs](../lib/content.mjs) reúne os registros usados para gerar robots e sitemap. As datas editoriais são explícitas; a página 404 tem `noindex` e fica fora do sitemap. A publicação documentada usa URLs sem `/dist/`; detalhes de roteamento e restauração estão em [publicacao.md](publicacao.md).

A [revisão da expansão](../revisao/expansao/README.md) registra 43 verificações de navegador locais e 43 em produção, filtros, fichas, ampliação, teclado, formulário, sete larguras e auditorias automatizadas. Os testes de interface simulam respostas do contato, enquanto a suíte SMTP local usa endpoint/PHPMailer reais com servidor sintético. O comprovante de recebimento em produção é evidência separada. Resultados históricos não dispensam uma nova validação após alterações e não representam garantia de acessibilidade universal ou métricas de usuários reais.

O relatório anterior em `revisao/validacao-navegador.json` descreve a versão original de oito projetos e briefing local. Ele não deve ser interpretado como descrição das funcionalidades atuais. Os registros de 503 da primeira publicação também precedem a ativação SMTP posteriormente documentada.
