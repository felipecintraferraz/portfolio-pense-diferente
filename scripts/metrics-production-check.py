"""Read-only production checks. Never submit forms or synthetic telemetry."""
import json,pathlib,subprocess,tempfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
ORIGIN='https://pensediferente.tec.br'
def get(path,auth=None):
    with tempfile.TemporaryDirectory(prefix='pd-metrics-read-') as td:
        tmp=pathlib.Path(td);body=tmp/'body';headers=tmp/'headers'
        args=['curl','-sS','--max-time','30','-D',str(headers),'-o',str(body),'-w','%{http_code}',ORIGIN+path]
        if auth:
            # Credentials are placed only in a 0600 temporary file, never argv/output.
            config=tmp/'curl.conf';config.write_text('user = '+json.dumps(auth)+'\n');config.chmod(0o600);args[1:1]=['--config',str(config)]
        r=subprocess.run(args,capture_output=True,text=True,check=True)
        return int(r.stdout),headers.read_text(),body.read_bytes()
checks=[]
def check(name,condition):
    checks.append({'name':name,'passed':bool(condition)})
    if not condition:raise AssertionError(name)
status,headers,body=get('/metricas/');check('Dashboard requires authentication',status==401 and 'noindex' in headers.lower() and 'no-store' in headers.lower())
credentials={}
for line in (ROOT/'.private/metricas-acesso.txt').read_text().splitlines():
    if ': ' in line:k,v=line.split(': ',1);credentials[k]=v
status,headers,body=get('/metricas/',credentials['Usuário']+':'+credentials['Senha'])
check('Authenticated private dashboard loads',status==200 and 'Comportamento no site.' in body.decode() and 'no-store' in headers.lower())
status,headers,body=get('/api/metricas.php');check('Collector refuses GET',status==405)
for path in ['/api/metrics-store.php','/api/metrics-pages.php']:
    check('Library source guard '+path,get(path)[0]==404)
status,headers,body=get('/api/contato.php');data=json.loads(body)
check('Contact remains configured with Turnstile',status==200 and data.get('ok') is True and data.get('turnstile',{}).get('enabled') is True)
check('No new fields exposed by contact response',set(data)<=set(['ok','message','token','turnstile']))
report={'environment':'Production HTTPS','readOnly':True,'checks':checks,'passed':all(c['passed'] for c in checks),'externalEmails':0,'syntheticTelemetrySent':0,'note':'GET only. No visitor event or form submission was generated. No credentials, CSRF tokens or personal fields retained.'}
(ROOT/'revisao/seo/production-private-checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'checks':len(checks),'passed':report['passed'],'externalEmails':0,'syntheticTelemetrySent':0}))
