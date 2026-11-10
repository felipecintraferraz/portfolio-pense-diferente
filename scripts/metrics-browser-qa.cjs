/* Behavior instrumentation tests; every metrics/contact request is intercepted. */
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PD_PLAYWRIGHT_MODULE||'@playwright/test');
const base=process.env.PD_BASE_URL||'http://127.0.0.1:8086';
(async()=>{
 const browser=await chromium.connectOverCDP(process.env.PD_CDP_URL||'http://127.0.0.1:9256');const checks=[];const pass=name=>checks.push({name,passed:true});
 const packets=[];const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await context.addCookies([{name:'synthetic_cookie_must_not_be_sent',value:'private',url:base}]);
 await context.route('**/api/contato.php',r=>r.fulfill({status:503,json:{ok:false,message:'Endpoint sintético.'}}));
 await context.route('**/api/metricas.php',r=>{packets.push({data:r.request().postDataJSON(),headers:r.request().headers()});return r.fulfill({status:202,json:{ok:true}});});
 const p=await context.newPage();await p.goto(base+'/?email=must-not-be-collected#servicos');await p.waitForTimeout(1400);assert.equal(packets.length,0);pass('No collection before explicit consent');await p.locator('[data-privacy-accept]').click();await p.waitForTimeout(1700);
 assert.ok(packets.some(x=>x.data.events.some(e=>e.name==='page_view')));assert.ok(packets.every(x=>x.data.page==='/'&&!x.headers.cookie&&!x.headers.referer));pass('Page views strip query/hash, omit credentials and referrer');
 await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(1700);assert.ok(packets.some(x=>x.data.events.some(e=>e.name==='scroll_100')));pass('Content scroll milestones');
 await p.locator('#nome').fill('Synthetic private name');await p.locator('#mensagem').fill('Synthetic private message');await p.waitForTimeout(1400);
 assert.ok(packets.some(x=>x.data.events.some(e=>e.name==='form_start')));assert.ok(!JSON.stringify(packets).includes('Synthetic private'));assert.ok(!packets.some(x=>x.data.events.some(e=>e.name==='form_accepted')));pass('Form start captures no values and never synthesizes acceptance');
 await p.goto(base+'/servicos/');await p.locator('a[href="/servicos/criacao-de-sites/"]').last().click();await p.waitForTimeout(1600);assert.ok(packets.some(x=>x.data.events.some(e=>e.name==='service_click'&&e.target==='/servicos/criacao-de-sites/')));pass('Contextual service clicks');
 await p.goto(base+'/privacidade.html');await p.locator('[data-privacy-open]').click();await p.locator('[data-privacy-reject]').click();const before=packets.length;await p.goto(base+'/projetos/');await p.waitForTimeout(1700);assert.equal(packets.length,before);pass('Opt-out persists across navigation');
 await p.goto(base+'/privacidade.html');await p.locator('[data-privacy-open]').click();await p.locator('[data-privacy-accept]').click();await p.waitForTimeout(1600);assert.ok(packets.length>before);pass('Visitor can enable aggregate metrics again');
 await context.close();
 for(const mode of ['dnt','gpc','storage-blocked']){
  const c=await browser.newContext();let requests=0;
  await c.route('**/api/metricas.php',r=>{requests++;return r.fulfill({status:202,json:{ok:true}});});
  await c.route('**/api/contato.php',r=>r.fulfill({status:503,json:{ok:false}}));
  await c.addInitScript(mode=>{if(mode==='dnt')Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'});if(mode==='gpc')Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true});if(mode==='storage-blocked')Storage.prototype.getItem=()=>{throw Error('synthetic blocked storage')};},mode);
  const page=await c.newPage();await page.goto(base+'/privacidade.html');await page.locator('[data-privacy-accept]').click();await page.waitForTimeout(1800);assert.equal(requests,0);assert.equal(await page.evaluate(()=>window.pdMetricsAllowed()),false);pass('Privacy respected: '+mode);await c.close();
 }
 fs.mkdirSync('revisao/seo',{recursive:true});fs.writeFileSync('revisao/seo/metrics-browser.json',JSON.stringify({at:new Date().toISOString(),base,checks,syntheticBatches:packets.length,externalEmails:0,note:'No payload values or visitor data included in report. All telemetry intercepted.'},null,2)+'\n');console.log(JSON.stringify({checks:checks.length,passed:true,externalEmails:0}));await browser.close();
})().catch(e=>{console.error(e.stack);process.exit(1);});
