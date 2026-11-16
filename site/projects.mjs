// Editorial visibility: false hides a project without deleting its record or assets.
// Existing and future records without this flag are visible by default.
export function isProjectVisible(project) {
  return Boolean(project) && project.visible !== false;
}

export function getVisibleProjects() {
  return projectData.filter(isProjectVisible);
}

export const siteConfig = {
  email: "contato@pensediferente.tec.br",
  whatsapp: "",
  testimonials: [],
};

export const projectData = [
  {
    id: "linave", casePath: "/projetos/linave-vieira/",
    visible: true,
    category: "institucional",
    sector: "Saúde · Site institucional",
    title: "Linave Vieira",
    domain: "linavevieira.med.br",
    url: "https://linavevieira.med.br/",
    summary: "Um site para apresentar a profissional e orientar as famílias.",
    objective: "Quando uma família procura atendimento, encontrar informações claras faz diferença. No projeto da Dra. Linave Vieira, reunimos sua apresentação profissional, conteúdo para famílias e os caminhos de contato com o consultório em um só lugar.",
    approach: "Combinamos o retrato profissional com informações sobre pediatria e oncologia pediátrica. Demos espaço às especialidades, ao conteúdo para famílias e aos caminhos de contato, inclusive na versão para celular.",
    details: [
      ["Conteúdo com autonomia", "Desenvolvemos um CMS personalizado para cadastrar eventos e artigos e reunir a gestão de conteúdo em um só lugar. O painel apresenta opções de rascunho e publicação, edição de textos com prévia e uma biblioteca de imagens. A biblioteca também prepara as imagens para serem exibidas em diferentes tamanhos de tela."],
      ["Eventos e agenda", "A área de eventos reúne listas de eventos futuros e passados, além de opções de publicação e inscrições. Uma agenda personalizada também está em desenvolvimento."],
      ["Uma página de links própria", "Como cortesia da Pense Diferente para a Dra. Linave, criamos uma página própria em links.linavevieira.med.br que reúne seus principais links no domínio da médica. Assim, ela dispõe de um endereço próprio sem depender de um agregador de links pago."]
    ],
    relatedLink: { url: "https://links.linavevieira.med.br/", label: "Conhecer a página de links da Dra. Linave" },
    closing: "Você também precisa apresentar seu trabalho e facilitar o contato com quem procura atendimento? Conte para nós o que não pode faltar no seu site.",
    cta: "Conversar sobre meu site", interest: "Site profissional",
    cover: { image: "assets/linave.webp", alt: "Retrato profissional da médica Linave Vieira", kicker: "PEDIATRIA E ONCOLOGIA PEDIÁTRICA", line: "Cuidado em cada fase.", caption: "Saúde e informação para famílias" },
  },
  {
    id: "nagomi", casePath: "/projetos/nagomi/", visible: true, category: "plataforma", sector: "Comércio · Loja digital",
    title: "Nagomi", domain: "nagomi.net.br", url: "https://nagomi.net.br/",
    summary: "Um e-commerce completo para personalizar canecas, da escolha ao preparo para produção.",
    objective: "Um produto personalizado envolve mais do que escolher uma estampa. Na Nagomi, desenvolvemos uma solução completa de e-commerce que organiza a escolha da caneca, a criação da arte e o acompanhamento do pedido.",
    approach: "A vitrine apresenta os produtos e suas possibilidades de personalização. O sistema também trata as mídias enviadas pelo cliente e as prepara em formato adequado para a produção das canecas.",
    // Área administrativa: acrescentar detalhes e capturas quando fornecidos e autorizados.
    // Usar os campos details e gallery; não exibir imagens ou informações provisórias.
    closing: "No seu negócio, cada pedido também passa por escolhas e etapas próprias? Conte para nós como funciona hoje.",
    cta: "Conversar sobre minha operação", interest: "Sistema ou plataforma",
    cover: { image: "assets/nagomi.webp", alt: "Caneca personalizada exibida pela Nagomi", kicker: "PRODUTOS PERSONALIZADOS", line: "Sua ideia. Feita para ficar.", caption: "Da escolha ao primeiro café" },
  },
  {
    id: "fundacao-rmj", casePath: "/projetos/fundacao-ricardo-moyses-jr/", visible: true,
    category: "institucional", categories: ["institucional", "plataforma"],
    sector: "Terceiro setor · Redesign e gestão de conteúdo",
    title: "Fundação Ricardo Moyses Jr.", domain: "Portal institucional · Nova proposta",
    url: "https://fundacao.ricardomoysesjr.org.br/", siteLinkLabel: "Conhecer o site antigo da Fundação",
    maturity: "Nova proposta · CMS a implementar",
    summary: "Do site antigo a um novo portal, com gestão de conteúdo pensada para a equipe da Fundação.",
    objective: "A Fundação Ricardo Moyses Jr. precisa apresentar sua atuação, orientar quem procura apoio e facilitar a participação de doadores e voluntários. O projeto parte do site anterior para reorganizar essas informações e preparar uma rotina de atualização pela própria equipe.",
    solutionTitle: "A nova proposta",
    approach: "A nova apresentação combina fotografias reais, composição editorial, fundos claros e ações em amarelo. A história da Fundação, os programas, as formas de ajudar, os eventos e a transparência ganham espaços próprios, com navegação adaptada ao computador e ao celular.",
    evolution: [
      {
        id: "site-antigo", title: "Antes · O site em uso", status: "Versão salva em 15/11/2026",
        description: "O portal anterior reúne a história da instituição, programas, atendimentos, doações, voluntariado, eventos e notícias. Preservamos sua página inicial com estilos e imagens, para que a referência continue disponível mesmo após a renovação do site oficial.",
        link: { url: "/versoes/fundacao-rmj/2026-11-15/antes/", label: "Veja como era" },
      },
      {
        id: "nova-proposta", title: "Depois · A nova proposta", status: "Proposta salva em 15/11/2026",
        description: "O novo portal reorganiza a leitura entre conhecer a causa, entender os programas e encontrar uma forma de ajudar. Fotografias da instituição, títulos com mais espaço e chamadas visíveis orientam a navegação. A versão salva apresenta a página inicial da proposta, ainda sem substituir o site oficial.",
        link: { url: "/versoes/fundacao-rmj/2026-11-15/depois/", label: "Veja como ficou depois de nossa intervenção" },
      },
      {
        id: "cms", title: "O CMS que será implementado", status: "Painel demonstrativo · operação futura",
        description: "CMS é o painel para a equipe atualizar o site. A interface demonstrativa já apresenta notícias e artigos, destaques da página inicial, biblioteca de mídias, programas, eventos e transparência, além de revisão editorial e perfis de acesso. A implementação operacional ainda precisa conectar banco de dados, autenticação e publicação. Hoje, as alterações da demonstração ficam apenas no navegador; o agendamento não publica conteúdo automaticamente.",
      },
    ],
    closing: "Sua instituição precisa renovar o site e facilitar as atualizações pela equipe? Conte como o conteúdo é mantido hoje.",
    cta: "Conversar sobre meu site", interest: "Site profissional",
    cover: { image: "assets/fundacao-rmj.webp", alt: "Fotografia utilizada na proposta do portal da Fundação Ricardo Moyses Jr.", kicker: "FUNDAÇÃO RICARDO MOYSES JR.", line: "Uma causa. Novos caminhos.", caption: "Site antigo → Nova proposta → CMS" },
  },
  {
    id: "centro-educacional-rmj", casePath: "/projetos/centro-educacional-ricardo-moyses-jr/", visible: true,
    category: "institucional", categories: ["institucional", "plataforma"],
    sector: "Educação · Redesign e gestão de conteúdo",
    title: "Centro Educacional Ricardo Moyses Jr.", domain: "Site da escola · Nova proposta",
    url: "https://novo.centroeducacionalrmjr.com.br/", siteLinkLabel: "Conhecer o site antigo do Centro Educacional",
    maturity: "Nova proposta · CMS planejado",
    summary: "Uma nova apresentação para a escola, preservando seu conteúdo e preparando a futura gestão pelo CMS.",
    objective: "As famílias precisam conhecer a escola, entender sua proposta pedagógica e encontrar informações para o próximo contato. A renovação do site do Centro Educacional Ricardo Moyses Jr. organiza essa jornada, preservando a identidade, os conteúdos e os acessos institucionais existentes.",
    solutionTitle: "A nova proposta",
    approach: "A proposta adota uma apresentação editorial com fundos branco e creme, amarelo nas ações e verde como apoio à marca da escola. Fotografias reais, informações sobre os segmentos de ensino, notícias e galeria ajudam a conhecer a instituição. O caminho para solicitar uma visita aparece com destaque, junto aos acessos acadêmicos já utilizados.",
    evolution: [
      {
        id: "site-antigo", title: "Antes · O site em uso", status: "Versão salva em 15/11/2026",
        description: "A versão anterior contém a apresentação da escola, proposta pedagógica, segmentos, diferenciais, notícias, fotos e acessos ao SisAlu. Preservamos sua página inicial com estilos e imagens. A origem usa o subdomínio “novo”, mas corresponde ao site anterior à proposta deste case.",
        link: { url: "/versoes/centro-educacional-rmj/2026-11-15/antes/", label: "Veja como era" },
      },
      {
        id: "nova-proposta", title: "Depois · A nova proposta", status: "Proposta salva em 15/11/2026",
        description: "O novo frontend preserva a marca e o conteúdo da escola em uma navegação reorganizada. A proposta inclui segmentos de ensino, notícias, fotos e contato, com destaque para a solicitação de visita. A versão salva apresenta a página inicial dessa proposta; o CMS e a publicação definitiva continuam como etapas futuras.",
        link: { url: "/versoes/centro-educacional-rmj/2026-11-15/depois/", label: "Veja como ficou depois de nossa intervenção" },
      },
      {
        id: "cms", title: "O CMS que será implementado", status: "Etapa futura · escopo a definir",
        description: "O CMS previsto permitirá que a equipe mantenha o conteúdo da escola por um painel próprio. Notícias, fotos, informações pedagógicas e documentos são as frentes propostas para a gestão editorial, a detalhar com a instituição. O frontend atual ainda não possui esse painel: autenticação, armazenamento, permissões e fluxo de publicação fazem parte da implementação futura.",
      },
    ],
    closing: "Sua escola precisa apresentar melhor sua proposta e organizar a atualização de informações? Vamos conversar sobre essa rotina.",
    cta: "Conversar sobre meu site", interest: "Site profissional",
    cover: { image: "assets/centro-educacional-rmj.webp", alt: "Atividade com blocos de montar em fotografia utilizada na proposta do Centro Educacional Ricardo Moyses Jr.", kicker: "CENTRO EDUCACIONAL RICARDO MOYSES JR.", line: "Conhecer. Aprender. Crescer.", caption: "Site antigo → Nova proposta → CMS" },
  },
  {
    id: "autokar", casePath: "/projetos/autokar/", visible: true, category: "institucional", sector: "Automotivo · Negócio local",
    title: "AutoKar", domain: "autokarjf.com.br", url: "https://autokarjf.com.br/",
    summary: "Os serviços da oficina, explicados antes do primeiro contato.",
    objective: "Quem procura uma oficina precisa entender o que ela faz e como começar o atendimento. Para a AutoKar, em Juiz de Fora, organizamos os serviços, as etapas de diagnóstico e o caminho de contato em uma apresentação direta.",
    approach: "Usamos a fachada da oficina como referência visual e trouxemos o contexto local para a página. Os tipos de serviço e as etapas de diagnóstico ajudam o visitante a conhecer a oficina antes de entrar em contato.",
    closing: "Seu cliente precisa entender melhor o que você oferece antes de pedir um orçamento? Vamos conversar sobre como apresentar os serviços do seu negócio.",
    cta: "Conversar sobre meu site", interest: "Site profissional",
    cover: { image: "assets/autokar.webp", alt: "Fachada da oficina AutoKar, em Juiz de Fora", kicker: "SERVIÇOS AUTOMOTIVOS", line: "AutoKar", caption: "São Mateus · Juiz de Fora" },
  },
  {
    id: "magnatas", casePath: "/projetos/clube-dos-magnatas/", visible: true, category: "plataforma", sector: "Editorial · Comunidade",
    title: "Clube dos Magnatas", domain: "clubedosmagnatas.com.br", url: "https://clubedosmagnatas.com.br/",
    summary: "Experiências digitais para conteúdo editorial e comunidades.",
    objective: "Reunir a leitura editorial e a participação em comunidades no mesmo ambiente.",
    approach: "O feed combina espaço editorial, conversas e atalhos de descoberta. As seções têm papéis próprios para orientar o visitante entre leitura e participação.",
    closing: "Seu conteúdo e sua comunidade precisam de um espaço próprio? Conte como as pessoas participam hoje.",
    cta: "Conversar sobre minha plataforma", interest: "Sistema ou plataforma",
    cover: { image: "assets/magnatas.webp", alt: "Marca do Clube dos Magnatas", kicker: "REVISTA E COMUNIDADE", line: "Clube dos Magnatas", caption: "Editorial · Feed · Comunidades" },
  },
  {
    id: "rota", visible: false, category: "vendas", sector: "Consultoria · Página de venda",
    title: "Rota do Faturamento", domain: "lsmarketingdigital.com.br", url: "https://lsmarketingdigital.com.br/rota-do-faturamento/",
    summary: "Páginas de venda para especialistas e consultores.",
    objective: "Tornar compreensível uma oferta de consultoria com escopo, público e próximos passos definidos.",
    approach: "A página abre com o problema que leva à consultoria, mostra o formato da sessão e detalha o que a pessoa pode esperar antes de avançar para a reserva.",
    closing: "Sua oferta precisa de uma página que explique os próximos passos? Conte para nós sobre ela.",
    cta: "Conversar sobre minha página", interest: "Página de venda",
    cover: { image: "assets/rota.webp", alt: "Leonardo Santos, responsável pela consultoria Rota do Faturamento", kicker: "CONSULTORIA ESTRATÉGICA", line: "Rota do Faturamento", caption: "Estratégia para a operação comercial" },
  },
  {
    id: "dpv", casePath: "/projetos/codigo-dpv/", visible: true, category: "vendas", sector: "Produto digital · Página de venda",
    title: "Código DPV", domain: "codigo-dpv.lsmarketingdigital.com.br", url: "https://codigo-dpv.lsmarketingdigital.com.br/",
    summary: "Uma landing page de vendas para apresentar o livro e sua proposta.",
    objective: "Uma boa página de venda ajuda o visitante a entender uma oferta antes de tomar uma decisão. Para o Código DPV, criamos uma landing page que apresenta o livro de Leonardo Santos e seu método de descoberta, pesquisa e venda.",
    approach: "Organizamos a leitura em torno da capa, da proposta do livro, das ferramentas do método e da apresentação do autor. As dúvidas finais também têm seu espaço, para que o leitor encontre informações importantes no caminho até a compra.",
    details: [
      ["Uma página com propósito", "A landing page reúne a apresentação da oferta em um só lugar e conduz o visitante pela leitura. Esse formato também pode ajudar a apresentar um curso, serviço ou outro produto de forma clara, com espaço para as informações que fazem diferença na decisão."]
    ],
    closing: "Você tem uma oferta que merece uma página própria? Conte para nós sobre seu produto ou serviço e vamos pensar juntos na sua landing page.",
    cta: "Conversar sobre minha landing page", interest: "Página de venda",
    cover: { image: "assets/dpv.webp", alt: "Capa do livro O Código DPV, de Leonardo Santos", kicker: "LIVRO DE MARKETING", line: "Código DPV", caption: "Descoberta, pesquisa e venda" },
  },
  {
    id: "nautubone", casePath: "/projetos/nautubone/", visible: true, category: "vendas", sector: "Internacional · Páginas localizadas",
    title: "Nautubone", domain: "nautubone.me", url: "https://nautubone.me/",
    summary: "Páginas comerciais adaptadas a diferentes idiomas, moedas e mercados.",
    objective: "Direcionar visitantes de mercados diferentes para a oferta correspondente ao seu país.",
    approach: "Um seletor reúne Sérvia, Bósnia e Herzegovina, Montenegro, Kosovo e Turquia. Cada versão apresenta idioma, moeda e informações de pedido adequados ao mercado.",
    closing: "Precisa apresentar sua oferta para públicos de diferentes mercados? Conte para nós quais são seus desafios.",
    cta: "Conversar sobre minha página", interest: "Página de venda",
    cover: { image: "assets/nautubone.webp", alt: "Embalagem exibida no site Nautubone", kicker: "EXPERIÊNCIA MULTIMERCADO", line: "Nautubone", caption: "País, idioma e moeda" },
  },
  {
    id: "varixly", casePath: "/projetos/varixly/", visible: true, category: "vendas", sector: "Internacional · Página localizada",
    title: "Varixly", domain: "varixly.com", url: "https://varixly.com/",
    summary: "Experiência de venda adaptada ao idioma e à moeda do público.",
    objective: "Apresentar o produto e as condições de pedido a visitantes na Tailândia.",
    approach: "A página usa tailandês e preço em baht. As condições de confirmação do pedido e pagamento na entrega aparecem ao longo da jornada para esclarecer o processo.",
    closing: "Sua oferta precisa falar com um público em outro mercado? Conte para nós o que você quer apresentar.",
    cta: "Conversar sobre minha página", interest: "Página de venda",
    cover: { image: "assets/varixly.webp", alt: "Embalagem de produto exibida na página tailandesa", kicker: "PÁGINA LOCALIZADA", line: "Varixly", caption: "Tailândia · ภาษาไทย" },
  },
];

// Sistemas particulares: as fichas demonstram a implementação, sem links de acesso.
projectData.push(
  {
    id: "garimpbot", casePath: "/projetos/garimpbot/", visible: true, category: "ia", categories: ["ia", "automacao"], sector: "IA aplicada · Curadoria e publicação",
    title: "GarimpBot", domain: "Curadoria → IA → WhatsApp", maturity: "Solução demonstrável", private: true,
    summary: "Menos trabalho manual para selecionar ofertas e preparar publicações no WhatsApp.",
    objective: "Reduzir a rotina manual de selecionar ofertas da Amazon Brasil e preparar conteúdo comercial para um canal de afiliados.",
    approach: "O sistema mantém produtos por ASIN, classifica categorias e prioriza oportunidades por scoring. Antes do envio, confere preço, disponibilidade, imagem e link. Rotação editorial, memória de marcas e quarentena evitam repetição. O estado e os registros de envio são persistidos para recuperação após falhas.",
    details: [
      ["Como a IA participa", "Os fatos verificados do produto alimentam o GPT-5.6 Terra (xhigh), que propõe até três candidatas na implementação atual. Validações locais conferem estrutura, fatos e similaridade com o histórico. O GPT-5.6 Sol (high) edita e avalia de forma independente, considerando fidelidade, clareza, força comunicativa, naturalidade, relevância, originalidade e consistência editorial."],
      ["Seleção com regras de qualidade", "A avaliação editorial orienta a escolha; a nota é consultiva. Violações factuais ou estruturais bloqueiam a publicação. Certas falhas técnicas ou rejeições apenas subjetivas permitem uma candidata Terra previamente aprovada nas validações locais. Falhas de rede do editor aguardam nova tentativa. O fallback não ignora as regras obrigatórias."],
      ["Canais e aplicações", "A headline compõe a publicação com imagem, descrição, preço e link. A distribuição editorial ocorre no WhatsApp pela Evolution API. O Telegram é apenas um painel administrativo opcional. A mesma engenharia pode apoiar curadoria de catálogos, produção comercial com IA e integrações entre sistemas e canais."]
    ],
    gallery: [
      {src: "assets/garimpbot-fone.webp", width: 246, height: 480, alt: "Publicação real de fones soundcore Sport X20 com a headline O TREINO MUDA A ESCOLHA DO FONE", caption: "Produto, contexto de uso e headline na mesma publicação."},
      {src: "assets/garimpbot-relogio.webp", width: 246, height: 530, alt: "Publicação real de relógio GMT com a headline VIAGENS PEDEM MAIS QUE HORA LOCAL", caption: "A função GMT dá contexto à mensagem sobre viagens."}
    ],
    closing: "Sua equipe dedica tempo a selecionar produtos e preparar publicações? Conte como funciona sua rotina.",
    cta: "Conversar sobre automação", interest: "Automação ou integração",
    cover: {image: "assets/garimpbot-fone.webp", alt: "Exemplo de publicação comercial do GarimpBot no WhatsApp", kicker: "CURADORIA + IA GENERATIVA", line: "Do produto à publicação.", caption: "Geração · Validação · Distribuição"}
  },
  {
    id: "argosbase", casePath: "/projetos/argos-base/", visible: true, category: "ia", categories: ["ia", "automacao"], sector: "Inteligência de mercado · Relatórios",
    title: "Argos.base", domain: "Dados → Análise → Telegram", maturity: "Solução demonstrável", private: true,
    summary: "Informações de mercado organizadas em análises e relatórios recorrentes no Telegram.",
    objective: "Acompanhar sinais de interesse de busca e entregar uma leitura gerencial recorrente, com histórico e evidências.",
    approach: "Coleta pela DataForSEO, monitoramento de termos e regiões e séries históricas em SQLite. A watchlist documentada acompanha 23 termos no Brasil e nas 27 UFs. O processamento detecta alterações relevantes e usa IA para interpretar os indicadores. Mensagens diárias e fechamentos periódicos têm fluxos de entrega próprios.",
    details: [
      ["Análise e relatórios", "GPT-5.6 Terra interpreta o digest diário em texto. GPT-5.6 Sol participa dos fechamentos periódicos; gráficos e PDFs são produzidos programaticamente a partir das evidências calculadas. O fluxo diário não gera PDF."],
      ["Operação recorrente", "Agenda, comandos administrativos, tratamento de erros e limite persistente de orçamento de APIs. Conteúdo e estado são salvos antes do envio; recuperações de entrega e chaves idempotentes reduzem duplicidade e novas chamadas desnecessárias."],
      ["Possibilidades e limites", "Engenharia aplicável a monitoramento de mercados, inteligência competitiva, alertas e relatórios executivos. Os índices representam interesse relativo, não volume absoluto de buscas, vendas ou garantia de conversão."]
    ],
    gallery: [
      {src: "assets/argos-relatorio.webp", width: 608, height: 725, alt: "Captura real do Telegram com análise do Argos.base e entrega de relatório semanal em PDF", caption: "Análise em mensagem e fechamento semanal em PDF."},
      {src: "assets/argos-identidade.webp", width: 445, height: 466, alt: "Identidade do grupo Argos Gestão de Tráfego no Telegram, com coruja robótica", caption: "Identidade do grupo particular de distribuição."}
    ],
    closing: "Você precisa acompanhar informações de mercado sem reunir tudo manualmente? Conte o que gostaria de observar.",
    cta: "Conversar sobre análise de dados", interest: "Inteligência artificial aplicada",
    cover: {image: "assets/argos-identidade.webp", alt: "Identidade da solução Argos.base", kicker: "INTELIGÊNCIA DE MERCADO", line: "Dados que viram leitura.", caption: "Histórico · IA · Relatórios"}
  },
  {
    id: "adcombo", casePath: "/projetos/adcombo-sales-bot/", visible: true, category: "automacao", sector: "Operação comercial · Integrações",
    title: "AdCombo Sales Bot", domain: "Pedido → Status → Telegram", maturity: "Funcionalidades implementadas", private: true,
    summary: "Acompanhamento de pedidos e alertas para reduzir consultas repetidas.",
    objective: "Centralizar o acompanhamento de pedidos recebidos por landing pages e avisar quando uma venda é aprovada.",
    approach: "A landing registra o identificador do pedido por webhook. Postbacks da AdCombo atualizam os estados no SQLite. Aprovações disparam notificações no Telegram com controle de duplicidade. Tabelas PNG são produzidas com Matplotlib e enviadas às 13h e às 22h, no fuso America/Sao_Paulo, ou por comandos administrativos.",
    details: [["Aplicação comercial", "A arquitetura pode ser adaptada para alertas de pedidos, mudanças de status e relatórios gerenciais. A integração demonstrada é com AdCombo; outros sistemas dependem de implementação e validação próprias."]],
    flow: ["Pedido", "Postback", "Histórico", "Alerta"],
    closing: "Acompanhar pedidos e mudanças de status exige consultas repetidas? Conte como sua operação funciona hoje.",
    cta: "Conversar sobre minha operação", interest: "Automação ou integração",
    cover: {kicker: "VENDAS + AUTOMAÇÃO", line: "Acompanhar sem consultar toda hora.", caption: "Pedidos · Status · Relatórios"}
  },
  {
    id: "ideiabase", casePath: "/projetos/ideiabase-data-gateway/", visible: true, category: "plataforma", sector: "Infraestrutura de dados · APIs",
    title: "IDEIABASE Data Gateway", domain: "Fontes → Dados → API", maturity: "Núcleo implementado e validado", private: true,
    summary: "Informações de diferentes fontes reunidas para consulta, com origem e histórico.",
    objective: "Reunir e normalizar informações operacionais para consulta por aplicações e ferramentas de análise.",
    approach: "Adaptadores conectam fontes, normalizam dados e preservam o último snapshot válido no PostgreSQL. APIs estruturadas de leitura expõem origem, idade da informação e histórico, com autenticação e controle de acesso. O repositório documenta integração privada por MCP e validação dos adaptadores AdCombo e MonadLead.",
    details: [["Maturidade", "O núcleo de ingestão, persistência e consulta tem implementação e evidências documentadas. Novas fontes têm gates próprios: componentes offline e integrações pendentes não representam conectores disponíveis. O gateway fornece dados para aplicações inteligentes; a V1 não depende de IA generativa."]],
    flow: ["Fontes", "Normalização", "Histórico", "API"],
    closing: "Seus dados estão espalhados entre ferramentas? Conte quais informações você precisa reunir.",
    cta: "Conversar sobre integração de dados", interest: "Sistema ou plataforma",
    cover: {kicker: "DADOS COM PROCEDÊNCIA", line: "Uma base para conectar decisões.", caption: "Integração · Origem · Atualização"}
  },
  {
    id: "gatc", casePath: "/projetos/gatc-intelligence/", visible: true, category: "ia", categories: ["ia", "automacao"], sector: "Análise publicitária · Engenharia de dados",
    title: "GATC Intelligence", domain: "Criativos → Análise → PDF", maturity: "Em validação progressiva", private: true,
    summary: "Informações publicitárias públicas organizadas para investigação e análise.",
    objective: "Transformar informações públicas do Google Ads Transparency Center em uma base organizada para análise.",
    approach: "Pipeline de coleta, normalização, classificação de criativos, estatísticas, gráficos e PDF. O enriquecimento de landing pages, a interpretação por IA e a entrega pelo Telegram são etapas opcionais implementadas. O estado por execução permite retomar trabalhos interrompidos.",
    details: [["O que já foi validado", "Há gates reais documentados com amostras de 10, 100 e 500 criativos e geração de PDF. A validação no teto de 10.000 ainda não está concluída. IA e Telegram foram desativados nesses gates; o enriquecimento depende de URLs disponíveis na fonte. O projeto não mede conversão, investimento nem resultados privados dos anunciantes."]],
    flow: ["Criativos", "Classificação", "Estatísticas", "PDF"],
    closing: "Você precisa organizar informações públicas para investigar um mercado? Conte o que gostaria de analisar.",
    cta: "Conversar sobre análise de dados", interest: "Inteligência artificial aplicada",
    cover: {kicker: "ANÁLISE PUBLICITÁRIA", line: "Informação organizada para investigar.", caption: "Coleta · Classificação · Relatório"}
  },
  {
    id: "argosplatform", casePath: "/projetos/argos-platform/", visible: true, category: "plataforma", sector: "Plataforma · Em desenvolvimento",
    title: "Argos Platform", domain: "Núcleo → Gateway → Interface", maturity: "Em desenvolvimento", private: true,
    summary: "Evolução da inteligência de mercado para uma plataforma multiusuário.",
    objective: "Permitir que diferentes usuários organizem suas fontes e acompanhem análises em uma plataforma própria.",
    approach: "O núcleo de coleta, detecção de variações, gráficos e digest existe. A arquitetura da plataforma inclui interface React, serviços Python, PostgreSQL, gateway e autenticação com 2FA. O código possui serviços de autenticação, BFF, dashboards e integração com Power BI, em uma estrutura separada por responsabilidades.",
    details: [["O que continua em desenvolvimento", "A experiência completa multiusuário, expansão de conectores e evolução dos dashboards seguem o roadmap. A existência dos serviços não significa que toda a plataforma esteja homologada ou disponível comercialmente. Este case apresenta engenharia em desenvolvimento, sem acesso público."]],
    flow: ["Fontes", "Gateway", "Análise", "Interface"],
    closing: "Você está pensando em uma plataforma para reunir informações e análises? Conte o que precisa acompanhar.",
    cta: "Conversar sobre minha plataforma", interest: "Sistema ou plataforma",
    cover: {kicker: "PLATAFORMA EM EVOLUÇÃO", line: "Do núcleo à experiência completa.", caption: "Dados · Acesso · Visualização"}
  }
);

export default projectData;
