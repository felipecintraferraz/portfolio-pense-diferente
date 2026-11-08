"""Offline crawl of actual generated HTML. Standard library only, no JS required."""
from __future__ import annotations
import hashlib, json, pathlib, re, subprocess, sys, urllib.parse, xml.etree.ElementTree as ET
from html.parser import HTMLParser
ROOT = pathlib.Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
ORIGIN = 'https://pensediferente.tec.br'

class Document(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.links=[]; self.images=[]; self.meta={}; self.ids=set(); self.headings=[]
        self.canonical=[]; self.title=''; self.text=[]; self.scripts=[]; self.resources=[]; self.stack=[]
        self.feed(html)
    def handle_starttag(self, tag, attrs):
        a=dict(attrs); self.stack.append(tag)
        if a.get('id'): self.ids.add(a['id'])
        if tag=='a' and a.get('href'): self.links.append(a['href'])
        if tag=='img': self.images.append(a)
        if tag=='meta': self.meta[a.get('name',a.get('property',''))]=a.get('content','')
        if tag=='link':
            if a.get('rel')=='canonical': self.canonical.append(a.get('href'))
            elif a.get('rel') in ['stylesheet','icon']: self.resources.append(a['href'])
        if tag=='script':
            if a.get('src'): self.resources.append(a['src'])
            elif a.get('type')=='application/ld+json': self.scripts.append('')
        if tag=='html': self.lang=a.get('lang')
        if re.fullmatch(r'h[1-6]',tag): self.headings.append(tag)
        if tag in ['img','meta','link','input','br','hr','use','source','wbr']: self.stack.pop()
    def handle_endtag(self,tag):
        if tag in self.stack:
            i=len(self.stack)-1-self.stack[::-1].index(tag); self.stack=self.stack[:i]
    def handle_data(self,data):
        if self.stack and self.stack[-1]=='title': self.title+=data
        if self.stack and self.stack[-1]=='script' and self.scripts: self.scripts[-1]+=data
        if 'main' in self.stack and 'script' not in self.stack: self.text.append(data)

def filename(url):
    p=urllib.parse.urlsplit(url).path
    return DIST / (p.lstrip('/')+'index.html' if p.endswith('/') else p.lstrip('/'))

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
    csp=(ROOT/'.htaccess').read_text()
    for u,d in docs.items():
        html=filename(u).read_text(); record=pages[u]
        expect(d.lang=='pt-BR',u+': idioma')
        expect(d.title==record['title'],u+': título do manifesto')
        expect(d.title not in title_seen,u+': título duplicado');title_seen.add(d.title)
        expect(d.meta.get('description')==record['description'],u+': descrição')
        expect(d.meta.get('description') not in description_seen,u+': descrição duplicada');description_seen.add(d.meta.get('description'))
        expect(d.canonical==[ORIGIN+u],u+': canonical próprio absoluto')
        expect(d.meta.get('robots')=='index,follow',u+': indexação')
        expect(d.headings.count('h1')==1,u+': H1 único')
        expect(bool(d.meta.get('og:title')) and d.meta.get('og:url')==ORIGIN+u,u+': Open Graph')
        expect('{{' not in html,u+': placeholder não substituído')
        expect(len(' '.join(d.text).strip())>250,u+': conteúdo inicial ausente')
        expect(bool(d.scripts),u+': dados estruturados ausentes')
        for block in d.scripts:
            try:
                data=json.loads(block);entities=data['@graph'];ids={e['@id'] for e in entities}
                expect(len(ids)==len(entities),u+': @id duplicado')
                expect(any(e.get('url')==ORIGIN+u for e in entities),u+': schema da página')
                digest=__import__('base64').b64encode(hashlib.sha256(block.encode()).digest()).decode()
                expect("'sha256-"+digest+"'" in csp,u+': hash JSON-LD não permitido pela CSP')
                expect(not any(e.get('@type') in ['FAQPage','Review','AggregateRating'] for e in entities),u+': tipo não autorizado')
            except (ValueError,KeyError) as e: failures.append(u+': JSON-LD inválido '+str(e))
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
        expect(any(urllib.parse.urlsplit(urllib.parse.urljoin(ORIGIN+u,h)).fragment=='contato' for h in d.links),u+': caminho para contato')
        if record['type']=='case':
            expect('Estágio e limites do case' in html,u+': estágio ausente')
            first=re.search(r'<figure class="case-page-cover">([\s\S]*?)</figure>',html)
            if first: expect('loading="lazy"' not in first.group(1),u+': capa imediata com lazy loading')
    tree=ET.parse(DIST/'sitemap.xml'); ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
    sitemap=[e.text for e in tree.findall('.//s:loc',ns)]
    expect(set(sitemap)=={ORIGIN+u for u in pages},'Sitemap difere das páginas canônicas')
    expect(len(sitemap)==len(set(sitemap)),'Sitemap contém duplicatas')
    expect(all('#' not in u and '?' not in u for u in sitemap),'Sitemap com fragmentos/filtros')
    reached={'/'}; queue=['/']
    while queue:
        for u in graph[queue.pop()]-reached: reached.add(u);queue.append(u)
    expect(reached==set(pages),'Páginas órfãs: '+str(set(pages)-reached))
    case_urls={u for u,p in pages.items() if p['type']=='case'}
    expect(case_urls<=graph['/projetos/'],'Índice não descobre todos os cases no HTML')
    expect('Rota do Faturamento' not in ''.join(filename(u).read_text() for u in pages),'Projeto oculto exposto')
    expect('noindex,follow' in (DIST/'404.html').read_text(),'404 indexável')
    expect('Disallow: /dist/' not in (DIST/'robots.txt').read_text(),'Legado bloqueado impede leitura de redirects')
    result={'checks':total,'passed':not failures,'pages':len(pages),'cases':len(case_urls),'reachable':len(reached),'failures':failures}
    out=ROOT/'revisao/seo/static.json';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result,ensure_ascii=False));return 1 if failures else 0

if __name__=='__main__': sys.exit(check())
