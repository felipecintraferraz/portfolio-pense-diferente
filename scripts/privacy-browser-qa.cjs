/* Local, isolated browser QA. Vendor tags and contact requests are simulated.
 * No Google/Microsoft accounts, SMTP or production traffic is used. */
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const http = require('node:http'), vm = require('node:vm'), assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'revisao/privacidade');
// Validate the isolated Next build without requiring Playwright or a browser:
// node scripts/privacy-browser-qa.cjs --fixture-only
const fixtureOnly = process.argv.includes('--fixture-only');
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'pd-privacy-qa-'));
const checks = [], errors = [], servers = [];
const pass = name => { checks.push(name); console.log('PASS ' + name); };
const configAt = dir => { const context = {window: {}}; vm.runInNewContext(fs.readFileSync(path.join(dir, 'dist/privacy-config.js'), 'utf8'), context); return context.window.pdPrivacyConfig; };
function preference(config, purposes) { const savedAt = Date.now(); return {version: 1, savedAt, expiresAt: savedAt + 180 * 86400000, scopes: config.scopes, purposes: {statistics: false, navigationAnalysis: false, contactContext: false, ...purposes}}; }
function pageCsp(dir, file) {
  const configuration = path.join(path.dirname(file), '.htaccess');
  const source = fs.readFileSync(fs.existsSync(configuration) ? configuration : path.join(dir, 'dist/.htaccess'), 'utf8');
  for (const match of source.matchAll(/<Files\s+"([^"]+)"\s*>([\s\S]*?)<\/Files\s*>/g)) {
    if (match[1] !== path.basename(file)) continue;
    const policy = match[2].match(/Header always set Content-Security-Policy "([^"]+)"/);
    if (policy) return policy[1];
  }
  return fs.readFileSync(path.join(dir, 'dist/.htaccess'), 'utf8').match(/Header always set Content-Security-Policy "([^"]+)"/)[1];
}
function buildFixture() {
  // Copy source inputs only, never .env or private configuration.
  for (const directory of ['app', 'components', 'lib', 'site', 'public', 'server/api']) {
    fs.cpSync(path.join(root, directory), path.join(temporary, directory), {recursive:true});
  }
  for (const file of ['package.json', 'package-lock.json', 'next.config.mjs']) fs.copyFileSync(path.join(root,file),path.join(temporary,file));
  fs.mkdirSync(path.join(temporary,'scripts'));
  for (const file of ['build-site.mjs', 'prepare-public.mjs', 'export-site.mjs', 'privacy-config.mjs']) {
    fs.copyFileSync(path.join(root,'scripts',file),path.join(temporary,'scripts',file));
  }
  // Turbopack requires dependencies inside the fixture's filesystem root; an
  // external node_modules symlink is rejected. Reuse the installed packages
  // as a local copy, with no npm install, browser installation or download.
  fs.cpSync(path.join(root,'node_modules'), path.join(temporary,'node_modules'), {recursive:true});
  execFileSync(process.execPath,[path.join(temporary,'scripts/build-site.mjs')],{
    cwd:temporary,
    env:{...process.env, NEXT_TELEMETRY_DISABLED:'1', PD_GOOGLE_ANALYTICS_ID:'G-TEST123456', PD_CLARITY_PROJECT_ID:'abc123def4', PD_GOOGLE_ANALYTICS_RETENTION_MONTHS:'2'},
    stdio:'pipe', maxBuffer:10*1024*1024,
  });
}
function checkFixture() {
  const providers = configAt(temporary);
  assert.equal(providers.googleAnalyticsId,'G-TEST123456');
  assert.equal(providers.clarityProjectId,'abc123def4');
  const records = JSON.parse(fs.readFileSync(path.join(temporary,'site/generated.json'),'utf8')).pages;
  for (const record of [...records,{url:'/404.html'}]) {
    const file = path.join(temporary,'dist',record.url.endsWith('/') ? record.url.slice(1)+'index.html' : record.url.slice(1));
    const html = fs.readFileSync(file,'utf8'), csp = pageCsp(temporary,file);
    const sources = csp.split(';').find(directive=>directive.trim().startsWith('script-src ')).split(/\s+/);
    assert.ok(!sources.includes("'unsafe-inline'"));
    for (const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
      if (/\bsrc\s*=/i.test(script[1])) continue;
      const hash = "'sha256-"+createHash('sha256').update(script[2]).digest('base64')+"'";
      assert.ok(sources.includes(hash),record.url+': script inline ausente da CSP');
    }
  }
  const home = fs.readFileSync(path.join(temporary,'dist/index.html'),'utf8');
  assert.ok(home.includes('name="navigationAnalysis"'));
  assert.ok(fs.existsSync(path.join(temporary,'dist/_next/static')));
  return records.length;
}
async function serve(dir) {
  const types = {'.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.woff2':'font/woff2'};
  const server = http.createServer((req, res) => {
    let name = new URL(req.url, 'http://localhost').pathname;
    if (name.endsWith('/')) name += 'index.html';
    const file = path.resolve(dir, 'dist', '.' + name);
    if (!file.startsWith(path.join(dir, 'dist') + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.setHeader('Content-Security-Policy', pageCsp(dir,file)); res.end(fs.readFileSync(file));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); servers.push(server);
  return 'http://127.0.0.1:' + server.address().port;
}
const fakeGoogle = `(() => {
  let consent='denied'; const queue=window.dataLayer||[];
  const apply=args=>{const a=Array.from(args);if(a[0]==='consent')consent=a[2].analytics_storage;
    if(a[0]==='event'&&consent==='granted'&&!window['ga-disable-G-TEST123456'])fetch('https://www.google-analytics.com/g/collect',{method:'POST',body:JSON.stringify(a)});};
  queue.push=function(args){Array.prototype.push.call(this,args);apply(args);};for(const args of [...queue])apply(args);
})();`;
// ConsentV2 denied intentionally keeps the mock's cookieless timer running: stop is required.
const fakeClarity = `(() => {
  const queue=window.clarity?.q||[];let timer, consent=false;
  const upload=()=>fetch('https://www.clarity.ms/collect',{method:'POST',body:JSON.stringify({consent})});
  const start=()=>{clearInterval(timer);timer=setInterval(upload,250)};
  window.__clarityCalls=[];window.clarity=(name,arg)=>{window.__clarityCalls.push([name,arg]);
    if(name==='start')start();if(name==='consentv2'){consent=arg.analytics_Storage==='granted';if(consent)document.cookie='_clck=synthetic; path=/';}
    if(name==='stop'){clearInterval(timer);upload();}};
  window.clarity.v='synthetic';start();for(const args of queue)window.clarity(...args);
})();`;
async function session(browser, base, viewport, init, claritySource) {
  const context = await browser.newContext({viewport, reducedMotion:'reduce'});
  if (init) await context.addInitScript(init);
  const metrics = [], contacts = [], remote = [];
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== base) {
      remote.push({url: request.url(), body: request.postData()});
      if (url.hostname === 'www.googletagmanager.com') return route.fulfill({contentType:'application/javascript', body:fakeGoogle});
      if (url.pathname.startsWith('/tag/')) return route.fulfill({contentType:'application/javascript', body:claritySource || fakeClarity});
      return route.fulfill({status:204, body:''});
    }
    if (url.pathname === '/api/metricas.php') { metrics.push({body:request.postDataJSON(),headers:request.headers()}); return route.fulfill({status:202,json:{ok:true}}); }
    if (url.pathname === '/api/contato.php') {
      if (request.method() === 'POST') { contacts.push({body:request.postDataJSON(),headers:request.headers()}); return route.fulfill({json:{ok:true,message:'Aceitação sintética, sem envio de e-mail.'}}); }
      return route.fulfill({json:{ok:true,token:'synthetic-token',turnstile:{enabled:false}}});
    }
    return route.continue();
  });
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  const page = await context.newPage();
  return {context,page,metrics,contacts,remote};
}
async function open(page) { await page.locator('[data-privacy-open]').click(); await page.locator('#privacy-dialog').waitFor({state:'visible'}); }
async function ready(page) {
  // Next hydrates first, then loads the preserved enhancement scripts in order.
  await page.waitForFunction(()=>Boolean(window.pdPrivacy) && (!document.querySelector('#project-grid') || typeof window.renderProjects==='function'));
}
async function visit(page, url) { await page.goto(url); await ready(page); }
async function customize(page) { await page.locator('[data-privacy-customize]').click(); }
async function save(page) { await page.locator('[data-privacy-save]').click(); assert.equal(await page.locator('#privacy-dialog').evaluate(d=>d.open), false); }
async function fillAndSend(s, message) {
  await s.page.locator('#nome').fill('Pessoa sintética');
  await s.page.locator('#email').fill('synthetic@example.com');
  await s.page.locator('#interesse').selectOption('Site profissional');
  await s.page.locator('#mensagem').fill(message);
  await s.page.locator('#brief-submit:not(:disabled)').waitFor();
  const before = s.contacts.length;
  await s.page.locator('#brief-submit').click();
  await s.page.waitForFunction(()=>document.querySelector('#brief-status').dataset.state==='success');
  assert.equal(s.contacts.length, before+1);
  return s.contacts.at(-1);
}
(async () => {
  let browser;
  try {
    fs.mkdirSync(out, {recursive:true});
    buildFixture();
    const fixturePages = checkFixture();
    if (fixtureOnly) { console.log(JSON.stringify({passed:true,fixturePages,browser:false,externalEmail:0})); return; }
    const base = await serve(root), configured = await serve(temporary), config = configAt(root), providers = configAt(temporary);
    const {chromium} = require(process.env.PD_PLAYWRIGHT_MODULE || '@playwright/test');
    browser = await chromium.launch({headless:true,executablePath:process.env.PD_BROWSER_EXECUTABLE || '/usr/bin/google-chrome'});
    for (const [name,viewport] of [['desktop',{width:1440,height:1000}],['celular',{width:390,height:844}]]) {
      const s = await session(browser,base,viewport), p=s.page;
      await s.context.addCookies([{name:'synthetic_essential',value:'must-not-be-sent-with-metrics',url:base}]);
      await visit(p,base+'/?email=private-must-not-appear#topo');
      assert.equal(await p.locator('#privacy-dialog').evaluate(d=>d.open),true);
      assert.equal(await p.locator('#privacy-title').evaluate(e=>e===document.activeElement),true,await p.evaluate(()=>document.activeElement.outerHTML.slice(0,150)));
      assert.equal(await p.locator('main [data-metrics-preference],main [data-metrics-status],#brief-form input[type="checkbox"]').count(),0);
      assert.equal(await p.locator('[name="navigationAnalysis"]').count(),0);
      await p.waitForTimeout(1400); assert.equal(s.metrics.length,0); assert.equal(s.remote.length,0);
      assert.equal(await p.evaluate(()=>sessionStorage.getItem('pd_contact_context_v1')),null);
      const box=await p.locator('#privacy-dialog').boundingBox();assert.ok(box.width<=viewport.width-24&&box.height<=viewport.height-24);
      await p.screenshot({path:path.join(out,name+'-popup.png')});
      await p.keyboard.press('Shift+Tab');assert.equal(await p.locator('[data-privacy-customize]').evaluate(e=>e===document.activeElement),true);
      for(let i=0;i<9;i++){await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>!!document.activeElement.closest('#privacy-dialog')),true);}
      await customize(p);await p.locator('[name="statistics"]').check();await p.waitForTimeout(1400);assert.equal(s.metrics.length,0);
      await p.locator('[data-privacy-back]').click();await customize(p);assert.equal(await p.locator('[name="statistics"]').isChecked(),true);
      await p.screenshot({path:path.join(out,name+'-preferencias.png')});
      await save(p);await p.waitForTimeout(1400);assert.ok(s.metrics.length>0);
      assert.ok(s.metrics.every(x=>!x.headers.cookie&&!x.headers.referer&&x.body.page==='/'));
      assert.ok(!JSON.stringify(s.metrics).includes('private-must-not-appear'));
      await visit(p,base+'/servicos/');assert.equal(await p.locator('#privacy-dialog').evaluate(d=>d.open),false);
      assert.equal(await p.evaluate(()=>pdPrivacy.allowed('statistics')),true);
      await open(p);await customize(p);await p.locator('[name="statistics"]').uncheck();await p.keyboard.press('Escape');
      assert.equal(await p.evaluate(()=>pdPrivacy.allowed('statistics')),true);
      assert.equal(await p.locator('[data-privacy-open]').evaluate(e=>e===document.activeElement),true);
      await open(p);await p.locator('[data-privacy-reject]').click();const before=s.metrics.length;
      await visit(p,base+'/');await p.waitForTimeout(1450);assert.equal(s.metrics.length,before);
      assert.equal(await p.locator('#privacy-dialog').evaluate(d=>d.open),false);
      await open(p);await customize(p);await p.locator('[name="contactContext"]').check();await save(p);
      assert.equal(await p.evaluate(()=>pdPrivacy.allowed('statistics')),false);
      await p.locator('#show-more').click();await p.locator('#project-grid [data-project="linave"]').click();await p.keyboard.press('Escape');
      const snapshot=await p.evaluate(()=>pdPrivacy.snapshot());
      assert.deepEqual(snapshot.events,[{kind:'page',path:'/'},{kind:'project',path:'/projetos/linave-vieira/'}]);
      const yes=await fillAndSend(s,'Mensagem sintética com contexto autorizado.');
      assert.equal(yes.body.contextConsent,true);assert.deepEqual(yes.body.context,snapshot);assert.equal(yes.headers['x-pd-metrics'],undefined);
      await p.locator('#nome').fill('Texto preservado ao revogar');await open(p);await p.locator('[data-privacy-reject]').click();
      assert.equal(await p.locator('#nome').inputValue(),'Texto preservado ao revogar');
      assert.equal(await p.evaluate(()=>sessionStorage.getItem('pd_contact_context_v1')),null);
      const no=await fillAndSend(s,'Mensagem sintética sem contexto ou métricas.');
      assert.equal(no.body.context,undefined);assert.equal(no.body.contextConsent,undefined);assert.equal(no.headers['x-pd-metrics'],undefined);
      await p.screenshot({path:path.join(out,name+'-fechado.png')});
      pass(name+': primeira visita, teclado, edição, persistência, revogação e contato com/sem percurso');
      await s.context.close();
      const dismissed=await session(browser,base,viewport);await visit(dismissed.page,base);await dismissed.page.keyboard.press('Escape');await visit(dismissed.page,base+'/projetos/');
      assert.equal(await dismissed.page.locator('#privacy-dialog').evaluate(d=>d.open),false);
      assert.equal(await dismissed.page.evaluate(()=>pdPrivacy.allowed('statistics')),false);
      await open(dismissed.page);await dismissed.page.locator('[data-privacy-close]').click();
      assert.equal(await dismissed.page.locator('[data-privacy-open]').evaluate(e=>e===document.activeElement),true);
      pass(name+': fechar sem escolher permanece fechado na mesma sessão');await dismissed.context.close();
    }
    const policy=await session(browser,base,{width:390,height:844});await visit(policy.page,base);await policy.page.locator('.privacy-policy').click();await ready(policy.page);
    assert.equal(new URL(policy.page.url()).pathname,'/privacidade.html');assert.equal(await policy.page.locator('#privacy-dialog').evaluate(d=>d.open),false);
    assert.equal(policy.metrics.length,0);pass('política acessível pela primeira tela sem reabrir o popup');await policy.context.close();
    for (const [name,setup] of [
      ['armazenamento bloqueado',()=>{Storage.prototype.getItem=Storage.prototype.setItem=function(){throw Error('blocked')}}],
      ['preferência corrompida',()=>{if(location.protocol==='http:')localStorage.setItem('pd_privacy_v1','{broken')}],
      ['opt-out antigo',()=>{if(location.protocol==='http:')localStorage.setItem('pd_metrics_optout','1')}],
      ['ausência de opt-out antigo',()=>{if(location.protocol==='http:')localStorage.removeItem('pd_metrics_optout')}],
    ]) {
      const s=await session(browser,base,{width:390,height:844},setup);await visit(s.page,base);await s.page.waitForTimeout(1400);
      assert.equal(s.metrics.length,0);assert.equal(s.remote.length,0);assert.equal(await s.page.evaluate(()=>pdPrivacy.allowed('statistics')),false);
      if(name==='armazenamento bloqueado'){await s.page.locator('[data-privacy-accept]').click();assert.equal(await s.page.evaluate(()=>pdPrivacy.allowed('statistics')),false);await fillAndSend(s,'Contato funciona mesmo sem armazenamento.');}
      pass(name+': coleta permanece desativada');await s.context.close();
    }
    const old=preference(config,{statistics:true,contactContext:true});
    const migration=await session(browser,configured,{width:1440,height:1000});
    await migration.context.addInitScript(value=>localStorage.setItem('pd_privacy_v1',JSON.stringify(value)),old);
    await visit(migration.page,configured);assert.equal(await migration.page.locator('#privacy-dialog').evaluate(d=>d.open),true);
    assert.equal(await migration.page.evaluate(()=>pdPrivacy.allowed('statistics')),false);assert.equal(await migration.page.evaluate(()=>pdPrivacy.allowed('navigationAnalysis')),false);
    assert.equal(await migration.page.evaluate(()=>pdPrivacy.allowed('contactContext')),true);assert.equal(migration.remote.length,0);
    pass('nova configuração exige nova autorização somente para as finalidades alteradas');await migration.context.close();
    const s=await session(browser,configured,{width:390,height:844}), p=s.page;
    await visit(p,configured);await p.waitForTimeout(1400);assert.equal(s.remote.length,0);await customize(p);
    assert.equal(await p.locator('[name="navigationAnalysis"]').count(),1);await p.locator('[name="statistics"]').check();await save(p);await p.waitForTimeout(1500);
    assert.equal(s.remote.filter(x=>x.url.includes('/gtag/js')).length,1);assert.ok(s.remote.some(x=>x.url.includes('/g/collect')));assert.ok(!s.remote.some(x=>x.url.includes('clarity.ms')));
    await open(p);await customize(p);await p.locator('[name="contactContext"]').check();await save(p);await p.waitForTimeout(500);
    assert.equal(s.remote.filter(x=>x.url.includes('/gtag/js')).length,1);
    assert.equal(s.remote.filter(x=>x.body?.includes('page_view')).length,1);
    await open(p);await customize(p);await p.locator('[name="statistics"]').uncheck();await p.locator('[name="navigationAnalysis"]').check();await save(p);await p.waitForTimeout(600);
    assert.equal(s.remote.filter(x=>x.url.includes('/tag/')).length,1);
    assert.equal(await p.evaluate(()=>window['ga-disable-G-TEST123456']),true);
    await open(p);await p.locator('[data-privacy-reject]').click();await p.waitForTimeout(100);const stopped=s.remote.length;
    await p.locator('#nome').fill('Não coletar depois da revogação');await p.waitForTimeout(1500);assert.equal(s.remote.length,stopped);
    assert.ok((await p.evaluate(()=>window.__clarityCalls)).some(x=>x[0]==='stop'));
    assert.ok(!(await s.context.cookies()).some(c=>c.name==='_clck'));
    await open(p);await p.locator('[data-privacy-accept]').click();await p.waitForTimeout(600);
    assert.equal(s.remote.filter(x=>x.url.includes('/tag/')).length,1);assert.equal(s.remote.filter(x=>x.url.includes('/gtag/js')).length,1);
    assert.equal(await p.evaluate(()=>pdPrivacy.allowed('navigationAnalysis')),true);
    await open(p);await customize(p);await p.screenshot({path:path.join(out,'celular-fornecedores-configurados.png')});
    await p.keyboard.press('Escape');
    pass('GA4 e Clarity simulados: categorias independentes, bloqueio prévio, sem duplicação e parada após revogação');
    await p.setViewportSize({width:320,height:568});await open(p);await customize(p);
    for(const details of await p.locator('#privacy-dialog details').all())await details.locator('summary').click();
    await p.locator('[data-privacy-save]').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,'celular-320-rolagem.png')});await save(p);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    pass('celular 320×568: rolagem interna e controles acessíveis com todos os detalhes abertos');
    await s.context.close();
    if(process.env.PD_CLARITY_SDK_PATH){
      const sdk=fs.readFileSync(process.env.PD_CLARITY_SDK_PATH,'utf8');
      const source=`(function(exports){const queued=window.clarity?.q||[];\n${sdk}\nwindow.clarity=function(method,...args){return exports.clarity[method](...args)};window.clarity.v=exports.version;exports.clarity.start({projectId:'abc123def4',upload:'https://www.clarity.ms/collect',track:false,delay:250});for(const args of queued)window.clarity(...args);})({});`;
      const real=await session(browser,configured,{width:390,height:844},null,source), rp=real.page;
      await visit(rp,configured);await customize(rp);await rp.locator('[name="navigationAnalysis"]').check();await save(rp);
      await rp.waitForFunction(()=>typeof window.clarity==='function'&&!!window.clarity.v);
      await rp.mouse.move(120,220);await rp.evaluate(()=>scrollTo(0,500));await rp.waitForTimeout(1500);
      assert.ok(real.remote.some(r=>r.url.endsWith('/collect')));
      await open(rp);await rp.locator('[data-privacy-reject]').click();await rp.waitForTimeout(250);const before=real.remote.length;
      await rp.locator('#nome').fill('Não registrar após a revogação');await rp.mouse.move(220,300);await rp.waitForTimeout(2000);
      assert.equal(real.remote.length,before,'O SDK real não deve reiniciar/coletar depois de revogar.');
      assert.equal(await rp.evaluate(()=>!!window.clarity.v),false);
      await open(rp);await customize(rp);await rp.locator('[name="navigationAnalysis"]').check();await save(rp);
      await rp.waitForFunction(()=>!!window.clarity.v);assert.equal(real.remote.filter(x=>x.url.includes('/tag/')).length,1);
      pass('SDK Clarity real: captura autorizada, parada sem reinício automático e reativação sem reinjetar tag');await real.context.close();
    }
    for(const signal of ['doNotTrack','globalPrivacyControl']){
      const s=await session(browser,configured,{width:390,height:844});await s.context.addInitScript(name=>Object.defineProperty(navigator,name,{get:()=>name==='doNotTrack'?'1':true}),signal);
      await visit(s.page,configured);await s.page.locator('[data-privacy-accept]').click();await s.page.waitForTimeout(1450);assert.equal(s.metrics.length,0);assert.equal(s.remote.length,0);
      pass(signal+' bloqueia métricas e terceiros mesmo após aceitar');await s.context.close();
    }
    const timed=await session(browser,base,{width:1440,height:1000});await visit(timed.page,base);await timed.page.locator('[data-privacy-accept]').click();
    await timed.page.locator('#show-more').click();
    await timed.page.evaluate(()=>{for(let i=0;i<30;i++)pdPrivacy.recordProject(i%2?'/projetos/linave-vieira/':'/projetos/nagomi/');});
    assert.equal((await timed.page.evaluate(()=>pdPrivacy.snapshot())).events.length,20);
    await timed.page.evaluate(()=>{const data=JSON.parse(sessionStorage.getItem('pd_contact_context_v1'));data.startedAt=Date.now()-30*60000;sessionStorage.setItem('pd_contact_context_v1',JSON.stringify(data));});
    assert.equal(await timed.page.evaluate(()=>pdPrivacy.snapshot()),null);
    const second=await timed.context.newPage();await visit(second,base);await open(second);await second.locator('[data-privacy-reject]').click();
    await timed.page.waitForFunction(()=>!pdPrivacy.allowed('statistics'));
    assert.equal(await timed.page.evaluate(()=>sessionStorage.getItem('pd_contact_context_v1')),null);
    await timed.page.evaluate(()=>{const data=JSON.parse(localStorage.getItem('pd_privacy_v1'));data.savedAt-=181*86400000;data.expiresAt-=181*86400000;localStorage.setItem('pd_privacy_v1',JSON.stringify(data));});
    await timed.page.reload();await ready(timed.page);assert.equal(await timed.page.locator('#privacy-dialog').evaluate(d=>d.open),true);
    pass('limite de 20 eventos, expiração do percurso, revogação entre abas e validade da preferência');await timed.context.close();
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({passed:true,checks,externalEmail:0,thirdPartyAccountsUsed:0,vendors:process.env.PD_CLARITY_SDK_PATH?'Google simulated; Clarity simulated and real SDK with intercepted transport':'simulated',screenshots:fs.readdirSync(out).filter(n=>n.endsWith('.png'))},null,2)+'\n');
    console.log(JSON.stringify({passed:true,checks:checks.length}));
  } finally {
    await browser?.close();for(const server of servers)await new Promise(resolve=>server.close(resolve));fs.rmSync(temporary,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
