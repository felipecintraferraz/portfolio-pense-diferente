/* No real POST: contact API and challenge are intercepted before any navigation. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PD_PLAYWRIGHT_MODULE||'@playwright/test');
const base=process.env.PD_BASE_URL||'http://127.0.0.1:8086';
const out=path.resolve(process.env.PD_QA_OUTPUT||'revisao/seo/browser-local');
const pages=JSON.parse(fs.readFileSync('site/generated.json','utf8')).pages;
const checks=[],errors=[],resources=[];let posts=0;
function pass(name,detail={}){checks.push({name,passed:true,...detail});}
async function intercept(context){
 await context.route('**/api/metricas.php',route=>route.fulfill({status:202,json:{ok:true}}));
 await context.route('**/api/contato.php',async route=>{
  if(route.request().method()==='GET')return route.fulfill({json:{ok:true,token:'synthetic-only-csrf',turnstile:{enabled:true,siteKey:'synthetic-only-key',action:'contact'}}});
  posts++;return route.fulfill({status:503,json:{ok:false,message:'Falha sintética para preservar o formulário.'}});
 });
 await context.route('https://challenges.cloudflare.com/**',r=>r.fulfill({contentType:'application/javascript',body:`window.turnstile={render:(selector,options)=>{window.__securityOptions=options;return 'synthetic-widget'},reset:()=>window.__securityOptions.callback('synthetic-refreshed-token')};`}));
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.connectOverCDP(process.env.PD_CDP_URL||'http://127.0.0.1:9256');
 const context=await browser.newContext({reducedMotion:'reduce'});await intercept(context);
 await require('./qa-privacy.cjs')(context);const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!(m.location().url||'').includes('/api/contato.php'))errors.push(m.text());});
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base)&&!r.url().includes('/api/'))resources.push({url:r.url(),status:r.status()});});
 const axePath=process.env.PD_AXE_PATH;
 for(const record of pages){
  await page.goto(base+record.url,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://pensediferente.tec.br'+record.url);
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:950});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),record.url+' overflow '+width);
   if(width>=768&&record.url!=='/privacidade.html'){
    const aligned=await page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();return r('.site-nav').x>r('.brand').right&&r('.site-nav').right<r('.button-header').x;});
    assert.ok(aligned,record.url+' menu alignment '+width);
   }
  }
  if(axePath){await page.evaluate(fs.readFileSync(axePath,'utf8'));const violations=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))));assert.deepEqual(violations,[],record.url+' '+JSON.stringify(violations));}
  pass('Direct page, metadata, responsive layout'+(axePath?' and axe':''),{url:record.url});
 }
 await page.goto(base+'/projetos/');assert.equal(await page.locator('.project-card').count(),13);
 await page.locator('[data-portfolio-filter="vendas"]').click();assert.equal(await page.locator('.project-card:visible').count(),3);
 await page.locator('[data-portfolio-filter="todos"]').click();assert.equal(await page.locator('.project-card:visible').count(),13);pass('Portfolio filters existing HTML without injection');
 await page.setViewportSize({width:390,height:844});await page.locator('.menu-toggle').click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');pass('Mobile menu and Escape');
 await page.goto(base+'/');assert.equal(await page.locator('#project-grid .project-card').count(),4);await page.locator('#show-more').click();assert.equal(await page.locator('#project-grid .project-card').count(),13);
 const card=page.locator('#project-grid [data-project="garimpbot"]');assert.equal(await card.getAttribute('href'),'/projetos/garimpbot/');
 await card.click();assert.ok(await page.locator('#case-dialog').evaluate(e=>e.open));assert.equal(await page.locator('#case-full-page').getAttribute('href'),'/projetos/garimpbot/');await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>!!document.activeElement.closest('#case-dialog')));await page.keyboard.press('Escape');assert.ok(await card.evaluate(e=>e===document.activeElement));pass('Home expansion, genuine modal link and keyboard');
 const popupPromise=context.waitForEvent('page');await card.click({modifiers:['Control']});const popup=await popupPromise;await popup.waitForLoadState();assert.ok(popup.url().endsWith('/projetos/garimpbot/'));await popup.close();pass('Modified click opens real case in a new tab');
 await page.goto(base+'/projetos/garimpbot/');const image=page.locator('.case-page-gallery a').first();await image.click();assert.ok(await page.locator('.image-dialog').evaluate(e=>e.open));await page.keyboard.press('Escape');assert.ok(await image.evaluate(e=>e===document.activeElement));pass('Case image gallery and focus return');
 await page.goto(base+'/?servico='+encodeURIComponent('Automação ou integração')+'#contato');assert.equal(await page.locator('#interesse').inputValue(),'Automação ou integração');
 await page.locator('#brief-form').scrollIntoViewIfNeeded();await page.waitForFunction(()=>!!window.__securityOptions);assert.ok(await page.locator('#brief-submit').isDisabled());
 await page.locator('#nome').fill('Teste sintético');await page.locator('#email').fill('teste@example.com');await page.locator('#mensagem').fill('Mensagem sintética que não deve sair do navegador de teste.');
 await page.evaluate(()=>window.__securityOptions.callback('synthetic-security-token'));await page.locator('#brief-submit').click();await page.locator('#brief-status[data-state="error"]').waitFor();assert.equal(await page.locator('#nome').inputValue(),'Teste sintético');pass('Service preselection, fail-closed challenge and recoverable error');
 await context.route('**/api/contato.php',async route=>{if(route.request().method()==='GET')return route.fulfill({json:{ok:true,token:'synthetic-only-csrf',turnstile:{enabled:false}}});posts++;return route.fulfill({json:{ok:true,message:'Aceito somente no endpoint sintético.'}});});
 await page.waitForFunction(()=>!document.querySelector('#brief-submit').disabled);const before=posts;await page.locator('#brief-submit').evaluate(e=>{e.click();e.click();e.click();});await page.locator('#brief-status[data-state="success"]').waitFor();assert.equal(posts,before+1);assert.equal(await page.locator('#nome').inputValue(),'');pass('Single synthetic POST and reset only after backend success');
 const noJs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});await intercept(noJs);const plain=await noJs.newPage();
 for(const record of pages){await plain.goto(base+record.url,{waitUntil:'load'});assert.ok((await plain.locator('main').innerText()).length>250,record.url);if(record.url==='/projetos/')assert.equal(await plain.locator('.project-card:visible').count(),13);}
 await plain.goto(base+'/');assert.equal(await plain.locator('#project-grid .project-card').count(),4);await plain.locator('#project-grid .card-hit').first().click();assert.ok(plain.url().endsWith('/projetos/linave-vieira/'));pass('All pages and case navigation work without JavaScript');
 for(const [name,url,width]of [['home-desktop','/',1440],['home-mobile','/',390],['servico-desktop','/servicos/criacao-de-sites/',1440],['servico-mobile','/servicos/automacoes/',390],['portfolio','/projetos/',1440],['case','/projetos/garimpbot/',390],['guia','/guias/site-institucional-ou-landing-page/',390]]){await page.setViewportSize({width,height:950});await page.goto(base+url,{waitUntil:'load'});await page.screenshot({path:path.join(out,name+'.png'),fullPage:false});}
 assert.deepEqual(errors,[]);assert.deepEqual(resources,[]);pass('No introduced JS errors or missing local assets');
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({at:new Date().toISOString(),base,checks,errors,resources,syntheticPosts:posts,externalEmails:0,note:'All contact requests intercepted before navigation. Axe is an automated subset, not a full accessibility certification.'},null,2)+'\n');
 console.log(JSON.stringify({base,checks:checks.length,errors,resources,externalEmails:0}));await noJs.close();await context.close();await browser.close();
})().catch(error=>{console.error(error.stack);process.exit(1);});
