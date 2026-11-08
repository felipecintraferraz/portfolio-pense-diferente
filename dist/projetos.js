// Editorial visibility: false hides a project without deleting its record or assets.
// Existing and future records without this flag are visible by default.
function isProjectVisible(project) {
  return Boolean(project) && project.visible !== false;
}

function getVisibleProjects() {
  return projectData.filter(isProjectVisible);
}

const siteConfig = {
  email: "contato@pensediferente.tec.br",
  whatsapp: "",
  testimonials: [],
};

const projectData = [
  {
    id: "linave", casePath: "/projetos/linave-vieira/", visible: true, category: "institucional", sector: "Saúde · Site institucional",
    title: "Linave Vieira", domain: "linavevieira.med.br", url: "https://linavevieira.med.br/",
    summary: "Presença digital para médicos e profissionais da saúde.",
    objective: "Apresentar a profissional, suas áreas de atuação e os caminhos para entrar em contato com o consultório.",
    approach: "A página combina retrato profissional, especialidades e conteúdo para famílias. As informações de contato e atendimento têm espaço próprio para facilitar a consulta no celular.",
    cover: { image: "assets/linave.webp", alt: "Retrato profissional da médica Linave Vieira", kicker: "PEDIATRIA E ONCOLOGIA PEDIÁTRICA", line: "Cuidado em cada fase.", caption: "Saúde e informação para famílias" },
  },
  {
    id: "nagomi", casePath: "/projetos/nagomi/", visible: true, category: "plataforma", sector: "Comércio · Loja digital",
    title: "Nagomi", domain: "nagomi.net.br", url: "https://nagomi.net.br/",
    summary: "Soluções digitais para comércio e produtos personalizados.",
    objective: "Dar ao comprador um caminho claro para escolher um produto, entender a personalização e acompanhar o pedido.",
    approach: "A vitrine aproxima produto e design. A jornada organiza a escolha da caneca, a criação da arte e o acompanhamento em uma sequência fácil de seguir.",
    cover: { image: "assets/nagomi.webp", alt: "Caneca personalizada exibida pela Nagomi", kicker: "PRODUTOS PERSONALIZADOS", line: "Sua ideia. Feita para ficar.", caption: "Da escolha ao primeiro café" },
  },
  {
    id: "autokar", casePath: "/projetos/autokar/", visible: true, category: "institucional", sector: "Automotivo · Negócio local",
    title: "AutoKar", domain: "autokarjf.com.br", url: "https://autokarjf.com.br/",
    summary: "Presença digital para oficinas e serviços automotivos.",
    objective: "Ajudar quem procura uma oficina em Juiz de Fora a entender os serviços e saber como iniciar o atendimento.",
    approach: "A página apresenta os tipos de serviço, explica as etapas de diagnóstico e usa a fachada da oficina como referência visual. O visitante encontra um caminho claro para entrar em contato.",
    cover: { image: "assets/autokar.webp", alt: "Fachada da oficina AutoKar, em Juiz de Fora", kicker: "SERVIÇOS AUTOMOTIVOS", line: "AutoKar", caption: "São Mateus · Juiz de Fora" },
  },
  {
    id: "magnatas", casePath: "/projetos/clube-dos-magnatas/", visible: true, category: "plataforma", sector: "Editorial · Comunidade",
    title: "Clube dos Magnatas", domain: "clubedosmagnatas.com.br", url: "https://clubedosmagnatas.com.br/",
    summary: "Experiências digitais para conteúdo editorial e comunidades.",
    objective: "Reunir a leitura editorial e a participação em comunidades no mesmo ambiente.",
    approach: "O feed combina espaço editorial, conversas e atalhos de descoberta. As seções têm papéis próprios para orientar o visitante entre leitura e participação.",
    cover: { image: "assets/magnatas.webp", alt: "Marca do Clube dos Magnatas", kicker: "REVISTA E COMUNIDADE", line: "Clube dos Magnatas", caption: "Editorial · Feed · Comunidades" },
  },
  {
    id: "rota", visible: false, category: "vendas", sector: "Consultoria · Página de venda",
    title: "Rota do Faturamento", domain: "lsmarketingdigital.com.br", url: "https://lsmarketingdigital.com.br/rota-do-faturamento/",
    summary: "Páginas de venda para especialistas e consultores.",
    objective: "Tornar compreensível uma oferta de consultoria com escopo, público e próximos passos definidos.",
    approach: "A página abre com o problema que leva à consultoria, mostra o formato da sessão e detalha o que a pessoa pode esperar antes de avançar para a reserva.",
    cover: { image: "assets/rota.webp", alt: "Leonardo Santos, responsável pela consultoria Rota do Faturamento", kicker: "CONSULTORIA ESTRATÉGICA", line: "Rota do Faturamento", caption: "Estratégia para a operação comercial" },
  },
  {
    id: "dpv", casePath: "/projetos/codigo-dpv/", visible: true, category: "vendas", sector: "Produto digital · Página de venda",
    title: "Código DPV", domain: "codigo-dpv.lsmarketingdigital.com.br", url: "https://codigo-dpv.lsmarketingdigital.com.br/",
    summary: "Páginas comerciais para autores e produtos digitais.",
    objective: "Apresentar a proposta do livro e esclarecer para quem o método de descoberta, pesquisa e venda foi pensado.",
    approach: "A experiência combina capa, contexto de uso, ferramentas do livro e apresentação do autor. O conteúdo acompanha a decisão de compra até as dúvidas finais.",
    cover: { image: "assets/dpv.webp", alt: "Capa do livro O Código DPV, de Leonardo Santos", kicker: "LIVRO DE MARKETING", line: "Código DPV", caption: "Descoberta, pesquisa e venda" },
  },
  {
    id: "nautubone", casePath: "/projetos/nautubone/", visible: true, category: "vendas", sector: "Internacional · Páginas localizadas",
    title: "Nautubone", domain: "nautubone.me", url: "https://nautubone.me/",
    summary: "Páginas comerciais adaptadas a diferentes idiomas, moedas e mercados.",
    objective: "Direcionar visitantes de mercados diferentes para a oferta correspondente ao seu país.",
    approach: "Um seletor reúne Sérvia, Bósnia e Herzegovina, Montenegro, Kosovo e Turquia. Cada versão apresenta idioma, moeda e informações de pedido adequados ao mercado.",
    cover: { image: "assets/nautubone.webp", alt: "Embalagem exibida no site Nautubone", kicker: "EXPERIÊNCIA MULTIMERCADO", line: "Nautubone", caption: "País, idioma e moeda" },
  },
  {
    id: "varixly", casePath: "/projetos/varixly/", visible: true, category: "vendas", sector: "Internacional · Página localizada",
    title: "Varixly", domain: "varixly.com", url: "https://varixly.com/",
    summary: "Experiência de venda adaptada ao idioma e à moeda do público.",
    objective: "Apresentar o produto e as condições de pedido a visitantes na Tailândia.",
    approach: "A página usa tailandês e preço em baht. As condições de confirmação do pedido e pagamento na entrega aparecem ao longo da jornada para esclarecer o processo.",
    cover: { image: "assets/varixly.webp", alt: "Embalagem de produto exibida na página tailandesa", kicker: "PÁGINA LOCALIZADA", line: "Varixly", caption: "Tailândia · ภาษาไทย" },
  },
];

// Sistemas particulares: as fichas demonstram a implementação, sem links de acesso.
projectData.push(
  {
    id: "garimpbot", casePath: "/projetos/garimpbot/", visible: true, category: "ia", categories: ["ia", "automacao"], sector: "IA aplicada · Curadoria e publicação",
    title: "GarimpBot", domain: "Curadoria → IA → WhatsApp", maturity: "Solução demonstrável", private: true,
    summary: "Produtos verificados, headlines criadas e avaliadas por IA e publicações no WhatsApp.",
    objective: "Reduzir a rotina manual de selecionar ofertas da Amazon Brasil e preparar conteúdo comercial para um canal de afiliados.",
    approach: "O sistema mantém produtos por ASIN, classifica categorias e prioriza oportunidades por scoring. Antes do envio, confere preço, disponibilidade, imagem e link. Rotação editorial, memória de marcas e quarentena evitam repetição. O estado e os registros de envio são persistidos para recuperação após falhas.",
    details: [
      ["Como a IA participa", "Os fatos verificados do produto alimentam o GPT-5.6 Terra (xhigh), que propõe até três candidatas na implementação atual. Validações locais conferem estrutura, fatos e similaridade com o histórico. O GPT-5.6 Sol (high) edita e avalia de forma independente, considerando fidelidade, clareza, naturalidade, relevância, originalidade e consistência editorial."],
      ["Seleção com regras de qualidade", "A avaliação editorial orienta a escolha; a nota é consultiva. Violações factuais ou estruturais bloqueiam a publicação. Certas falhas técnicas ou rejeições apenas subjetivas permitem uma candidata Terra previamente aprovada nas validações locais. Falhas de rede do editor aguardam nova tentativa. O fallback não ignora as regras obrigatórias."],
      ["Canais e aplicações", "A headline compõe a publicação com imagem, descrição, preço e link. A distribuição editorial ocorre no WhatsApp pela Evolution API. O Telegram é apenas um painel administrativo opcional. A mesma engenharia pode apoiar curadoria de catálogos, produção comercial com IA e integrações entre sistemas e canais."]
    ],
    gallery: [
      {src: "assets/garimpbot-fone.webp", width: 246, height: 480, alt: "Publicação real de fones soundcore Sport X20 com a headline O TREINO MUDA A ESCOLHA DO FONE", caption: "Produto, contexto de uso e headline na mesma publicação."},
      {src: "assets/garimpbot-relogio.webp", width: 246, height: 530, alt: "Publicação real de relógio GMT com a headline VIAGENS PEDEM MAIS QUE HORA LOCAL", caption: "A função GMT dá contexto à mensagem sobre viagens."}
    ],
    cover: {image: "assets/garimpbot-fone.webp", alt: "Exemplo de publicação comercial do GarimpBot no WhatsApp", kicker: "CURADORIA + IA GENERATIVA", line: "Do produto à publicação.", caption: "Geração · Validação · Distribuição"}
  },
  {
    id: "argosbase", casePath: "/projetos/argos-base/", visible: true, category: "ia", categories: ["ia", "automacao"], sector: "Inteligência de mercado · Relatórios",
    title: "Argos.base", domain: "Dados → Análise → Telegram", maturity: "Solução demonstrável", private: true,
    summary: "Indicadores de mercado transformados em análises e relatórios recorrentes no Telegram.",
    objective: "Acompanhar sinais de interesse de busca e entregar uma leitura gerencial recorrente, com histórico e evidências.",
    approach: "Coleta pela DataForSEO, monitoramento de termos e regiões e séries históricas em SQLite. A watchlist documentada acompanha 23 termos no Brasil e nas 27 UFs. O processamento detecta alterações relevantes e usa IA para interpretar os indicadores. Mensagens diárias e fechamentos periódicos têm fluxos de entrega próprios.",
    details: [
      ["Análise e relatórios", "GPT-5.6 Terra interpreta o digest diário em texto. GPT-5.6 Sol participa dos fechamentos periódicos; gráficos e PDFs são produzidos programaticamente a partir das evidências calculadas. O fluxo diário não gera PDF."],
      ["Operação recorrente", "Agenda, comandos administrativos, tratamento de erros e limite persistente de orçamento de APIs. Conteúdo e estado são salvos antes do envio; recuperações de entrega e chaves idempotentes reduzem duplicidade e novas chamadas desnecessárias."],
      ["Possibilidades e limites", "Engenharia aplicável a monitoramento de mercados, alertas e relatórios executivos. Os índices representam interesse relativo, não volume absoluto de buscas, vendas ou garantia de conversão."]
    ],
    gallery: [
      {src: "assets/argos-relatorio.webp", width: 608, height: 725, alt: "Captura real do Telegram com análise do Argos.base e entrega de relatório semanal em PDF", caption: "Análise em mensagem e fechamento semanal em PDF."},
      {src: "assets/argos-identidade.webp", width: 445, height: 466, alt: "Identidade do grupo Argos Gestão de Tráfego no Telegram, com coruja robótica", caption: "Identidade do grupo particular de distribuição."}
    ],
    cover: {image: "assets/argos-identidade.webp", alt: "Identidade da solução Argos.base", kicker: "INTELIGÊNCIA DE MERCADO", line: "Dados que viram leitura.", caption: "Histórico · IA · Relatórios"}
  },
  {
    id: "adcombo", casePath: "/projetos/adcombo-sales-bot/", visible: true, category: "automacao", sector: "Operação comercial · Integrações",
    title: "AdCombo Sales Bot", domain: "Pedido → Status → Telegram", maturity: "Funcionalidades implementadas", private: true,
    summary: "Pedidos, mudanças de status e relatórios comerciais conectados ao Telegram.",
    objective: "Centralizar o acompanhamento de pedidos recebidos por landing pages e avisar quando uma venda é aprovada.",
    approach: "A landing registra o identificador do pedido por webhook. Postbacks da AdCombo atualizam os estados no SQLite. Aprovações disparam notificações no Telegram com controle de duplicidade. Tabelas PNG são produzidas com Matplotlib e enviadas às 13h e às 22h, no fuso America/Sao_Paulo, ou por comandos administrativos.",
    details: [["Aplicação comercial", "A arquitetura pode ser adaptada para alertas de pedidos, mudanças de status e relatórios gerenciais. A integração demonstrada é com AdCombo; outros sistemas dependem de implementação e validação próprias."]],
    flow: ["Pedido", "Postback", "Histórico", "Alerta"],
    cover: {kicker: "VENDAS + AUTOMAÇÃO", line: "Acompanhar sem consultar toda hora.", caption: "Pedidos · Status · Relatórios"}
  },
  {
    id: "ideiabase", casePath: "/projetos/ideiabase-data-gateway/", visible: true, category: "plataforma", sector: "Infraestrutura de dados · APIs",
    title: "IDEIABASE Data Gateway", domain: "Fontes → Dados → API", maturity: "Núcleo implementado e validado", private: true,
    summary: "Uma camada de dados com origem, histórico e atualização rastreáveis.",
    objective: "Reunir e normalizar informações operacionais para consulta por aplicações e ferramentas de análise.",
    approach: "Adaptadores conectam fontes, normalizam dados e preservam o último snapshot válido no PostgreSQL. APIs estruturadas de leitura expõem origem, idade da informação e histórico, com autenticação e controle de acesso. O repositório documenta integração privada por MCP e validação dos adaptadores AdCombo e MonadLead.",
    details: [["Maturidade", "O núcleo de ingestão, persistência e consulta tem implementação e evidências documentadas. Novas fontes têm gates próprios: componentes offline e integrações pendentes não representam conectores disponíveis. O gateway fornece dados para aplicações inteligentes; a V1 não depende de IA generativa."]],
    flow: ["Fontes", "Normalização", "Histórico", "API"],
    cover: {kicker: "DADOS COM PROCEDÊNCIA", line: "Uma base para conectar decisões.", caption: "Integração · Origem · Atualização"}
  },
  {
    id: "gatc", casePath: "/projetos/gatc-intelligence/", visible: true, category: "ia", categories: ["ia", "automacao"], sector: "Análise publicitária · Engenharia de dados",
    title: "GATC Intelligence", domain: "Criativos → Análise → PDF", maturity: "Em validação progressiva", private: true,
    summary: "Organização e análise de informações publicitárias, com relatórios em PDF.",
    objective: "Transformar informações públicas do Google Ads Transparency Center em uma base organizada para análise.",
    approach: "Pipeline de coleta, normalização, classificação de criativos, estatísticas, gráficos e PDF. O enriquecimento de landing pages, a interpretação por IA e a entrega pelo Telegram são etapas opcionais implementadas. O estado por execução permite retomar trabalhos interrompidos.",
    details: [["O que já foi validado", "Há gates reais documentados com amostras de 10, 100 e 500 criativos e geração de PDF. A validação no teto de 10.000 ainda não está concluída. IA e Telegram foram desativados nesses gates; o enriquecimento depende de URLs disponíveis na fonte. O projeto não mede conversão, investimento nem resultados privados dos anunciantes."]],
    flow: ["Criativos", "Classificação", "Estatísticas", "PDF"],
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
    cover: {kicker: "PLATAFORMA EM EVOLUÇÃO", line: "Do núcleo à experiência completa.", caption: "Dados · Acesso · Visualização"}
  }
);
