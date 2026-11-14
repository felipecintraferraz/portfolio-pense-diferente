function GooglePolicy({settings}) {
  return <>
    <h2>Google Analytics</h2>
    <p>Com sua autorização para estatísticas, usamos Google Analytics 4, fornecido pelo Google, para medir páginas e interações. O serviço recebe eventos, identificadores em cookies, IP na conexão e informações técnicas do navegador e dispositivo. Enviamos endereços canônicos sem parâmetros ou fragmentos. Recursos de publicidade permanecem desativados.</p>
    <p>Os cookies _ga e _ga_* são configurados para até 180 dias sem renovação automática. A retenção de dados de usuários e eventos adotada no painel é de {settings.googleRetentionMonths} meses. Relatórios agregados têm regras próprias do Google. O processamento pode ocorrer fora do Brasil. Consulte a <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">política do Google</a>.</p>
  </>;
}

function ClarityPolicy() {
  return <>
    <h2>Análise da navegação com Microsoft Clarity</h2>
    <p>Com sua autorização específica, Microsoft Clarity reconstrói visualmente a navegação para produzir gravações e mapas de calor. A Microsoft recebe cliques, rolagem, estrutura das páginas, endereços acessados, origem da visita, informações técnicas e IP na conexão. O gerenciador de preferências é mascarado. Cookies _clck, por até um ano, e _clsk, por até um dia, dão continuidade à análise. A permissão de publicidade permanece desativada.</p>
    <p>Gravações comuns são retidas por 30 dias. Mapas de calor, amostras e sessões favoritas ou rotuladas podem ser retidos por até 9 meses, conforme a política da Microsoft. Pode haver processamento fora do Brasil. Consulte a <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">política da Microsoft</a>.</p>
    <p>Ao revogar, interrompemos a captura e removemos os cookies acessíveis neste domínio. O encerramento do Clarity pode transmitir um último lote registrado durante a autorização. Dados anteriormente recebidos seguem as regras de retenção do fornecedor.</p>
  </>;
}

export function PrivacyPage({settings}) {
  return (
    <main id="conteudo" className="privacy-main"><div className="shell">
      <a href="/">← Voltar ao site</a><h1>Privacidade<span>.</span></h1>
      <p>Atualizada em 14 de novembro de 2026.</p>
      <h2>Suas escolhas</h2>
      <p>A Pense Diferente utiliza recursos opcionais para entender o uso deste portfólio. Você pode aceitar, recusar ou personalizar cada finalidade pelo gerenciador “Cookies e privacidade”, disponível no rodapé. Os recursos opcionais começam após sua autorização.</p>
      <p>Salvamos a preferência no armazenamento local do navegador, pela chave pd_privacy_v1, por até 180 dias. Fechar o gerenciador adia a escolha nesta aba. Você pode reabri-lo e alterar as preferências a qualquer momento.</p>
      <p>Ao revogar, interrompemos os próximos registros e descartamos eventos locais pendentes. Contadores já agregados seguem os prazos de retenção abaixo. Sinais Do Not Track e Global Privacy Control desativam estatísticas e análise da navegação. Os recursos opcionais dependem de JavaScript e de armazenamento disponível no navegador.</p>
      <h2>Métricas próprias de navegação</h2>
      <p>Com autorização para “Estatísticas de uso”, contamos visualizações de páginas, marcos de rolagem e cliques em links. As informações ficam agregadas por dia em UTC, página, tipo de evento e destino interno.</p>
      <p>O tracker próprio registra somente esses eventos agregados. Ele opera sem identificadores de visitantes ou cookies de análise e utiliza caminhos internos de páginas, descartando parâmetros, fragmentos e origem da visita.</p>
      <p>O banco fica fora da pasta pública, com acesso ao painel protegido por senha. Os totais são conservados por até 90 dias, com limpeza na próxima coleta ou acesso ao painel após o vencimento. Para limitar abuso do endpoint, uma impressão criptográfica temporária do IP, com chave por janela de 15 minutos, é mantida por até uma hora e removida no próximo processamento. A infraestrutura de hospedagem pode manter seus próprios registros técnicos de acesso e segurança.</p>
      {settings.googleAnalyticsId ? <GooglePolicy settings={settings} /> : null}
      {settings.clarityProjectId ? <ClarityPolicy /> : null}
      <h2>Imagens, fontes e links externos</h2>
      <p>Fontes e imagens são servidas localmente. Links para os sites do portfólio levam a ambientes independentes, com suas próprias práticas de privacidade. Sistemas particulares são apresentados por descrições e capturas locais.</p>
      <noscript><p>Ative o JavaScript para gerenciar as preferências de estatísticas.</p></noscript>
    </div></main>
  );
}
