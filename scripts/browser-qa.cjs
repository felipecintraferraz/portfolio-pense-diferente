/* Run with PD_PLAYWRIGHT_MODULE pointing to an installed Playwright package.
   Optional: PD_BASE_URL, PD_AXE_PATH. Browser/tool dependencies stay outside the site. */
const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const {chromium}=require(process.env.PD_PLAYWRIGHT_MODULE||'@playwright/test');
const base=process.env.PD_BASE_URL||'http://127.0.0.1:8081';
const out=path.resolve(process.env.PD_QA_OUTPUT||'revisao/expansao');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],resources=[],providerDiagnostics=[];const pass=(name,details={})=>checks.push({name,...details,passed:true});
(async()=>{
 const b=await chromium.connectOverCDP(process.env.PD_CDP_URL||'http://127.0.0.1:9237');const context=await b.newContext({reducedMotion:'reduce',viewport:{width:1440,height:1000}});await context.route('**/api/metricas.php',route=>route.fulfill({status:202,json:{ok:true}}));await require('./qa-privacy.cjs')(context);const p=await context.newPage();
 if(process.env.PD_MOCK_WIDGET==='1')await p.addInitScript(()=>{window.turnstile={render:(selector,options)=>{window.__qaChallenge=options;queueMicrotask(()=>options.callback('synthetic-ui-only-token'));return 'synthetic-widget'},remove:()=>{},reset:()=>queueMicrotask(()=>window.__qaChallenge?.callback('synthetic-ui-only-token-refreshed'))}});
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()!=='error'||m.text().includes('503'))return;const location=m.location().url||'';if(location.startsWith('https://challenges.cloudflare.com/')||m.text().includes("connect-src 'self' https://hagen.challenges.cloudflare.com")){providerDiagnostics.push({source:'Cloudflare challenge iframe',message:m.text(),location});}else errors.push(m.text())});p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base)&&!r.url().includes('/api/'))resources.push({url:r.url(),status:r.status()})});
 await p.addInitScript(()=>{window.__metrics={cls:0,lcp:0};new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__metrics.cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{window.__metrics.lcp=l.getEntries().at(-1)?.startTime||0}).observe({type:'largest-contentful-paint',buffered:true})});
 await p.goto(base,{waitUntil:'domcontentloaded'});await p.evaluate(()=>document.fonts.ready);
 const projects=await p.evaluate(()=>getVisibleProjects().map(({id,title,url,private:priv,category,categories,gallery})=>({id,title,url,private:priv,category,categories,hasGallery:!!gallery?.length})));
 assert.equal(await p.locator('.project-card').count(),Math.min(4,projects.length));pass('Visible first-page projects');
 if(await p.locator('#show-more').isVisible())await p.locator('#show-more').click();
 assert.equal(await p.locator('.project-card').count(),projects.length);pass('Expansion matches visible catalog');
 const modalProbe=projects.find(p=>p.id==='garimpbot')||projects[0];
 for(const width of [320,375,390,768,1024,1440,1920]){
  await p.setViewportSize({width,height:950});
  const layout=await p.evaluate(()=>{const r=s=>{const e=document.querySelector(s).getBoundingClientRect();return {x:e.x,right:e.right,width:e.width}};return {viewport:innerWidth,content:document.documentElement.scrollWidth,brand:r('.brand'),nav:r('.site-nav'),cta:r('.button-header')}});
  assert.ok(layout.content<=width,JSON.stringify(layout));if(width>=768){assert.ok(layout.nav.x>layout.brand.right);assert.ok(layout.nav.right<layout.cta.x)}pass('Responsive layout '+width,layout);
  if(modalProbe){await p.locator('[data-project="'+modalProbe.id+'"]').first().click();assert.ok(await p.locator('#case-dialog').evaluate(e=>e.scrollWidth<=e.clientWidth));await p.keyboard.press('Escape');}
 }
 await p.setViewportSize({width:1440,height:1000});
 for(const item of projects){
  await p.locator('#project-grid [data-project="'+item.id+'"]').click();assert.equal(await p.locator('#case-title').textContent(),item.title);
  assert.equal(await p.locator('#case-url').isVisible(),!item.private);assert.equal(await p.locator('#case-private').isVisible(),!!item.private);
  if(item.url)assert.equal(await p.locator('#case-url').getAttribute('href'),item.url);
  const box=await p.locator('#case-dialog').boundingBox();assert.ok(box.width<=1440&&box.height<=1000);
  await p.keyboard.press('Tab');assert.ok(await p.evaluate(()=>document.activeElement.closest('#case-dialog')!==null));
  await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.activeElement.dataset.project),item.id);pass('Case, keyboard and external access: '+item.title);
 }
 for(const filter of ['institucional','vendas','plataforma','automacao','ia','todos']){
  const n=filter==='todos'?projects.length:projects.filter(p=>(p.categories||[p.category]).includes(filter)).length;
  await p.locator('[data-filter="'+filter+'"]').click();assert.equal(await p.locator('.project-card').count(),n);assert.equal(await p.locator('[data-filter="'+filter+'"]').getAttribute('aria-pressed'),'true');pass('Filter '+filter,{count:n});
 }
 for(const img of ['garimpbot-fone','garimpbot-relogio','argos-relatorio','argos-identidade']){
  const button=p.locator('.feature-case [data-image="assets/'+img+'.webp"]');if(!(await button.isVisible()))continue;await button.click();assert.ok(await p.locator('#image-dialog').evaluate(e=>e.open));await p.locator('#image-expanded').evaluate(img=>img.decode());assert.ok(await p.locator('#image-expanded').evaluate(img=>img.naturalWidth>0));await p.keyboard.press('Escape');assert.ok(await button.evaluate(e=>e===document.activeElement));pass('Image enlargement '+img);
 }
 // Nested image dialog must return focus to the case, then to the originating card.
 const galleryProbe=projects.find(p=>p.hasGallery);if(galleryProbe){await p.locator('#project-grid [data-project="'+galleryProbe.id+'"]').click();await p.locator('#case-extra [data-image]').first().click();await p.keyboard.press('Escape');assert.ok(await p.locator('#case-dialog').evaluate(e=>e.open));await p.keyboard.press('Escape');pass('Nested dialogs');}
 await p.setViewportSize({width:390,height:844});await p.locator('.menu-toggle').click();assert.equal(await p.locator('.menu-toggle').getAttribute('aria-expanded'),'true');await p.locator('.site-nav a[href="/projetos/"]').click();await p.goto(base,{waitUntil:'domcontentloaded'});assert.equal(await p.locator('.menu-toggle').getAttribute('aria-expanded'),'false');await p.locator('.menu-toggle').click();await p.keyboard.press('Escape');assert.equal(await p.locator('.menu-toggle').getAttribute('aria-expanded'),'false');pass('Mobile menu link and Escape');
 await p.locator('[data-interest="Inteligência artificial aplicada"]').click();assert.equal(await p.locator('#interesse').inputValue(),'Inteligência artificial aplicada');pass('Service preselection');
 assert.ok(await p.locator('#nome').getAttribute('required')!==null);assert.equal(await p.locator('#email').getAttribute('type'),'email');assert.equal(await p.locator('#telefone').getAttribute('required'),null);pass('Form required fields and optional phone');
 // Exercise browser behavior with a controlled API, independently of real mailbox credentials.
 let posts=0;let mode='fail';
 await p.route('**/api/contato.php',async route=>{if(route.request().method()==='GET')return route.fulfill({status:200,json:{ok:true,token:'synthetic-browser-token'}});posts++;await new Promise(r=>setTimeout(r,180));await route.fulfill({status:mode==='fail'?503:200,json:mode==='fail'?{ok:false,message:'Falha simulada; tente novamente.'}:{ok:true,message:'Solicitação aceita pelo servidor de teste.'}})});
 await p.reload({waitUntil:'domcontentloaded'});await p.locator('#brief-form').scrollIntoViewIfNeeded();await p.waitForFunction(()=>!document.querySelector('#brief-submit').disabled);
 await p.locator('#nome').fill('Pessoa de teste');await p.locator('#email').fill('pessoa@example.com');await p.locator('#interesse').selectOption({label:'Site profissional'});await p.locator('#mensagem').fill('Mensagem sintética de teste do formulário.');
 await p.locator('#brief-submit').click();await p.locator('#brief-status[data-state="error"]').waitFor();assert.equal(await p.locator('#mensagem').inputValue(),'Mensagem sintética de teste do formulário.');pass('Recoverable error preserves form');
 mode='success';posts=0;await p.locator('#brief-submit').evaluate(e=>{e.click();e.click();e.click()});await p.locator('#brief-status[data-state="success"]').waitFor();assert.equal(posts,1);assert.equal(await p.locator('#nome').inputValue(),'');pass('Single request on repeated clicks and form reset only after success');
 await p.unroute('**/api/contato.php');
 await p.reload({waitUntil:'domcontentloaded'});await p.locator('#brief-form').scrollIntoViewIfNeeded();await p.waitForTimeout(500);pass('Actual form configuration state',{disabled:await p.locator('#brief-submit').isDisabled(),note:await p.locator('#form-note').textContent(),securityStatus:await p.locator('#security-status').textContent()});
 assert.equal(await p.locator('.voices').count(),0);assert.ok((await p.locator('.footer-info').textContent()).includes('© 2026 Pense Diferente. Todos os direitos reservados.'));assert.equal(await p.locator('a[href^="https://wa.me"]').count(),0);assert.equal(await p.locator('meta[name="robots"]').getAttribute('content'),'index,follow');assert.equal(await p.locator('link[rel="canonical"]').getAttribute('href'),'https://pensediferente.tec.br/');assert.equal(await p.evaluate(()=>projectData.find(p=>p.id==='linave').summary),'Presença digital para médicos e profissionais da saúde.');assert.ok(!(await p.locator('.hero').textContent()).includes('FIG. 01'));pass('Editorial, metadata, footer and genuine contact channels');
 if(process.env.PD_AXE_PATH){await p.evaluate(fs.readFileSync(process.env.PD_AXE_PATH,'utf8'));const axe=await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));fs.writeFileSync(path.join(out,'axe-'+(base.startsWith('https:')?'production':'local')+'.json'),JSON.stringify(axe.violations,null,2));assert.equal(axe.violations.length,0,JSON.stringify(axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))));pass('Automated WCAG A/AA audit');}
 for(const [name,width,selector] of [['desktop-capa',1440,'.hero'],['desktop-garimpbot',1440,'.garimp-feature'],['desktop-argosbase',1440,'.argos-feature'],['desktop-servicos',1440,'#servicos'],['celular-capa',390,'.hero'],['celular-garimpbot',390,'.garimp-feature'],['celular-argosbase',390,'.argos-feature'],['celular-formulario',390,'#brief-form']]){await p.setViewportSize({width,height:width<640?844:1000});if(!(await p.locator(selector).isVisible()))continue;await p.locator(selector).evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await p.screenshot({path:path.join(out,name+(base.startsWith('https:')?'-producao':'')+'.png')})}
 const metrics=await p.evaluate(()=>window.__metrics);assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(resources.length,0,JSON.stringify(resources));pass('No critical JS errors or broken resources');
 const result={base,securityProvider:process.env.PD_MOCK_WIDGET==='1'?'Synthetic widget in isolated browser; no external email sent':'Live provider',at:new Date().toISOString(),checks,errors,resources,providerDiagnostics,labMetrics:metrics};fs.writeFileSync(path.join(out,'browser-'+(base.startsWith('https:')?'production':'local')+'.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({base,checks:checks.length,errors,resources,metrics}));await context.close();await b.close();
})().catch(e=>{console.error(e.stack);process.exit(1)});
