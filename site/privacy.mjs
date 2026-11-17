// Privacy copy is data: preserve the stated providers, consent rules and retention.
export const privacyContent = {
  dialog: {
    eyebrow: 'SUAS ESCOLHAS',
    closeLabel: 'Fechar cookies e privacidade',
    closeSymbol: '×',
    title: 'Cookies e privacidade',
    description: 'Com sua permissão, medimos as visitas e interações com o site e guardamos um resumo das páginas e projetos para acompanhar seu contato. Você escolhe cada finalidade.',
    descriptionWithNavigation: 'Com sua permissão, medimos o uso do site, analisamos a navegação e guardamos um resumo para acompanhar seu contato. Você escolhe cada finalidade.',
    policyLink: { href: '/privacidade.html', label: 'Política de privacidade' },
    acceptLabel: 'Aceitar todos',
    rejectLabel: 'Recusar opcionais',
    customizeLabel: 'Personalizar',
    preferencesTitle: 'Suas preferências',
    preferencesDescription: 'Escolha quais recursos deseja ativar. O formulário funciona com as opções desativadas.',
    optionalLegend: 'Finalidades opcionais',
    statistics: {
      label: 'Estatísticas de uso',
      help: 'Entender as visitas e interações do site.',
      detailsLabel: 'Como funciona',
      details: 'Contamos páginas, cliques, rolagem e etapas do contato em métricas próprias agregadas, sem conteúdo dos campos. Os totais ficam salvos por até 90 dias. ',
      googleDetails: 'Também usamos Google Analytics (Google) para essas estatísticas, com cookies por até 180 dias e informações técnicas de acesso. Recursos de publicidade ficam desativados. ',
      privacySignals: 'Sinais de privacidade do navegador também são respeitados.',
    },
    navigation: {
      label: 'Análise da navegação',
      help: 'Entender a navegação com mapas de calor e gravações.',
      detailsLabel: 'Como funciona',
      details: 'Microsoft Clarity reconstrói visualmente páginas, cliques e rolagem, com cookies e informações técnicas. O formulário e este gerenciador são mascarados. Gravações por 30 dias, amostras, favoritas e mapas de calor por até 9 meses. Não enviamos identificação personalizada e a permissão de publicidade permanece desativada.',
    },
    contactContext: {
      label: 'Contexto do atendimento',
      help: 'Incluir as páginas e projetos visitados no seu pedido de contato.',
      detailsLabel: 'Como funciona',
      details: 'O registro começa após sua autorização e fica nesta aba por até 30 minutos, limitado aos últimos 20 eventos. Inclui apenas caminhos de páginas e projetos deste site, sem campos do formulário ou parâmetros de URL. Só é enviado à Pense Diferente junto ao contato. Desativar apaga o resumo local.',
    },
    savedChoices: 'A proteção do formulário usa recursos essenciais, incluindo Cloudflare Turnstile quando o envio está disponível. Suas escolhas ficam salvas neste navegador por até 180 dias.',
    disabledBySignals: 'O sinal de privacidade do seu navegador mantém as estatísticas e a análise de navegação desativadas.',
    backLabel: 'Voltar',
    saveLabel: 'Salvar preferências',
    storageFailure: 'Não foi possível salvar neste navegador. Os recursos opcionais permanecem desativados.',
  },
  page: {
    backLink: { href: '/', label: '← Voltar ao site' },
    title: 'Privacidade',
    titlePunctuation: '.',
    updated: 'Atualizada em 17 de novembro de 2026.',
    recipient: {
      title: 'Quem recebe seu contato',
      beforeEmail: 'A Pense Diferente, em Juiz de Fora, MG, recebe solicitações pelo endereço ',
      email: 'contato@pensediferente.tec.br',
      afterEmail: '. Esse também é o canal para dúvidas sobre o tratamento de dados.',
    },
    contact: {
      title: 'Dados e finalidade',
      paragraphs: [
        'Ao solicitar uma proposta, você informa nome, e-mail, serviço de interesse, descrição do projeto e, se desejar, telefone/WhatsApp. Usamos essas informações para responder, esclarecer necessidades e preparar uma proposta, no contexto das providências anteriores à eventual contratação solicitadas por você.',
        'Não inclua senhas, documentos, informações financeiras ou dados sensíveis no campo de mensagem. O formulário não permite anexos.',
      ],
    },
    processing: {
      title: 'Processamento e segurança',
      paragraphs: [
        'Quando o envio está disponível, o servidor valida os campos e encaminha a mensagem ao e-mail institucional por SMTP autenticado e conexão criptografada. A confirmação na tela indica aceitação pelo serviço de e-mail, sem comprovar leitura ou chegada à caixa de entrada.',
        'A hospedagem e o provedor de e-mail participam desse processamento. O conteúdo não é enviado a modelos de inteligência artificial nem usado para treinamento pela aplicação. Não comercializamos seus dados.',
      ],
    },
    retention: {
      title: 'Registros e retenção',
      paragraphs: [
        'O conteúdo do formulário não é salvo em banco no site. A proteção antispam armazena uma impressão criptográfica do IP por até uma hora e identificadores, impressões criptográficas do conteúdo e dos tokens de segurança e estado de envio por até 24 horas. Esses registros não contêm o texto da mensagem e são removidos durante solicitações posteriores; em períodos sem novos envios, a limpeza ocorre na próxima solicitação.',
        'Solicitações enviadas ficam no e-mail institucional para atendimento e eventual acompanhamento da proposta. A retenção depende da continuidade do contato e de obrigações aplicáveis. Você pode solicitar avaliação de exclusão a qualquer momento; não há promessa de um prazo automático de eliminação que o sistema não execute.',
        'A infraestrutura de hospedagem pode manter registros técnicos de acesso e segurança segundo suas configurações. A aplicação registra categorias de falha sem incluir o conteúdo dos campos nem credenciais.',
      ],
    },
    choices: {
      title: 'Suas escolhas',
      paragraphs: [
        'A Pense Diferente utiliza recursos opcionais para entender o uso deste portfólio. Você pode aceitar, recusar ou personalizar cada finalidade pelo gerenciador “Cookies e privacidade”, disponível no rodapé. Os recursos opcionais começam após sua autorização.',
        'Salvamos a preferência no armazenamento local do navegador, pela chave pd_privacy_v1, por até 180 dias. Fechar o gerenciador adia a escolha nesta aba. Você pode reabri-lo e alterar as preferências a qualquer momento.',
        'Ao revogar, interrompemos os próximos registros e descartamos eventos locais pendentes. Desativar o contexto do atendimento também apaga o resumo desta aba. Mensagens já recebidas e contadores agregados seguem os prazos de retenção descritos aqui. Sinais Do Not Track e Global Privacy Control desativam estatísticas e análise da navegação. Sem JavaScript ou armazenamento disponível e válido, os recursos opcionais permanecem desativados.',
      ],
    },
    essentialSecurity: {
      title: 'Proteção do formulário',
      session: 'Ao se aproximar do formulário, quando o envio está configurado, um cookie de sessão essencial e temporário (pd_contact) protege a solicitação contra uso indevido. Ele é restrito ao site, não é acessível por JavaScript e é transmitido por HTTPS em produção. A hospedagem também pode usar cookies técnicos. Esses recursos de segurança são independentes das escolhas opcionais.',
      turnstile: 'O formulário utiliza Cloudflare Turnstile para reduzir envios automatizados. A verificação é carregada quando você se aproxima do formulário e pode processar IP, características técnicas do navegador e um token de segurança. O servidor envia esse token à Cloudflare para validação, sem enviar nome, e-mail, telefone nem descrição do projeto a esse serviço. A verificação pode exigir interação; se falhar, os campos preenchidos são preservados. Consulte a ',
      policyLink: { href: 'https://www.cloudflare.com/privacypolicy/', label: 'política de privacidade da Cloudflare' },
      linkSuffix: '.',
    },
    metrics: {
      title: 'Métricas próprias de navegação',
      paragraphs: [
        'Com autorização para “Estatísticas de uso”, contamos visualizações de páginas, marcos de rolagem, cliques em links de serviços, projetos, guias e contato e o início do preenchimento do formulário. Solicitações aceitas só são contadas pelo servidor após uma nova aceitação real pelo serviço de e-mail, quando a medição está habilitada no navegador. Essa contagem não comprova leitura nem chegada à caixa de entrada. As informações ficam agregadas por dia em UTC, página, tipo de evento e destino interno.',
        'O tracker próprio registra somente esses eventos agregados. Ele opera sem identificadores de visitantes ou cookies de análise e utiliza caminhos internos de páginas, descartando parâmetros, fragmentos e origem da visita.',
        'O banco fica fora da pasta pública, com acesso ao painel protegido por senha. Os totais são conservados por até 90 dias, com limpeza na próxima coleta ou acesso ao painel após o vencimento. Para limitar abuso do endpoint, uma impressão criptográfica temporária do IP, com chave por janela de 15 minutos, é mantida por até uma hora e removida no próximo processamento. A infraestrutura de hospedagem pode manter seus próprios registros técnicos de acesso e segurança.',
      ],
    },
    google: {
      title: 'Google Analytics',
      description: 'Com sua autorização para estatísticas, usamos Google Analytics 4, fornecido pelo Google, para medir páginas e interações. O serviço recebe eventos, identificadores em cookies, IP na conexão e informações técnicas do navegador e dispositivo. Enviamos endereços canônicos sem parâmetros ou fragmentos. Não enviamos campos do formulário, identificadores de conta nem origem da visita. Recursos de publicidade, Google Signals e personalização permanecem desativados.',
      retention: 'Os cookies _ga e _ga_* são configurados para até 180 dias sem renovação automática. A retenção de dados de usuários e eventos adotada no painel é de {months} meses. Relatórios agregados têm regras próprias do Google. O processamento pode ocorrer fora do Brasil. Consulte a ',
      policyLink: { href: 'https://policies.google.com/privacy', label: 'política do Google' },
      linkSuffix: '.',
    },
    clarity: {
      title: 'Análise da navegação com Microsoft Clarity',
      description: 'Com sua autorização específica, Microsoft Clarity reconstrói visualmente a navegação para produzir gravações e mapas de calor. A Microsoft recebe cliques, rolagem, estrutura das páginas, endereços acessados, origem da visita, informações técnicas e IP na conexão. Não enviamos identificação personalizada. O formulário e o gerenciador de preferências são mascarados; valores dos campos não devem integrar as gravações. Cookies _clck, por até um ano, e _clsk, por até um dia, dão continuidade à análise. A permissão de publicidade permanece desativada.',
      retention: 'Gravações comuns são retidas por 30 dias. Mapas de calor, amostras e sessões favoritas ou rotuladas podem ser retidos por até 9 meses, conforme a política da Microsoft. Pode haver processamento fora do Brasil. Consulte a ',
      policyLink: { href: 'https://privacy.microsoft.com/privacystatement', label: 'política da Microsoft' },
      linkSuffix: '.',
      revocation: 'Ao revogar, interrompemos a captura e removemos os cookies acessíveis neste domínio. O encerramento do Clarity pode transmitir um último lote registrado durante a autorização. Dados anteriormente recebidos seguem as regras de retenção do fornecedor.',
    },
    external: {
      title: 'Imagens, fontes e links externos',
      description: 'Fontes e imagens são servidas localmente. Links para os sites do portfólio levam a ambientes independentes, com suas próprias práticas de privacidade. Sistemas particulares são apresentados por descrições e capturas locais.',
    },
    context: {
      title: 'Contexto do atendimento',
      paragraphs: [
        'Essa finalidade é separada das estatísticas. Se você autorizar, começamos a guardar as páginas e fichas de projetos visitadas a partir dessa escolha. O resumo fica no armazenamento de sessão desta aba (pd_contact_context_v1), por até 30 minutos a partir do primeiro registro, limitado aos últimos 20 eventos. Ao vencer, é apagado; uma navegação posterior autorizada pode iniciar um novo resumo. Não recuperamos o percurso anterior à autorização.',
        'Registramos somente caminhos canônicos conhecidos do site e se o evento corresponde a uma página ou ficha. Não incluímos campos, textos digitados, parâmetros de URL, fragmentos, origem da visita, horários individuais, sites externos nem identificadores do visitante. O resumo não é transmitido durante a navegação: a preferência é conferida novamente ao enviar o formulário e, somente então, ele acompanha o pedido no e-mail institucional. O servidor valida os caminhos permitidos antes de incluir o resumo.',
        'Desativar remove o resumo local e impede novos registros e sua inclusão nos próximos contatos. O formulário funciona normalmente sem essa autorização. Depois de enviado, o resumo segue a retenção da solicitação no e-mail, descrita acima.',
      ],
    },
    rights: {
      title: 'Seus direitos e contato',
      beforeEmail: 'Você pode solicitar informações sobre seus dados, acesso, correção e exclusão, observadas as hipóteses de conservação aplicáveis. Escreva para ',
      afterEmail: '. Podemos pedir informações mínimas para verificar a titularidade com segurança.',
    },
    noScript: 'JavaScript desativado: nenhum evento de comportamento é coletado pelo tracker.',
  },
};
