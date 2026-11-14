"""Offline crawl of actual generated HTML. Standard library only, no JS required."""
from __future__ import annotations
import base64, hashlib, json, pathlib, re, sys, urllib.parse, xml.etree.ElementTree as ET
from html.parser import HTMLParser
ROOT = pathlib.Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
ORIGIN = 'https://pensediferente.tec.br'

class Document(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.links=[]; self.images=[]; self.meta={}; self.ids=set(); self.headings=[]
        self.canonical=[]; self.title=''; self.text=[]; self.inline_scripts=[]; self.resources=[]; self.stack=[]
        self.forms=[]
        self.active_script=None
        self.feed(html)
    @property
    def scripts(self):
        return [script['body'] for script in self.inline_scripts if script['type']=='application/ld+json']
    def handle_starttag(self, tag, attrs):
        a=dict(attrs); self.stack.append(tag)
        if a.get('id'): self.ids.add(a['id'])
        if tag=='a' and a.get('href'): self.links.append(a['href'])
        if tag=='img': self.images.append(a)
        if tag=='form': self.forms.append(a)
        if tag=='meta': self.meta[a.get('name',a.get('property',''))]=a.get('content','')
        if tag=='link':
            if a.get('rel')=='canonical': self.canonical.append(a.get('href'))
            elif a.get('rel') in ['stylesheet','icon']: self.resources.append(a['href'])
        if tag=='script':
            if a.get('src'): self.resources.append(a['src'])
            self.active_script={'type':a.get('type',''), 'body':''}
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
        if 'main' in self.stack and 'script' not in self.stack: self.text.append(data)

def filename(url):
    p=urllib.parse.urlsplit(url).path
    return DIST / (p.lstrip('/')+'index.html' if p.endswith('/') else p.lstrip('/'))

def robots(document):
    return {token.strip().lower() for token in document.meta.get('robots','').split(',') if token.strip()}

def page_policies(page):
    """Read only the matching Files block; sibling pages cannot grant hashes."""
    configuration=page.parent/'.htaccess'
    if not configuration.is_file(): return []
    policies=[]
    for match in re.finditer(r'<Files\s+(?:"([^"]+)"|\'([^\']+)\'|([^\s>]+))\s*>([\s\S]*?)</Files\s*>',configuration.read_text(),re.I):
        if next(name for name in match.groups()[:3] if name is not None)!=page.name: continue
        policies.extend(re.findall(r'Header\s+always\s+set\s+Content-Security-Policy\s+"([^"]+)"',match.group(4),re.I))
    return policies

def script_sources(policy):
    for directive in policy.split(';'):
        tokens=directive.split()
        if tokens and tokens[0]=='script-src': return set(tokens[1:])
    return set()

def routes_asset(configuration, asset, target):
    for line in configuration.splitlines():
        match=re.match(r'^RewriteRule\s+(\S+)\s+(\S+)\s+\[([^\]]+)\]',line)
        if not match or match.group(2)!=target or 'END' not in match.group(3).split(','): continue
        if re.fullmatch(match.group(1),asset): return True
    return False

def check():
    manifest=json.loads((ROOT/'site/generated.json').read_text())
    pages={x['url']:x for x in manifest['pages']}
    docs={u:Document(filename(u).read_text()) for u in pages}
    failures=[]; total=0
    def expect(condition,message):
        nonlocal total
        total+=1
        if not condition: failures.append(message)
    title_seen=set(); description_seen=set(); graph={u:set() for u in pages}
    def check_csp(url,document):
        policies=page_policies(filename(url))
        expect(len(policies)==1,url+': política CSP específica ausente ou duplicada')
        if len(policies)!=1: return
        sources=script_sources(policies[0])
        expect("'unsafe-inline'" not in sources,url+': CSP libera scripts inline sem hash')
        expect(len(policies[0].encode())<8192,url+': cabeçalho CSP excede 8 KiB')
        for index,script in enumerate(document.inline_scripts):
            digest=base64.b64encode(hashlib.sha256(script['body'].encode()).digest()).decode()
            expect("'sha256-"+digest+"'" in sources,url+': script inline '+str(index+1)+' não permitido pela CSP da página')
    def check_no_contact(url, document, html):
        expect(not document.forms,url+': formulário publicado')
        expect('contato' not in document.ids,url+': seção de contato publicada')
        expect(not any(urllib.parse.urlsplit(href).scheme in ['mailto','tel'] for href in document.links),url+': link de e-mail ou telefone publicado')
        expect(not any(urllib.parse.urlsplit(href).fragment=='contato' for href in document.links),url+': chamada de contato publicada')
        expect('contato@pensediferente.tec.br' not in html.lower(),url+': e-mail institucional publicado no HTML ou JSON-LD')
        for block in document.scripts:
            expect(not re.search(r'"(?:email|telephone|contactPoint)"\s*:',block),url+': dados de contato no JSON-LD')
    for u,d in docs.items():
        html=filename(u).read_text(); record=pages[u]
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
        check_csp(u,d)
        check_no_contact(u,d,html)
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
            expect('Estágio e limites do case' in html,u+': estágio ausente')
            first=re.search(r'<figure class="case-page-cover">([\s\S]*?)</figure>',html)
            if first: expect('loading="lazy"' not in first.group(1),u+': capa imediata com lazy loading')
    tree=ET.parse(DIST/'sitemap.xml'); ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
    sitemap=[e.text for e in tree.findall('.//s:loc',ns)]
    expect(set(sitemap)=={ORIGIN+u for u in pages},'Sitemap difere das páginas canônicas')
    expect(len(sitemap)==len(set(sitemap)),'Sitemap contém duplicatas')
    expect(all('#' not in u and '?' not in u for u in sitemap),'Sitemap com fragmentos/filtros')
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
    not_found=Document((DIST/'404.html').read_text())
    expect(robots(not_found)=={'noindex','follow'},'404 indexável')
    check_csp('/404.html',not_found)
    check_no_contact('/404.html',not_found,(DIST/'404.html').read_text())
    expect(not not_found.canonical,'404 com canonical indexável')
    expect('Disallow: /dist/' not in (DIST/'robots.txt').read_text(),'Legado bloqueado impede leitura de redirects')
    expect(not list((ROOT/'public').rglob('*.php')),'PHP exposto como arquivo estático em public/')
    for endpoint in ['contato.php','contact-app.php','turnstile.php']:
        expect(not (DIST/'api'/endpoint).exists(),'Endpoint de contato publicado: '+endpoint)
    root_router=(ROOT/'.htaccess').read_text();dist_router=(DIST/'.htaccess').read_text()
    next_assets=[file for file in (DIST/'_next').rglob('*') if file.is_file()]
    expect(bool(next_assets),'Assets do Next ausentes no export')
    for asset in next_assets:
        route=asset.relative_to(DIST).as_posix()
        expect(routes_asset(root_router,route,'dist/$1'),route+': asset Next não roteável pela implantação na raiz')
        expect(routes_asset(dist_router,route,'-'),route+': asset Next não roteável pela implantação em dist')
    result={'checks':total,'passed':not failures,'pages':len(pages),'cases':len(case_urls),'reachable':len(reached),'failures':failures}
    out=ROOT/'revisao/seo/static.json';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result,ensure_ascii=False));return 1 if failures else 0

if __name__=='__main__': sys.exit(check())
