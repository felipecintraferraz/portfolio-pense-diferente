"""Check real HTTP behavior with curl; optional local Apache transport, real host/TLS."""
import argparse, hashlib, json, pathlib, re, subprocess, tempfile, urllib.parse
ROOT=pathlib.Path(__file__).resolve().parents[1]
ORIGIN='https://pensediferente.tec.br'
parser=argparse.ArgumentParser()
parser.add_argument('--apache',action='store_true',help='Connect host :443/:80 to local :8447/:8087; self-signed TLS only in this mode')
parser.add_argument('--output',default='revisao/seo/http-production.json')
args=parser.parse_args()
pages=json.loads((ROOT/'site/generated.json').read_text())['pages']
checks=[];failures=[]
def request(url):
    with tempfile.TemporaryDirectory(prefix='pd-seo-http-') as td:
        body=pathlib.Path(td)/'body';headers=pathlib.Path(td)/'headers'
        cmd=['curl','-sS','--max-time','30','-D',str(headers),'-o',str(body),'-w','%{http_code}',url]
        if args.apache:cmd[1:1]=['-k','--connect-to','pensediferente.tec.br:443:127.0.0.1:8447','--connect-to','pensediferente.tec.br:80:127.0.0.1:8087','--connect-to','www.pensediferente.tec.br:443:127.0.0.1:8447','--connect-to','www.pensediferente.tec.br:80:127.0.0.1:8087']
        r=subprocess.run(cmd,capture_output=True,text=True)
        if r.returncode:raise RuntimeError(r.stderr)
        h={}
        for line in headers.read_text().splitlines():
            if ':' in line:k,v=line.split(':',1);h[k.lower()]=v.strip()
        return int(r.stdout),h,body.read_bytes()
def test(url,status,location=None,match=None):
    actual,headers,body=request(url);errors=[]
    if actual!=status:errors.append(f'status {actual} != {status}')
    if location is not None and headers.get('location')!=location:errors.append(f'location {headers.get("location")} != {location}')
    if match is not None and body!=match:errors.append('HTML difere dos arquivos gerados')
    checks.append({'url':url,'status':actual,'location':headers.get('location'),'bytes':len(body),'passed':not errors,'errors':errors})
    failures.extend([url+': '+e for e in errors])
    return headers,body
for page in pages:
    u=page['url'];f=ROOT/'dist'/(u.lstrip('/')+'index.html' if u.endswith('/') else u.lstrip('/'))
    test(ORIGIN+u,200,match=f.read_bytes())
for u in ['/sitemap.xml','/robots.txt','/styles.css','/site.js','/internal.js','/tracker.js','/projetos.js','/assets/marca.svg']:
    if u.endswith(('.js','.css')):
        html=(ROOT/'dist/index.html').read_text()+(ROOT/'dist/servicos/index.html').read_text()
        version=re.search(re.escape(u)+r'\?v=[a-f0-9]+',html)
        actual=version.group(0) if version else u
        test(ORIGIN+actual,200,match=(ROOT/'dist'/u.lstrip('/')).read_bytes())
    else:
        test(ORIGIN+u,200,match=(ROOT/'dist'/u.lstrip('/')).read_bytes())
for page in pages:
    u=page['url']
    if u.endswith('/'):
        if u!='/':test(ORIGIN+u.rstrip('/'),301,ORIGIN+u)
        test(ORIGIN+u+'index.html',301,ORIGIN+u)
    test(ORIGIN+'/dist'+u,301,ORIGIN+u)
for u in ['/servicos/criacao-de-sites','/projetos/autokar/index.html','/dist/projetos/garimpbot','/dist/guias/index.html']:
    target=u.removeprefix('/dist').removesuffix('/index.html').rstrip('/')+'/'
    test('http://pensediferente.tec.br'+u,301,ORIGIN+target)
test(ORIGIN+'/dist',301,ORIGIN+'/')
test('http://pensediferente.tec.br/',301,ORIGIN+'/')
if args.apache:
    test('http://www.pensediferente.tec.br/projetos/autokar',301,ORIGIN+'/projetos/autokar/')
    test('https://www.pensediferente.tec.br/servicos/',301,ORIGIN+'/servicos/')
for u in ['/nao-existe-seo-check/','/servicos/inexistente/','/dist/projetos/inexistente/','/projetos/rota/','/qualquer.html']:
    h,b=test(ORIGIN+u,404)
    if 'Esse endereço não foi encontrado.' not in b.decode(errors='replace'):failures.append(u+': 404 sem conteúdo próprio')
for u in ['/.git/config','/.private/turnstile.env','/site/content.mjs','/docs/seo/plano-seo.md','/scripts/build-site.mjs']:
    test(ORIGIN+u,403)
report={'environment':'Apache 2.4 local com TLS sintético' if args.apache else 'Produção HTTPS','checks':len(checks),'passed':not failures,'failures':failures,'results':checks,'note':'Sem POST ou e-mail. Hash/comparação de bytes não comprova indexação.'}
out=ROOT/args.output;out.parent.mkdir(exist_ok=True,parents=True);out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:report[k] for k in ['environment','checks','passed','failures']},ensure_ascii=False))
raise SystemExit(1 if failures else 0)
