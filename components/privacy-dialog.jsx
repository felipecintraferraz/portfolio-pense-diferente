function NavigationOption() {
  return <div className="privacy-option"><label><span>Análise da navegação</span><input type="checkbox" name="navigationAnalysis" aria-describedby="privacy-navigation-help" /></label><p id="privacy-navigation-help">Entender a navegação com mapas de calor e gravações.</p><details><summary>Como funciona</summary><p>Microsoft Clarity (Microsoft): reconstrução visual das páginas, cliques, rolagem e informações técnicas, com cookies. O formulário e este gerenciador são mascarados. Sem identificação personalizada ou permissão de publicidade. Gravações por 30 dias; amostras, favoritas e mapas de calor por até 9 meses.</p></details></div>;
}

export function PrivacyDialog({settings}) {
  return (
<dialog id="privacy-dialog" className="privacy-dialog" aria-labelledby="privacy-title" aria-describedby="privacy-description" data-clarity-mask="true">
  <div className="privacy-heading"><p className="eyebrow">SUAS ESCOLHAS</p><button type="button" className="privacy-close" data-privacy-close="" aria-label="Fechar cookies e privacidade">×</button></div>
  <div className="privacy-body">
  <div data-privacy-screen="summary">
    <h2 id="privacy-title" tabIndex="-1">Cookies e privacidade</h2>
    <p id="privacy-description">{settings.clarityProjectId ? "Com sua permissão, medimos o uso do site, analisamos a navegação e guardamos um resumo para acompanhar seu contato. Você escolhe cada finalidade." : "Com sua permissão, medimos o uso do site e guardamos um resumo das páginas e projetos para acompanhar seu contato. Você escolhe cada finalidade."}</p>
    <a className="privacy-policy" href="/privacidade.html">Política de privacidade</a>
    <div className="privacy-actions">
      <button type="button" className="button privacy-choice" data-privacy-accept="">Aceitar todos</button>
      <button type="button" className="button privacy-choice" data-privacy-reject="">Recusar opcionais</button>
    </div>
    <button type="button" className="privacy-customize" data-privacy-customize="">Personalizar</button>
  </div>
  <div data-privacy-screen="preferences" hidden>
    <h2 id="privacy-preferences-title" tabIndex="-1">Suas preferências</h2>
    <p id="privacy-preferences-description">Ative apenas o que fizer sentido para você. O formulário funciona com as opções desativadas.</p>
    <fieldset className="privacy-options">
      <legend className="sr-only">Finalidades opcionais</legend>
      <div className="privacy-option">
        <label><span>Estatísticas de uso</span><input type="checkbox" name="statistics" aria-describedby="privacy-statistics-help" /></label>
        <p id="privacy-statistics-help">Entender as visitas e interações do site.</p>
        <details><summary>Como funciona</summary><p>{"Métricas da própria Pense Diferente, sem cookies de análise: páginas, cliques, rolagem e etapas do contato, sem conteúdo dos campos. Totais por até 90 dias. "}{settings.googleAnalyticsId ? "Também usamos Google Analytics (Google) para essas estatísticas, com cookies por até 180 dias e informações técnicas de acesso. Recursos de publicidade ficam desativados. " : ""}{"Sinais de privacidade do navegador também são respeitados."}</p></details>
      </div>
      {settings.clarityProjectId ? <NavigationOption /> : null}
      <div className="privacy-option">
        <label><span>Contexto do atendimento</span><input type="checkbox" name="contactContext" aria-describedby="privacy-context-help" /></label>
        <p id="privacy-context-help">Incluir as páginas e projetos visitados no seu pedido de contato.</p>
        <details><summary>Como funciona</summary><p>O registro começa após sua autorização e fica nesta aba por até 30 minutos, limitado aos últimos 20 eventos. Inclui apenas caminhos de páginas e projetos deste site, sem campos do formulário ou parâmetros de URL. Só é enviado à Pense Diferente junto ao contato. Desativar apaga o resumo local.</p></details>
      </div>
    </fieldset>
    <p className="privacy-essential">A proteção do formulário usa recursos essenciais, incluindo Cloudflare Turnstile quando o envio está disponível. Suas escolhas ficam salvas por até 180 dias.</p>
    <p className="privacy-essential" data-privacy-signals="" hidden>O sinal de privacidade do seu navegador mantém as estatísticas e a análise de navegação desativadas.</p>
    <div className="privacy-actions">
      <button type="button" className="privacy-back" data-privacy-back="">Voltar</button>
      <button type="button" className="button button-lime" data-privacy-save="">Salvar preferências</button>
    </div>
  </div>
  </div>
  <p className="privacy-storage" role="status" hidden>Não foi possível salvar neste navegador. Os recursos opcionais permanecem desativados.</p>
</dialog>
  );
}
