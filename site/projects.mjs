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
    summary: "Um espaço para as famílias conhecerem a Dra. Linave e encontrarem informações sobre o atendimento.",
    objective: "As famílias que procuram a Dra. Linave Vieira precisam conhecer seu trabalho e saber como chegar ao consultório. Pensamos o site para reunir a apresentação da médica, informações para as famílias e os caminhos de contato em uma leitura simples.",
    approach: "Partimos da atuação da Dra. Linave em pediatria e oncologia pediátrica para organizar o conteúdo. O retrato profissional, as especialidades e os materiais para as famílias ajudam a apresentar seu trabalho. Também cuidamos dos acessos pelo celular, onde as informações e o contato precisam ser fáceis de encontrar.",
    details: [
      ["Autonomia para manter o site", "Para que a Dra. Linave possa manter eventos e artigos no próprio site, desenvolvemos um CMS personalizado, o painel de gestão de conteúdo. Nele é possível preparar rascunhos, publicar, editar textos com prévia e organizar a biblioteca de imagens. As imagens também são preparadas para os diferentes tamanhos de tela."],
      ["Eventos e agenda", "Os eventos futuros e passados têm uma área própria, com opções de publicação e inscrições. Uma agenda personalizada também está em desenvolvimento para essa rotina."],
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
    summary: "Uma loja que acompanha a personalização da caneca, da escolha do produto ao preparo da arte para produção.",
    objective: "Na Nagomi, cada caneca começa com uma ideia do cliente. O e-commerce precisava dar espaço a essa criação e organizar o que acontece até o pedido seguir para produção. Desenvolvemos a loja para reunir a escolha da caneca, a criação da arte e o acompanhamento do pedido.",
    approach: "A vitrine apresenta os produtos e mostra como podem ser personalizados. Como a operação também depende dos arquivos enviados pelo cliente, o sistema trata essas mídias e as prepara no formato adequado para produzir as canecas.",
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
    summary: "Uma nova proposta de portal para aproximar quem precisa de apoio de quem quer ajudar a Fundação.",
    objective: "Na Fundação Ricardo Moyses Jr., o site precisa atender a quem procura apoio, a quem deseja doar e a quem quer ser voluntário. Partimos do portal anterior para organizar esses caminhos e apresentar a atuação da instituição. A proposta também prepara a gestão do conteúdo pela equipe que conhece de perto essa rotina.",
    solutionTitle: "A nova proposta",
    approach: "Usamos fotografias reais da Fundação para dar presença às pessoas e à causa. Organizamos a história, os programas, as formas de ajudar, os eventos e a transparência em espaços próprios. Fundos claros, títulos com mais espaço e ações em amarelo orientam a leitura no computador e no celular.",
    evolution: [
      {
        id: "site-antigo", title: "Antes · O site em uso", status: "Versão salva em 15/11/2026",
        description: "O portal anterior já reunia a história da Fundação, os programas, atendimentos, doações, voluntariado, eventos e notícias. Salvamos sua página inicial com os estilos e as imagens para você conhecer o ponto de partida do projeto, mesmo após uma futura renovação do site oficial.",
        link: { url: "/versoes/fundacao-rmj/2026-11-15/antes/", label: "Veja como era" },
      },
      {
        id: "nova-proposta", title: "Depois · A nova proposta", status: "Proposta salva em 15/11/2026",
        description: "Na nova proposta, quem chega pode conhecer a causa, entender os programas e encontrar uma forma de ajudar. As fotografias da instituição, os títulos mais espaçosos e as chamadas visíveis dão apoio a esse percurso. O link abre a página inicial salva da proposta. O site oficial segue com a versão anterior.",
        link: { url: "/versoes/fundacao-rmj/2026-11-15/depois/", label: "Veja como ficou depois de nossa intervenção" },
      },
      {
        id: "cms", title: "O CMS que será implementado", status: "Painel demonstrativo · operação futura",
        description: "A equipe da Fundação também precisa cuidar do que o site publica. O CMS será o painel para essa rotina. A demonstração já apresenta notícias e artigos, destaques da página inicial, biblioteca de mídias, programas, eventos e transparência, além de revisão editorial e perfis de acesso. Para entrar em operação, ainda será necessário conectar banco de dados, autenticação e publicação. Hoje, as alterações da demonstração ficam apenas no navegador e o agendamento ainda não publica conteúdo automaticamente.",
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
    summary: "Uma nova proposta de site para as famílias conhecerem a escola e encontrarem o caminho para uma visita.",
    objective: "Escolher uma escola passa por conhecer sua proposta e imaginar o dia a dia dos filhos ali. Para o Centro Educacional Ricardo Moyses Jr., pensamos uma apresentação que ajude as famílias a entender o ensino e a encontrar informações para o próximo contato. A renovação parte da identidade, dos conteúdos e dos acessos institucionais que a escola já utiliza.",
    solutionTitle: "A nova proposta",
    approach: "Trouxemos fotografias reais, os segmentos de ensino, as notícias e a galeria para perto das famílias. O pedido de visita ganha destaque, e os acessos acadêmicos continuam fáceis de localizar. A apresentação usa branco e creme, amarelo nas ações e verde como apoio à marca da escola.",
    evolution: [
      {
        id: "site-antigo", title: "Antes · O site em uso", status: "Versão salva em 15/11/2026",
        description: "A apresentação da escola, a proposta pedagógica, os segmentos, diferenciais, notícias, fotos e acessos ao SisAlu já faziam parte do site anterior. Sua página inicial foi salva com estilos e imagens para registrar essa etapa. O endereço de origem usa o subdomínio “novo” e corresponde à versão que antecede a proposta apresentada aqui.",
        link: { url: "/versoes/centro-educacional-rmj/2026-11-15/antes/", label: "Veja como era" },
      },
      {
        id: "nova-proposta", title: "Depois · A nova proposta", status: "Proposta salva em 15/11/2026",
        description: "Reorganizamos a navegação para apresentar os segmentos de ensino, as notícias e as fotos da escola, com espaço para contato e destaque para a solicitação de visita. A marca e os conteúdos da instituição orientam essa nova apresentação. O link abre a página inicial salva da proposta. O CMS e a publicação definitiva continuam como próximas etapas.",
        link: { url: "/versoes/centro-educacional-rmj/2026-11-15/depois/", label: "Veja como ficou depois de nossa intervenção" },
      },
      {
        id: "cms", title: "O CMS que será implementado", status: "Etapa futura · escopo a definir",
        description: "A equipe da escola precisa manter notícias, fotos, informações pedagógicas e documentos ao longo do ano. O CMS previsto dará à equipe um painel próprio para essas atualizações, com o escopo a detalhar junto à instituição. Esse painel será uma próxima etapa do projeto, incluindo autenticação, armazenamento, permissões e fluxo de publicação.",
      },
    ],
    closing: "Sua escola precisa apresentar melhor sua proposta e organizar a atualização de informações? Vamos conversar sobre essa rotina.",
    cta: "Conversar sobre meu site", interest: "Site profissional",
    cover: { image: "assets/centro-educacional-rmj.webp", alt: "Atividade com blocos de montar em fotografia utilizada na proposta do Centro Educacional Ricardo Moyses Jr.", kicker: "CENTRO EDUCACIONAL RICARDO MOYSES JR.", line: "Conhecer. Aprender. Crescer.", caption: "Site antigo → Nova proposta → CMS" },
  },
  {
    id: "autokar", casePath: "/projetos/autokar/", visible: true, category: "institucional", sector: "Automotivo · Negócio local",
    title: "AutoKar", domain: "autokarjf.com.br", url: "https://autokarjf.com.br/",
    summary: "Um site para quem procura uma oficina em Juiz de Fora entender os serviços da AutoKar e como começar o atendimento.",
    objective: "Para a AutoKar, o site precisava responder às primeiras perguntas de quem procura uma oficina. Organizamos os serviços, as etapas de diagnóstico e o contato para que o visitante conheça o trabalho da equipe e saiba como começar o atendimento em Juiz de Fora.",
    approach: "A fachada real da oficina ajuda o cliente a reconhecer a AutoKar e situar o endereço no contexto da cidade. A partir dessa referência, apresentamos os tipos de serviço e as etapas de diagnóstico para explicar como a oficina trabalha antes do primeiro contato.",
    closing: "Seu cliente precisa entender melhor o que você oferece antes de pedir um orçamento? Vamos conversar sobre como apresentar os serviços do seu negócio.",
    cta: "Conversar sobre meu site", interest: "Site profissional",
    cover: { image: "assets/autokar.webp", alt: "Fachada da oficina AutoKar, em Juiz de Fora", kicker: "SERVIÇOS AUTOMOTIVOS", line: "AutoKar", caption: "São Mateus · Juiz de Fora" },
  },
  {
    id: "magnatas", casePath: "/projetos/clube-dos-magnatas/", visible: true, category: "plataforma", sector: "Editorial · Comunidade",
    title: "Clube dos Magnatas", domain: "clubedosmagnatas.com.br", url: "https://clubedosmagnatas.com.br/",
    summary: "Um espaço próprio para os leitores acompanharem o conteúdo e participarem das comunidades do Clube.",
    objective: "O Clube dos Magnatas reúne conteúdo editorial e pessoas interessadas em participar de comunidades. O projeto aproxima essas duas experiências para que o leitor possa acompanhar as publicações e encontrar as conversas no mesmo ambiente.",
    approach: "Organizamos o feed com espaço para as publicações, as conversas e a descoberta de novos conteúdos. As seções ajudam cada pessoa a escolher como quer participar do Clube, seja pela leitura, seja pela comunidade.",
    closing: "Seu conteúdo e sua comunidade precisam de um espaço próprio? Conte como as pessoas participam hoje.",
    cta: "Conversar sobre minha plataforma", interest: "Sistema ou plataforma",
    cover: { image: "assets/magnatas.webp", alt: "Marca do Clube dos Magnatas", kicker: "REVISTA E COMUNIDADE", line: "Clube dos Magnatas", caption: "Editorial · Feed · Comunidades" },
  },
  {
    id: "rota", visible: false, category: "vendas", sector: "Consultoria · Página de venda",
    title: "Rota do Faturamento", domain: "lsmarketingdigital.com.br", url: "https://lsmarketingdigital.com.br/rota-do-faturamento/",
    summary: "Uma página para apresentar a consultoria Rota do Faturamento e explicar como funciona a sessão.",
    objective: "A consultoria Rota do Faturamento precisava explicar a quem se destina, o que está incluído e como dar o próximo passo. Pensamos a página para reunir essas respostas e ajudar a pessoa a entender a proposta antes de reservar.",
    approach: "Começamos pela situação que leva alguém a procurar a consultoria. Em seguida, apresentamos o formato da sessão e o que a pessoa pode esperar do atendimento, até chegar à reserva.",
    closing: "Sua oferta precisa de uma página que explique os próximos passos? Conte para nós sobre ela.",
    cta: "Conversar sobre minha página", interest: "Página de venda",
    cover: { image: "assets/rota.webp", alt: "Leonardo Santos, responsável pela consultoria Rota do Faturamento", kicker: "CONSULTORIA ESTRATÉGICA", line: "Rota do Faturamento", caption: "Estratégia para a operação comercial" },
  },
  {
    id: "dpv", casePath: "/projetos/codigo-dpv/", visible: true, category: "vendas", sector: "Produto digital · Página de venda",
    title: "Código DPV", domain: "codigo-dpv.lsmarketingdigital.com.br", url: "https://codigo-dpv.lsmarketingdigital.com.br/",
    summary: "O livro de Leonardo Santos em uma página própria, com espaço para conhecer o método e tirar dúvidas sobre a oferta.",
    objective: "O Código DPV precisava de uma página que apresentasse o livro de Leonardo Santos e seu método de descoberta, pesquisa e venda. Criamos uma landing page para aproximar o leitor da proposta e reunir as informações que ajudam a avaliar a compra.",
    approach: "A capa abre a apresentação e dá lugar à proposta do livro, às ferramentas do método e à história do autor. Também reservamos espaço para as dúvidas do leitor, acompanhando as perguntas que podem surgir até a decisão de compra.",
    details: [
      ["Uma página dedicada ao livro", "A apresentação reúne a oferta em um só lugar e dá uma sequência à leitura. O mesmo cuidado pode ser aplicado a um curso, serviço ou outro produto, escolhendo as informações de acordo com o que o público precisa saber antes de decidir."]
    ],
    closing: "Você tem uma oferta que merece uma página própria? Conte para nós sobre seu produto ou serviço e vamos pensar juntos na sua landing page.",
    cta: "Conversar sobre minha landing page", interest: "Página de venda",
    cover: { image: "assets/dpv.webp", alt: "Capa do livro O Código DPV, de Leonardo Santos", kicker: "LIVRO DE MARKETING", line: "Código DPV", caption: "Descoberta, pesquisa e venda" },
  },
  {
    id: "nautubone", casePath: "/projetos/nautubone/", visible: true, category: "vendas", sector: "Internacional · Páginas localizadas",
    title: "Nautubone", domain: "nautubone.me", url: "https://nautubone.me/",
    summary: "Uma oferta apresentada no idioma e na moeda de quem chega, em cinco mercados diferentes.",
    objective: "Para apresentar a Nautubone em mercados diferentes, cada visitante precisa encontrar a oferta preparada para o seu país. Organizamos esse acesso para conectar a escolha do país às informações de compra correspondentes.",
    approach: "Criamos um seletor para Sérvia, Bósnia e Herzegovina, Montenegro, Kosovo e Turquia. A partir dele, cada versão apresenta o idioma, a moeda e as informações de pedido adequados àquele mercado.",
    closing: "Precisa apresentar sua oferta para públicos de diferentes mercados? Conte para nós quais são seus desafios.",
    cta: "Conversar sobre minha página", interest: "Página de venda",
    cover: { image: "assets/nautubone.webp", alt: "Embalagem exibida no site Nautubone", kicker: "EXPERIÊNCIA MULTIMERCADO", line: "Nautubone", caption: "País, idioma e moeda" },
  },
  {
    id: "varixly", casePath: "/projetos/varixly/", visible: true, category: "vendas", sector: "Internacional · Página localizada",
    title: "Varixly", domain: "varixly.com", url: "https://varixly.com/",
    summary: "Uma página de venda em tailandês, com preço em baht e explicações sobre o pedido e o pagamento na entrega.",
    objective: "Para apresentar a Varixly na Tailândia, a página precisava acompanhar a forma como esse público consulta a oferta e faz o pedido. Adaptamos a apresentação do produto e das condições de compra ao idioma e à moeda locais.",
    approach: "O conteúdo usa tailandês e apresenta o preço em baht. Distribuímos as explicações sobre confirmação do pedido e pagamento na entrega ao longo da página, perto das informações que ajudam a compreender cada etapa.",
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
    summary: "Ofertas da Amazon Brasil selecionadas e preparadas com IA para um canal de afiliados no WhatsApp.",
    objective: "Manter um canal de ofertas exige escolher produtos, conferir informações e preparar cada publicação. O GarimpBot foi pensado para reduzir esse trabalho manual na curadoria da Amazon Brasil e na produção de conteúdo comercial para o canal de afiliados.",
    approach: "Organizamos os produtos por ASIN, o identificador da Amazon, e usamos categorias e uma pontuação para priorizar as oportunidades. Antes do envio, o sistema confere preço, disponibilidade, imagem e link. A rotação editorial, a memória de marcas e a quarentena cuidam das repetições. Os registros de envio e o estado da operação ficam salvos para permitir a recuperação após falhas.",
    details: [
      ["Como a IA prepara os textos", "A criação começa com os fatos verificados do produto. O GPT-5.6 Terra (xhigh) propõe até três candidatas na implementação atual, e as validações locais conferem estrutura, fatos e similaridade com o histórico. Depois, o GPT-5.6 Sol (high) edita e avalia os textos de forma independente, considerando fidelidade, clareza, força comunicativa, naturalidade, relevância, originalidade e consistência editorial."],
      ["O cuidado antes de publicar", "A avaliação editorial ajuda na escolha, com uma nota consultiva. Violações factuais ou estruturais bloqueiam a publicação. Em certas falhas técnicas ou rejeições apenas subjetivas, o fluxo pode usar uma candidata Terra já aprovada nas validações locais. Quando há falha de rede do editor, aguarda uma nova tentativa. As regras obrigatórias continuam valendo em todas essas situações."],
      ["Da revisão ao canal de ofertas", "O título acompanha imagem, descrição, preço e link na publicação. O envio editorial acontece no WhatsApp pela Evolution API, e o Telegram funciona como painel administrativo opcional. Esse trabalho também abre caminhos para curadoria de catálogos, produção comercial com IA e integrações entre sistemas e canais, conforme a necessidade de cada operação."]
    ],
    gallery: [
      {src: "assets/garimpbot-fone.webp", width: 246, height: 480, alt: "Publicação real de fones soundcore Sport X20 com a headline O TREINO MUDA A ESCOLHA DO FONE", caption: "Produto, contexto de uso e headline na mesma publicação."},
      {src: "assets/garimpbot-relogio.webp", width: 246, height: 530, alt: "Publicação real de relógio GMT com a headline VIAGENS PEDEM MAIS QUE HORA LOCAL", caption: "A função GMT dá contexto à mensagem sobre viagens."}
    ],
    closing: "Sua equipe dedica tempo a selecionar produtos e preparar publicações? Conte como funciona sua rotina.",
    cta: "Conversar sobre automação", interest: "Automação ou integração",
    cover: {image: "assets/garimpbot-fone.webp", alt: "Exemplo de publicação comercial do GarimpBot no WhatsApp", kicker: "CURADORIA + IA GENERATIVA", line: "Ofertas prontas para o seu canal.", caption: "Seleção, revisão e envio pelo WhatsApp"}
  },
  {
    id: "argosbase", casePath: "/projetos/argos-base/", visible: true, category: "ia", categories: ["ia", "automacao"], sector: "Inteligência de mercado · Relatórios",
    title: "Argos.base", domain: "Dados → Análise → Telegram", maturity: "Solução demonstrável", private: true,
    summary: "Um acompanhamento do interesse de busca que chega em análises e relatórios recorrentes pelo Telegram.",
    objective: "Acompanhar o mercado pede mais do que consultar um indicador isolado. No Argos.base, a necessidade era observar o interesse de busca ao longo do tempo e entregar uma leitura gerencial recorrente, apoiada em histórico e evidências.",
    approach: "A coleta pela DataForSEO reúne os termos e as regiões acompanhados, com séries históricas salvas em SQLite. A lista documentada monitora 23 termos no Brasil e nas 27 UFs. A partir desses dados, o sistema detecta alterações relevantes e usa IA para interpretar os indicadores. As mensagens diárias e os fechamentos periódicos têm formas de entrega próprias.",
    details: [
      ["Uma leitura para cada frequência", "O GPT-5.6 Terra interpreta o resumo diário em texto. O GPT-5.6 Sol participa dos fechamentos periódicos, que contam com gráficos e PDFs produzidos por código a partir das evidências calculadas. O acompanhamento diário é entregue em texto, sem geração de PDF."],
      ["Continuidade no acompanhamento", "A operação reúne agenda, comandos administrativos, tratamento de erros e um limite de orçamento de APIs que permanece salvo. O conteúdo e o estado da execução são registrados antes do envio. A recuperação de entregas e as chaves idempotentes, que identificam cada operação, ajudam a reduzir duplicidades e chamadas desnecessárias."],
      ["O que essa experiência permite acompanhar", "A engenharia pode atender a monitoramento de mercados, inteligência competitiva, alertas e relatórios executivos. A leitura dos índices é de interesse relativo. Eles não representam volume absoluto de buscas, vendas ou garantia de conversão."]
    ],
    gallery: [
      {src: "assets/argos-relatorio.webp", width: 608, height: 725, alt: "Captura real do Telegram com análise do Argos.base e entrega de relatório semanal em PDF", caption: "Análise em mensagem e fechamento semanal em PDF."},
      {src: "assets/argos-identidade.webp", width: 445, height: 466, alt: "Identidade do grupo Argos Gestão de Tráfego no Telegram, com coruja robótica", caption: "Identidade do grupo particular de distribuição."}
    ],
    closing: "Você precisa acompanhar informações de mercado sem reunir tudo manualmente? Conte o que gostaria de observar.",
    cta: "Conversar sobre análise de dados", interest: "Inteligência artificial aplicada",
    cover: {image: "assets/argos-identidade.webp", alt: "Identidade da solução Argos.base", kicker: "INTELIGÊNCIA DE MERCADO", line: "Acompanhe os sinais do mercado.", caption: "Análises e relatórios pelo Telegram"}
  },
  {
    id: "adcombo", casePath: "/projetos/adcombo-sales-bot/", visible: true, category: "automacao", sector: "Operação comercial · Integrações",
    title: "AdCombo Sales Bot", domain: "Pedido → Status → Telegram", maturity: "Funcionalidades implementadas", private: true,
    summary: "Pedidos da AdCombo acompanhados com histórico e avisos de aprovação no Telegram.",
    objective: "Consultar repetidamente o andamento das vendas toma parte da rotina comercial. O AdCombo Sales Bot foi desenvolvido para reunir os pedidos recebidos por landing pages e avisar a operação quando uma venda é aprovada.",
    approach: "O acompanhamento começa quando a landing page registra o identificador do pedido por webhook. As atualizações enviadas pela AdCombo, chamadas de postbacks, alimentam os estados no SQLite. Ao chegar uma aprovação, o sistema envia um aviso pelo Telegram com controle de duplicidade. Também produz tabelas PNG com Matplotlib e as envia às 13h e às 22h, no fuso America/Sao_Paulo, ou por comandos administrativos.",
    details: [["Acompanhar a rotina comercial", "Essa arquitetura pode ser adaptada a alertas de pedidos, mudanças de status e relatórios gerenciais. O projeto apresentado integra a AdCombo. Para atender a outros sistemas, as conexões precisam de implementação e validação próprias."]],
    flow: ["Pedido", "Postback", "Histórico", "Alerta"],
    closing: "Acompanhar pedidos e mudanças de status exige consultas repetidas? Conte como sua operação funciona hoje.",
    cta: "Conversar sobre minha operação", interest: "Automação ou integração",
    cover: {kicker: "VENDAS + AUTOMAÇÃO", line: "Acompanhar sem consultar toda hora.", caption: "Pedidos · Status · Relatórios"}
  },
  {
    id: "ideiabase", casePath: "/projetos/ideiabase-data-gateway/", visible: true, category: "plataforma", sector: "Infraestrutura de dados · APIs",
    title: "IDEIABASE Data Gateway", domain: "Fontes → Dados → API", maturity: "Núcleo implementado e validado", private: true,
    summary: "Uma base para consultar dados de diferentes ferramentas e saber de onde vieram e quando foram atualizados.",
    objective: "Quando a informação fica espalhada, as aplicações precisam lidar com formatos e atualizações diferentes. O IDEIABASE Data Gateway reúne e padroniza os dados operacionais para que possam ser consultados por aplicações e ferramentas de análise.",
    approach: "Os adaptadores conectam as fontes, padronizam os dados e preservam a última cópia válida no PostgreSQL. As APIs de leitura mostram a origem, a idade da informação e o histórico, com autenticação e controle de acesso. O repositório documenta a integração privada por MCP e a validação dos adaptadores AdCombo e MonadLead.",
    details: [["O núcleo e as próximas conexões", "A entrada, o armazenamento e a consulta dos dados já têm implementação e evidências documentadas. Cada nova fonte precisa passar por seus próprios critérios de validação. Componentes offline e integrações pendentes continuam fora da lista de conectores disponíveis. O gateway fornece dados para aplicações inteligentes, e sua V1 funciona sem depender de IA generativa."]],
    flow: ["Fontes", "Normalização", "Histórico", "API"],
    closing: "Seus dados estão espalhados entre ferramentas? Conte quais informações você precisa reunir.",
    cta: "Conversar sobre integração de dados", interest: "Sistema ou plataforma",
    cover: {kicker: "DADOS COM PROCEDÊNCIA", line: "Suas fontes em uma base de consulta.", caption: "Origem, histórico e atualização dos dados"}
  },
  {
    id: "gatc", casePath: "/projetos/gatc-intelligence/", visible: true, category: "ia", categories: ["ia", "automacao"], sector: "Análise publicitária · Engenharia de dados",
    title: "GATC Intelligence", domain: "Criativos → Análise → PDF", maturity: "Em validação progressiva", private: true,
    summary: "Anúncios públicos organizados para investigar um mercado e consultar as informações em relatórios.",
    objective: "Investigar anúncios exige reunir e comparar informações que estão distribuídas em muitas peças. O GATC Intelligence organiza os dados públicos do Google Ads Transparency Center em uma base preparada para essa análise.",
    approach: "O fluxo coleta e padroniza os dados, classifica os criativos e prepara estatísticas, gráficos e PDF. O projeto também tem etapas opcionais implementadas para enriquecer a análise com dados de landing pages, interpretar as informações por IA e entregar o material pelo Telegram. O estado de cada execução fica salvo para retomar trabalhos interrompidos.",
    details: [["Até onde a validação chegou", "As verificações reais documentadas usam amostras de 10, 100 e 500 criativos, com geração de PDF. A validação no teto de 10.000 ainda não foi concluída. IA e Telegram ficaram desativados nessas verificações, e o enriquecimento depende das URLs disponíveis na fonte. A análise se limita aos dados públicos e não mede conversão, investimento ou resultados privados dos anunciantes."]],
    flow: ["Criativos", "Classificação", "Estatísticas", "PDF"],
    closing: "Você precisa organizar informações públicas para investigar um mercado? Conte o que gostaria de analisar.",
    cta: "Conversar sobre análise de dados", interest: "Inteligência artificial aplicada",
    cover: {kicker: "ANÁLISE PUBLICITÁRIA", line: "Conheça os anúncios de um mercado.", caption: "Dados públicos organizados em relatórios"}
  },
  {
    id: "argosplatform", casePath: "/projetos/argos-platform/", visible: true, category: "plataforma", sector: "Plataforma · Em desenvolvimento",
    title: "Argos Platform", domain: "Núcleo → Gateway → Interface", maturity: "Em desenvolvimento", private: true,
    summary: "Uma plataforma em desenvolvimento para diferentes usuários organizarem suas fontes e acompanharem análises de mercado.",
    objective: "A próxima etapa da Argos é dar a diferentes usuários um espaço próprio para organizar fontes e acompanhar análises. A Argos Platform está sendo desenvolvida a partir do núcleo de inteligência de mercado para atender a essa necessidade.",
    approach: "O trabalho parte do núcleo existente de coleta, detecção de variações, gráficos e resumo das informações. A arquitetura reúne interface React, serviços Python, PostgreSQL, gateway e autenticação com 2FA. O código já contém serviços de autenticação, BFF, dashboards e integração com Power BI, organizados conforme a responsabilidade de cada parte.",
    details: [["O que vem nas próximas etapas", "A experiência completa para múltiplos usuários, a expansão de conectores e a evolução dos dashboards seguem o planejamento de desenvolvimento. Os serviços existentes ainda precisam compor uma plataforma completa e homologada para disponibilidade comercial. O case acompanha essa engenharia em desenvolvimento, com acesso restrito ao ambiente particular."]],
    flow: ["Fontes", "Gateway", "Análise", "Interface"],
    closing: "Você está pensando em uma plataforma para reunir informações e análises? Conte o que precisa acompanhar.",
    cta: "Conversar sobre minha plataforma", interest: "Sistema ou plataforma",
    cover: {kicker: "PLATAFORMA EM EVOLUÇÃO", line: "Análises em um espaço próprio.", caption: "Fontes e painéis para múltiplos usuários"}
  }
);

export default projectData;
