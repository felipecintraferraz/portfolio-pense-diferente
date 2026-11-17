"""Crawl HTML and security headers served by Next. Standard library only, no browser required."""
from __future__ import annotations
import argparse, base64, hashlib, json, os, pathlib, re, sys, tempfile, urllib.error, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from html.parser import HTMLParser
ROOT = pathlib.Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
NEXT = ROOT / '.next'
CAPTURED = {}
RESPONSE_HEADERS = {}
RESPONSE_STATUSES = {}
BASE_URL = ''
ORIGIN = 'https://pensediferente.tec.br'

class Document(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.links=[]; self.images=[]; self.meta={}; self.ids=set(); self.headings=[]; self.elements={}
        self.canonical=[]; self.lang=''; self.title=''; self.text=[]; self.inline_scripts=[]; self.resources=[]; self.stack=[]
        self.forms=[]; self.script_urls=[]; self.frames=[]; self.styles=[]
        self.stream_boundaries=[]; self.hidden_stream_segments=[]
        self.active_script=None
        self.feed(html)
    @property
    def scripts(self):
        return [script['body'] for script in self.inline_scripts if script['type']=='application/ld+json']
    def handle_starttag(self, tag, attrs):
        a=dict(attrs); self.stack.append(tag)
        if a.get('id'):
            self.ids.add(a['id']); self.elements[a['id']]={'tag':tag,**a}
        if tag=='template' and a.get('id','').startswith('B:'): self.stream_boundaries.append(a['id'])
        if 'hidden' in a and a.get('id','').startswith('S:'): self.hidden_stream_segments.append(a['id'])
        if tag=='a' and a.get('href'): self.links.append(a['href'])
        if tag=='img': self.images.append(a)
        if tag=='form': self.forms.append(a)
        if tag in ['iframe','object','embed']: self.frames.append(a)
        if a.get('style'): self.styles.append(a['style'])
        if tag=='meta': self.meta[a.get('name',a.get('property',''))]=a.get('content','')
        if tag=='link':
            if a.get('rel')=='canonical': self.canonical.append(a.get('href'))
            elif a.get('rel') in ['stylesheet','icon']: self.resources.append(a['href'])
        if tag=='script':
            if a.get('src'): self.resources.append(a['src']); self.script_urls.append(a['src'])
            self.active_script={'type':a.get('type',''), 'nonce':a.get('nonce',''), 'body':''}
            if not a.get('src'): self.inline_scripts.append(self.active_script)
        if tag=='html': self.lang=a.get('lang')
        if re.fullmatch(r'h[1-6]',tag): self.headings.append(tag)
        if tag in ['img','meta','link','input','br','hr','use','source','wbr']: self.stack.pop()
    def handle_endtag(self,tag):
        if tag=='script': self.active_script=None
        if tag in self.stack:
            i=len(self.stack)-1-self.stack[::-1].index(tag); self.stack=self.stack[:i]
    def handle_data(self,data):
        if self.stack and self.stack[-1]=='title': self.title+=data
        if self.active_script is not None: self.active_script['body']+=data
        if self.stack and self.stack[-1]=='style': self.styles.append(data)
        if 'main' in self.stack and 'script' not in self.stack: self.text.append(data)

def filename(url):
    p=urllib.parse.urlsplit(url).path
    if p in CAPTURED: return CAPTURED[p]
    if p.startswith('/_next/static/'): return NEXT / 'static' / p.removeprefix('/_next/static/')
    return PUBLIC / (p.lstrip('/')+'index.html' if p.endswith('/') else p.lstrip('/'))

def capture(url, directory):
    request=urllib.request.Request(BASE_URL+url, headers={'User-Agent':'PenseDiferente-local-validation/1.0'})
    try:
        response=urllib.request.urlopen(request, timeout=30)
    except urllib.error.HTTPError as error:
        response=error
    with response:
        body=response.read(4 * 1024 * 1024 + 1)
        if len(body)>4 * 1024 * 1024: raise ValueError('Resposta HTML acima de 4 MiB: '+url)
        destination=directory/(str(len(CAPTURED))+'.html')
        destination.write_bytes(body)
        CAPTURED[url]=destination
        RESPONSE_HEADERS[str(destination)]=response.headers
        RESPONSE_STATUSES[url]=response.status

def response_header(page, name):
    headers=RESPONSE_HEADERS.get(str(page))
    return headers.get(name,'') if headers else ''

def robots(document):
    return {token.strip().lower() for token in document.meta.get('robots','').split(',') if token.strip()}

def page_policies(page):
    """Validate the actual Next/Vercel response, including its per-request nonce."""
    headers=RESPONSE_HEADERS.get(str(page))
    return headers.get_all('Content-Security-Policy',[]) if headers else []

def directive_sources(policy, name):
    for directive in policy.split(';'):
        tokens=directive.split()
        if tokens and tokens[0]==name: return set(tokens[1:])
    return set()

def script_sources(policy):
    return directive_sources(policy,'script-src')

def css_resources(css):
    return re.findall(r'url\(\s*[\'"]?([^\s\)\'"]+)',css,re.I)+re.findall(r'@import\s+[\'"]([^\'"]+)',css,re.I)

def check(directory):
    manifest=json.loads((ROOT/'site/generated.json').read_text())
    pages={x['url']:x for x in manifest['pages']}
    for url in pages: capture(url,directory)
    capture('/404.html',directory)
    docs={u:Document(filename(u).read_text()) for u in pages}
    failures=[]; total=0
    def expect(condition,message):
        nonlocal total
        total+=1
        if not condition: failures.append(message)
    archive_file=PUBLIC/'versoes/manifest.json'
    archive_manifest=json.loads(archive_file.read_text()) if archive_file.is_file() else {'schemaVersion':1,'snapshots':[]}
    expect(archive_manifest.get('schemaVersion')==1 and isinstance(archive_manifest.get('snapshots'),list),'Manifesto de versões inválido')
    snapshots={}; snapshot_ids=set()
    for snapshot in archive_manifest.get('snapshots',[]):
        url=snapshot.get('path',''); snapshot_id=snapshot.get('id','')
        valid=isinstance(url,str) and bool(re.fullmatch(r'/versoes/(?:[a-z0-9][a-z0-9-]*/)+',url))
        valid=valid and snapshot.get('stage') in ['antes','depois'] and url.endswith('/'+snapshot['stage']+'/')
        valid=valid and isinstance(snapshot_id,str) and bool(re.fullmatch(r'[a-z0-9][a-z0-9-]*',snapshot_id))
        expect(valid,'Versão com caminho ou id inválido: '+str(snapshot_id))
        if not valid: continue
        expect(url not in snapshots and snapshot_id not in snapshot_ids,'Versão duplicada: '+url)
        expect(filename(url).is_file(),'Versão preservada ausente: '+url)
        expect(url not in pages,'Versão registrada como página indexável: '+url)
        snapshots[url]=snapshot; snapshot_ids.add(snapshot_id)
        capture(url,directory)
    title_seen=set(); description_seen=set(); graph={u:set() for u in pages}
    def check_csp(url,document,contact_enabled=False):
        policies=page_policies(filename(url))
        expect(len(policies)==1,url+': política CSP específica ausente ou duplicada')
        if len(policies)!=1: return
        sources=script_sources(policies[0])
        expect("'unsafe-inline'" not in sources,url+': CSP libera scripts inline sem nonce ou hash')
        expect(len(policies[0].encode())<8192,url+': cabeçalho CSP excede 8 KiB')
        if contact_enabled:
            expect('https://challenges.cloudflare.com' in sources,url+': CSP impede carregar Turnstile')
            expect('https://challenges.cloudflare.com' in directive_sources(policies[0],'frame-src'),url+': CSP impede o frame Turnstile')
            expect(directive_sources(policies[0],'form-action')=={"'self'"},url+': formulário precisa enviar somente à própria origem')
        for index,script in enumerate(document.inline_scripts):
            digest=base64.b64encode(hashlib.sha256(script['body'].encode()).digest()).decode()
            permitted_hash="'sha256-"+digest+"'" in sources
            permitted_nonce=bool(script['nonce']) and "'nonce-"+script['nonce']+"'" in sources
            expect(permitted_hash or permitted_nonce,url+': script inline '+str(index+1)+' não permitido pela CSP da resposta')
    def has_contact_path(url, document):
        return any((target:=urllib.parse.urlsplit(urllib.parse.urljoin(ORIGIN+url,href))).scheme in ['http','https']
                   and target.netloc==urllib.parse.urlsplit(ORIGIN).netloc
                   and target.path=='/' and target.fragment=='contato' for href in document.links)
    home=docs.get('/')
    expect(home is not None,'Página inicial ausente')
    if home is not None:
        expect('contato' in home.ids,'Home sem seção de contato')
        expect(len(home.forms)==1,'Home deve preservar um formulário de contato')
        form=next((form for form in home.forms if form.get('id')=='brief-form'),{})
        expect(form.get('method','').lower()=='post','Formulário de contato sem método POST')
        expect(urllib.parse.urljoin(ORIGIN+'/',form.get('action',''))==ORIGIN+'/api/contato','Formulário aponta para endpoint incorreto')
        expect(form.get('data-clarity-mask')=='true','Formulário sem máscara de privacidade')
        for name in ['nome','email','telefone','interesse','mensagem','website']:
            field=home.elements.get(name,{})
            expect(field.get('name')==name,'Campo de contato ausente: '+name)
        for name in ['nome','email','interesse','mensagem']:
            expect('required' in home.elements.get(name,{}),'Campo obrigatório sem validação: '+name)
        expect(home.elements.get('email',{}).get('type')=='email','Campo de e-mail sem tipo apropriado')
        expect(home.elements.get('telefone',{}).get('type')=='tel','Campo de telefone sem tipo apropriado')
        expect('required' not in home.elements.get('telefone',{}),'Telefone opcional tornou-se obrigatório')
        expect(home.elements.get('mensagem',{}).get('maxlength')=='3000','Limite da mensagem difere do backend')
        expect(home.elements.get('website',{}).get('tabindex')=='-1','Honeypot acessível por teclado')
        expect('disabled' in home.elements.get('brief-submit',{}),'Envio deve começar desativado até a preparação segura')
        for element in ['brief-status','contact-security','turnstile-widget','security-status','security-retry']:
            expect(element in home.ids,'Controle de contato ausente: '+element)
        expect(any(urllib.parse.urlsplit(href).scheme=='mailto' for href in home.links),'Home sem alternativa de contato por e-mail')
        home_html=filename('/').read_text()
        expect('contact.js?v=' in home_html,'Controlador de contato não incluído na home')
        expect('interface-content.js?v=' in home_html and home_html.find('interface-content.js?v=')<home_html.find('contact.js?v='),'Conteúdo do contato deve carregar antes do controlador')
    for u,d in docs.items():
        html=filename(u).read_text(); record=pages[u]
        expect(RESPONSE_STATUSES.get(u)==200,u+': resposta HTTP diferente de 200')
        expect(d.lang=='pt-BR',u+': idioma')
        expect(d.title==record['title'],u+': título do manifesto')
        expect(d.title not in title_seen,u+': título duplicado');title_seen.add(d.title)
        expect(d.meta.get('description')==record['description'],u+': descrição')
        expect(d.meta.get('description') not in description_seen,u+': descrição duplicada');description_seen.add(d.meta.get('description'))
        expect(d.canonical==[ORIGIN+u],u+': canonical próprio absoluto')
        expect(robots(d)=={'index','follow'},u+': indexação')
        expect(d.headings.count('h1')==1,u+': H1 único')
        expect(bool(d.meta.get('og:title')) and d.meta.get('og:url')==ORIGIN+u,u+': Open Graph')
        expect('{{' not in html,u+': placeholder não substituído')
        expect(len(' '.join(d.text).strip())>250,u+': conteúdo inicial ausente')
        expect(bool(d.scripts),u+': dados estruturados ausentes')
        check_csp(u,d,contact_enabled=True)
        expect(has_contact_path(u,d),u+': caminho para o formulário de contato ausente')
        for block in d.scripts:
            try:
                data=json.loads(block);entities=data['@graph'];ids={e['@id'] for e in entities}
                expect(len(ids)==len(entities),u+': @id duplicado')
                expect(any(e.get('url')==ORIGIN+u for e in entities),u+': schema da página')
                expect(not any(e.get('@type') in ['FAQPage','Review','AggregateRating'] for e in entities),u+': tipo não autorizado')
            except (ValueError,KeyError,TypeError) as e: failures.append(u+': JSON-LD inválido '+str(e))
        for image in d.images:
            # Empty dialog image is populated only on interaction, not main content.
            if not image.get('src'): continue
            expect('alt' in image,u+': imagem sem alt')
            expect(str(image.get('width','')).isdigit() and str(image.get('height','')).isdigit(),u+': imagem sem dimensões '+image['src'])
        for href in d.links+d.resources+[i['src'] for i in d.images if i.get('src')]:
            target=urllib.parse.urlsplit(urllib.parse.urljoin(ORIGIN+u,href))
            if target.scheme not in ['http','https'] or target.netloc!=urllib.parse.urlsplit(ORIGIN).netloc: continue
            target_path=urllib.parse.unquote(target.path)
            expect(filename(target_path).is_file(),u+': link/asset inexistente '+href)
            if target_path in pages:
                graph[u].add(target_path)
                if target.fragment: expect(urllib.parse.unquote(target.fragment) in docs[target_path].ids,u+': âncora inexistente '+href)
        if record['type']=='case':
            expect('estagio-do-projeto' in d.ids,u+': estágio ausente')
            first=re.search(r'<figure class="case-page-cover">([\s\S]*?)</figure>',html)
            if first: expect('loading="lazy"' not in first.group(1),u+': capa imediata com lazy loading')
    tree=ET.parse(PUBLIC/'sitemap.xml'); ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
    sitemap=[e.text for e in tree.findall('.//s:loc',ns)]
    expect(set(sitemap)=={ORIGIN+u for u in pages},'Sitemap difere das páginas canônicas')
    expect(len(sitemap)==len(set(sitemap)),'Sitemap contém duplicatas')
    expect(all('#' not in u and '?' not in u for u in sitemap),'Sitemap com fragmentos/filtros')
    expect(not any(ORIGIN+url in sitemap for url in snapshots),'Versão arquivada incluída no sitemap')
    for url in snapshots:
        if not filename(url).is_file(): continue
        served=filename(url).read_bytes()
        expect(hashlib.sha256(served).hexdigest()==snapshots[url].get('presentationSha256'),url+': HTML servido diverge da versão preservada')
        document=Document(served.decode('utf-8'))
        expect(robots(document)=={'noindex','nofollow'},url+': versão precisa de noindex,nofollow')
        expect(not document.canonical,url+': versão não deve declarar canonical')
        expect(not document.forms,url+': versão arquivada contém formulário ativo')
        expect(not document.frames,url+': versão arquivada contém conteúdo incorporado')
        expect(not document.inline_scripts and not document.script_urls,url+': versão arquivada contém scripts')
        expect(not document.stream_boundaries and not document.hidden_stream_segments,url+': conteúdo de streaming permanece oculto ou pendente')
        check_csp(url,document)
        policies=page_policies(filename(url))
        if len(policies)==1:
            expect(script_sources(policies[0])=={"'none'"},url+': CSP da versão permite executar scripts')
            expect("connect-src 'none'" in policies[0] and "frame-src 'none'" in policies[0] and "form-action 'none'" in policies[0],url+': CSP da versão permite conexão, frame ou envio')
        expect(RESPONSE_STATUSES.get(url)==200,url+': versão não servida com HTTP 200')
        header=response_header(filename(url),'X-Robots-Tag')
        expect({part.strip() for part in header.split(',')}=={'noindex','nofollow'},url+': cabeçalho noindex,nofollow ausente')
        # Historical markup keeps its original images and headings. Check only
        # preservation of local resources, not current editorial conventions.
        for href in document.links+document.resources+[image['src'] for image in document.images if image.get('src')]:
            target=urllib.parse.urlsplit(urllib.parse.urljoin(ORIGIN+url,href))
            if target.scheme not in ['http','https'] or target.netloc!=urllib.parse.urlsplit(ORIGIN).netloc: continue
            target_path=urllib.parse.unquote(target.path)
            expect(filename(target_path).is_file(),url+': link/asset arquivado inexistente '+href)
            if href in document.links:
                expect(target_path in pages or target_path in snapshots or target_path==url,url+': link para página fora do manifesto '+href)
        archive_resources=document.resources+[image['src'] for image in document.images if image.get('src')]
        archive_resources+=css_resources('\n'.join(document.styles))
        for resource in archive_resources:
            target=urllib.parse.urlsplit(urllib.parse.urljoin(ORIGIN+url,resource))
            if target.scheme=='data' or resource.startswith('#'): continue
            expect(target.scheme in ['http','https'] and target.netloc==urllib.parse.urlsplit(ORIGIN).netloc,url+': recurso de versão depende de origem externa '+resource)
    archived_css=list((PUBLIC/'versoes').rglob('*.css')) if (PUBLIC/'versoes').is_dir() else []
    for stylesheet in archived_css:
        css_url='/'+stylesheet.relative_to(PUBLIC).as_posix()
        for resource in css_resources(stylesheet.read_text()):
            if resource.startswith('data:') or resource.startswith('#'): continue
            target=urllib.parse.urlsplit(urllib.parse.urljoin(ORIGIN+css_url,resource))
            expect(target.scheme in ['http','https'] and target.netloc==urllib.parse.urlsplit(ORIGIN).netloc,css_url+': CSS arquivado depende de origem externa '+resource)
            if target.scheme in ['http','https'] and target.netloc==urllib.parse.urlsplit(ORIGIN).netloc:
                expect(filename(urllib.parse.unquote(target.path)).is_file(),css_url+': recurso CSS arquivado inexistente '+resource)
    for entry in tree.findall('s:url',ns):
        url=entry.findtext('s:loc',namespaces=ns)
        canonical=urllib.parse.urlsplit(url).path
        expect(canonical in pages and entry.findtext('s:lastmod',namespaces=ns)==pages[canonical]['lastmod'],'Sitemap com data editorial divergente: '+canonical)
    reached={'/'}; queue=['/']
    while queue:
        for u in graph[queue.pop()]-reached: reached.add(u);queue.append(u)
    expect(reached==set(pages),'Páginas órfãs: '+str(set(pages)-reached))
    case_urls={u for u,p in pages.items() if p['type']=='case'}
    expect(case_urls<=graph['/projetos/'],'Índice não descobre todos os cases no HTML')
    expect(case_urls<=graph['/'],'Home não descobre todos os cases no HTML inicial')
    expect('Rota do Faturamento' not in ''.join(filename(u).read_text() for u in pages),'Projeto oculto exposto')
    not_found=Document(filename('/404.html').read_text())
    expect(RESPONSE_STATUSES.get('/404.html')==404,'404 precisa preservar status HTTP 404')
    expect(robots(not_found)=={'noindex','follow'},'404 indexável')
    check_csp('/404.html',not_found,contact_enabled=True)
    expect(has_contact_path('/404.html',not_found),'404 sem caminho para contato')
    expect(not not_found.canonical,'404 com canonical indexável')
    expect('Disallow: /dist/' not in (PUBLIC/'robots.txt').read_text(),'Legado bloqueado impede leitura de redirects')
    expect(not list((ROOT/'public').rglob('*.php')),'PHP exposto como arquivo estático em public/')
    for endpoint in ['contato','metricas']:
        expect((ROOT/'app/api'/endpoint/'route.js').is_file(),'Route Handler ausente: /api/'+endpoint)
    expect((ROOT/'app/metricas/route.js').is_file(),'Painel privado sem Route Handler')
    contact_script=PUBLIC/'contact.js'
    expect(contact_script.is_file(),'Controlador de contato não preparado')
    if contact_script.is_file(): expect('/api/contato.php' not in contact_script.read_text(),'Controlador ainda depende de PHP')
    interface_content=PUBLIC/'interface-content.js'
    expect(interface_content.is_file() and 'window.pdContactContent = ' in interface_content.read_text(),'Conteúdo público do formulário não preparado')
    next_assets=[file for file in (NEXT/'static').rglob('*') if file.is_file()]
    expect(bool(next_assets),'Assets do Next ausentes no build')
    expect(not list(PUBLIC.rglob('.htaccess')),'Configuração Apache publicada como asset')
    result={'checks':total,'passed':not failures,'pages':len(pages),'cases':len(case_urls),'reachable':len(reached),'snapshots':len(snapshots),'baseUrl':BASE_URL,'failures':failures}
    out=ROOT/'revisao/seo/vercel.json';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result,ensure_ascii=False));return 1 if failures else 0

if __name__=='__main__':
    parser=argparse.ArgumentParser(description='Confere HTML, SEO, links e CSP das respostas Next em execução; não envia formulários.')
    parser.add_argument('--base-url',default=os.environ.get('PD_BASE_URL','http://127.0.0.1:8081'))
    args=parser.parse_args()
    BASE_URL=args.base_url.rstrip('/')
    if urllib.parse.urlsplit(BASE_URL).scheme not in ['http','https']: parser.error('Use uma URL HTTP(S).')
    try:
        with tempfile.TemporaryDirectory(prefix='pd-seo-') as directory:
            sys.exit(check(pathlib.Path(directory)))
    except (OSError,ValueError,urllib.error.URLError) as error:
        print('Não foi possível validar o site. Execute npm run build e npm run preview. '+str(error),file=sys.stderr)
        sys.exit(1)
