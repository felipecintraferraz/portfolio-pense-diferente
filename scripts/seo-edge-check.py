"""Describe observed upstream redirects/cache without hiding strict HTTP failures."""
import hashlib,json,pathlib,subprocess,tempfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
ORIGIN='https://pensediferente.tec.br'
cases={
 'http://pensediferente.tec.br/servicos/criacao-de-sites':ORIGIN+'/servicos/criacao-de-sites/',
 'http://pensediferente.tec.br/projetos/autokar/index.html':ORIGIN+'/projetos/autokar/',
 'http://pensediferente.tec.br/dist/projetos/garimpbot':ORIGIN+'/projetos/garimpbot/',
 'http://pensediferente.tec.br/dist/guias/index.html':ORIGIN+'/guias/',
 ORIGIN+'/dist':ORIGIN+'/',
}
results=[]
for url,expected in cases.items():
 r=subprocess.run(['curl','-sS','-L','--max-redirs','5','--max-time','30','-o','/dev/null','-w','%{http_code}|%{url_effective}|%{num_redirects}',url],capture_output=True,text=True,check=True)
 status,final,hops=r.stdout.split('|');assert status=='200' and final==expected
 results.append({'url':url,'final':final,'status':int(status),'redirects':int(hops),'noLoop':True,'oneHop':int(hops)==1})
expected=(ROOT/'dist/robots.txt').read_bytes();token=hashlib.sha256(expected).hexdigest()[:12]
with tempfile.TemporaryDirectory(prefix='pd-seo-edge-') as d:
 body=pathlib.Path(d)/'body';headers=pathlib.Path(d)/'headers'
 r=subprocess.run(['curl','-sS','--max-time','30','-D',str(headers),'-o',str(body),'-w','%{http_code}',ORIGIN+'/robots.txt?v='+token],capture_output=True,text=True,check=True)
 current=r.stdout=='200' and body.read_bytes()==expected
 h={}
 for line in headers.read_text().splitlines():
  if ':' in line:
   k,v=line.split(':',1)
   if k.lower() in ['cache-control','cf-cache-status','age','last-modified']:h[k.lower()]=v.strip()
with tempfile.TemporaryDirectory(prefix='pd-seo-public-robots-') as d:
 public_body=pathlib.Path(d)/'body';public_headers=pathlib.Path(d)/'headers'
 public=subprocess.run(['curl','-sS','--max-time','30','-D',str(public_headers),'-o',str(public_body),'-w','%{http_code}',ORIGIN+'/robots.txt'],capture_output=True,text=True,check=True)
 public_current=public.stdout=='200' and public_body.read_bytes()==expected
 public_h={}
 for line in public_headers.read_text().splitlines():
  if ':' in line:
   k,v=line.split(':',1)
   if k.lower() in ['cache-control','cf-cache-status','age','last-modified']:public_h[k.lower()]=v.strip()
pending=[]
if not all(r['oneHop'] for r in results):pending.append('Some variants still need more than one redirect.')
if not public_current:pending.append('Cloudflare still serves old unversioned robots; its account needs a targeted purge. A versioned probe does not change what Google requests.')
report={'redirectChecks':results,'robotsCacheBypass':{'status':int(r.stdout),'matchesCurrentSource':current,'headers':h},'robotsPublic':{'status':int(public.stdout),'matchesCurrentSource':public_current,'headers':public_h},'pending':pending}
(ROOT/'revisao/seo/edge-dependencies.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False))
raise SystemExit(0 if current else 1)
