"use strict";
// Aggregate behavior only. No visitor IDs, cookies, query strings, referrers or form values.
(() => {
  const preference = "pd_metrics_optout";
  const privacySignal = () => navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true;
  function allowed() {
    try { return !privacySignal() && localStorage.getItem(preference) !== "1"; }
    catch { return false; }
  }
  window.pdMetricsAllowed = allowed;
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  const page = new URL(canonical.href).pathname;
  let queue = [], timer, viewed = false, formStarted = false;
  const milestones = new Set();
  function flush() {
    clearTimeout(timer); timer = null;
    if (!allowed()) { queue = []; return; }
    if (!queue.length) return;
    const events = queue.splice(0,12);
    fetch('/api/metricas.php', {method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({page,events})}).catch(() => {});
    if (queue.length) timer = setTimeout(flush,1200);
  }
  function event(name,target='') {
    if (!allowed() || document.visibilityState !== 'visible' || queue.length >= 24) return;
    queue.push({name,target});
    if (!timer) timer = setTimeout(flush,1200);
  }
  function view() { if (!viewed && allowed() && document.visibilityState === 'visible') { viewed = true; event('page_view'); } }
  function depth() {
    if (!allowed() || !viewed) return;
    const content = document.querySelector('main');
    if (!content) return;
    const rect = content.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1,(innerHeight - rect.top)/rect.height));
    for (const value of [25,50,75,100]) if (ratio >= value/100 && !milestones.has(value)) { milestones.add(value); event('scroll_'+value); }
  }
  const button = document.querySelector('[data-metrics-preference]');
  const status = document.querySelector('[data-metrics-status]');
  function preferenceUI() {
    if (!button) return;
    button.hidden = false;
    button.textContent = allowed() ? 'Desativar métricas neste navegador' : 'Permitir métricas neste navegador';
    button.disabled = privacySignal();
    if (status) status.textContent = privacySignal() ? 'Coleta desativada pelo sinal de privacidade do seu navegador.' : allowed() ? 'Métricas agregadas habilitadas neste navegador.' : 'Métricas desativadas neste navegador.';
  }
  button?.addEventListener('click', () => {
    try { const stop=allowed();if(stop) localStorage.setItem(preference,'1'); else localStorage.removeItem(preference);queue=[];clearTimeout(timer);timer=null;preferenceUI();view(); }
    catch { if(status)status.textContent='Não foi possível salvar a preferência. A coleta permanece desativada.'; }
  });
  preferenceUI();view();
  addEventListener('scroll',depth,{passive:true});addEventListener('resize',depth,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();else {view();depth();}});
  addEventListener('pagehide',flush);
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href]');if(!link)return;
    const dest=new URL(link.href,location.href);
    if(dest.protocol==='mailto:'){event('contact_click','email');flush();return;}
    if(!['http:','https:'].includes(dest.protocol))return;
    if(dest.origin!==location.origin){event('outbound_click','externo');flush();return;}
    const target=dest.pathname;
    event(dest.hash==='#contato'?'contact_click':target.startsWith('/servicos/')?'service_click':target.startsWith('/projetos/')?'case_click':target.startsWith('/guias/')?'guide_click':'nav_click',target);
    // Start navigation events before leaving; keepalive survives the document.
    flush();
  });
  document.querySelector('#brief-form')?.addEventListener('focusin',()=>{if(!formStarted){formStarted=true;event('form_start');}});
  setTimeout(depth,1000);
})();
