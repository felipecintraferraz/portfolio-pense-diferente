"""Integration checks with real PHPMailer, PHP, SQLite and a local TLS SMTP sink.
No external email is sent. All credentials and contact data are synthetic.
"""
from __future__ import annotations
import contextlib, hashlib, hmac, sqlite3, concurrent.futures, email, http.cookiejar, json, os, pathlib, shutil, socket, socketserver, ssl, subprocess, tempfile, threading, time, unittest, urllib.error, urllib.request, uuid
ROOT = pathlib.Path(__file__).resolve().parents[1]

@contextlib.contextmanager
def managed_sqlite(file):
    db=sqlite3.connect(file)
    try:
        with db: yield db
    finally: db.close()

class SMTPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True
    mode = 'normal'
    messages: list[bytes] = []

class SMTPHandler(socketserver.StreamRequestHandler):
    def send(self, line):
        self.wfile.write((line+'\r\n').encode()); self.wfile.flush()
    def finish(self):
        try: super().finish()
        finally: self.connection.close()
    def handle(self):
        self.send('220 localhost integration SMTP')
        auth_step = 0
        while line := self.rfile.readline():
            cmd = line.decode(errors='replace').strip()
            if auth_step:
                if auth_step == 1: self.send('334 UGFzc3dvcmQ6'); auth_step = 2
                else: self.send('235 authenticated'); auth_step = 0
            elif cmd.upper().startswith(('EHLO','HELO')):
                self.send('250-localhost'); self.send('250-STARTTLS'); self.send('250 AUTH LOGIN PLAIN')
            elif cmd.upper() == 'STARTTLS':
                self.send('220 start TLS')
                self.connection = self.server.tls.wrap_socket(self.connection, server_side=True)
                self.rfile = self.connection.makefile('rb'); self.wfile = self.connection.makefile('wb')
            elif cmd.upper().startswith('AUTH'):
                if self.server.mode == 'fail': self.send('535 rejected')
                elif 'PLAIN' in cmd.upper(): self.send('235 authenticated')
                else: self.send('334 VXNlcm5hbWU6'); auth_step = 1
            elif cmd.upper().startswith(('MAIL FROM','RCPT TO','RSET')): self.send('250 ok')
            elif cmd.upper() == 'DATA':
                self.send('354 send message')
                data = b''
                while part := self.rfile.readline():
                    if part == b'.\r\n': break
                    data += part
                self.server.messages.append(data)
                if self.server.mode == 'uncertain': return
                self.send('250 queued integration-only')
            elif cmd.upper() == 'QUIT': self.send('221 bye'); return
            else: self.send('250 ok')

class ContactIntegration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp_obj = tempfile.TemporaryDirectory(prefix='pd-contact-test-'); cls.tmp = pathlib.Path(cls.tmp_obj.name)
        subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-keyout',str(cls.tmp/'key.pem'),'-out',str(cls.tmp/'cert.pem'),'-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        cls.smtp = SMTPServer(('127.0.0.1',0),SMTPHandler); cls.smtp.tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); cls.smtp.tls.load_cert_chain(cls.tmp/'cert.pem',cls.tmp/'key.pem')
        threading.Thread(target=cls.smtp.serve_forever,daemon=True).start()
        with socket.socket() as s: s.bind(('127.0.0.1',0)); port=s.getsockname()[1]
        cls.base='http://127.0.0.1:'+str(port); cls.endpoint=cls.base+'/api/contato.php'
        cls.private=cls.tmp/'private'; cls.private.mkdir(mode=0o700)
        (cls.private/'vendor').symlink_to(ROOT/'server/vendor',target_is_directory=True)
        cls.config={'origin':cls.base,'smtp_host':'localhost','smtp_port':cls.smtp.server_address[1],'smtp_encryption':'tls','smtp_user':'synthetic@localhost','smtp_password':'synthetic-only','smtp_from':'contato@pensediferente.tec.br','rate_secret':'synthetic-test-secret-'+'a'*40,'smtp_ca_file':str(cls.tmp/'cert.pem')}
        cls.log=open(cls.tmp/'php.log','w')
        cls.php=subprocess.Popen(['php','-S','127.0.0.1:'+str(port),'-t',str(ROOT/'dist')],env={**os.environ,'PD_PRIVATE_DIR':str(cls.private)},stdout=cls.log,stderr=cls.log)
        cls.opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        for _ in range(50):
            try: cls.opener.open(cls.base); break
            except (OSError,urllib.error.URLError): time.sleep(.1)
    @classmethod
    def tearDownClass(cls):
        cls.php.terminate();cls.php.wait();cls.smtp.shutdown();cls.smtp.server_close();cls.log.close();cls.tmp_obj.cleanup()
    def setUp(self):
        self.smtp.mode='normal';self.smtp.messages.clear()
        (self.private/'turnstile.env').unlink(missing_ok=True)
        shutil.rmtree(self.private/'state',ignore_errors=True)
        shutil.rmtree(self.private/'metrics',ignore_errors=True)
        (self.private/'metrics-config.php').write_text("<?php return ['origin'=>"+repr(self.base)+", 'rate_secret'=>'"+'m'*64+"', 'dashboard_user'=>'synthetic', 'dashboard_password_hash'=>'unused-in-contact-test'];")
        self.write_config()
        status,data=self.request(method='GET');self.assertEqual(status,200);self.token=data['token']
        self.payload={'nome':'Pessoa de teste','email':'interessado@example.com','telefone':'(32) 99999-0000','interesse':'Automação ou integração','mensagem':'Mensagem sintética de integração do formulário.','website':''}
        self.rid=str(uuid.uuid4())
    def write_config(self):
        (self.private/'contact-config.php').write_text('<?php return json_decode('+repr(json.dumps(self.config))+',true);')
    def request(self,payload=None,*,method='POST',headers=None,raw=None):
        h={'Accept':'application/json','Content-Type':'application/json','Origin':self.base,'X-CSRF-Token':getattr(self,'token',''),'X-Request-ID':getattr(self,'rid',str(uuid.uuid4()))}
        h.update(headers or {})
        data = raw if raw is not None else json.dumps(payload or {},ensure_ascii=False).encode() if method=='POST' else None
        req=urllib.request.Request(self.endpoint,data=data,headers=h,method=method)
        try:
            with self.opener.open(req,timeout=35) as r: return r.status,json.loads(r.read())
        except urllib.error.HTTPError as e:
            status=e.code;data=json.loads(e.read());e.close();return status,data
    def test_missing_configuration_fails_closed(self):
        (self.private/'contact-config.php').unlink();self.assertEqual(self.request(method='GET',headers={'Origin':'https://pensediferente.tec.br'})[0],503)
    def test_csrf_and_cross_origin(self):
        self.assertEqual(self.request(self.payload,headers={'X-CSRF-Token':'invalid'})[0],403)
        self.assertEqual(self.request(self.payload,headers={'Origin':'https://external.example'})[0],403)
        self.assertEqual(self.request(self.payload,headers={'Sec-Fetch-Site':'cross-site'})[0],403)
        self.assertFalse(self.smtp.messages)
    def test_required_and_invalid_fields(self):
        for change in [{'nome':''},{'email':'bad'},{'nome':['array']},{'email':'person@example.com\r\nBcc: victim@example.com'},{'telefone':'invalid'},{'interesse':'unknown'},{'mensagem':'short'},{'mensagem':'a'*3001},{'website':'spam.example'}]:
            with self.subTest(change=change):self.assertEqual(self.request(self.payload|change)[0],422)
        self.assertFalse(self.smtp.messages)
    def test_protocol_and_size(self):
        self.assertEqual(self.request(method='DELETE')[0],405)
        self.assertEqual(self.request(self.payload,headers={'Content-Type':'text/plain'})[0],415)
        self.assertEqual(self.request(raw=b'{invalid')[0],400)
        self.assertEqual(self.request(raw=b' '*18001)[0],413)
    def test_real_tls_delivery_and_duplicate_protection(self):
        time.sleep(2.1)
        status,data=self.request(self.payload);self.assertEqual(status,200);self.assertTrue(data['ok']);self.assertEqual(len(self.smtp.messages),1)
        self.assertEqual(self.request(self.payload)[0],200)
        self.rid=str(uuid.uuid4());self.assertEqual(self.request(self.payload)[0],200)
        self.assertEqual(len(self.smtp.messages),1)
        parsed=email.message_from_bytes(self.smtp.messages[0]);self.assertIn('contato@pensediferente.tec.br',parsed['To']);self.assertIn('contato@pensediferente.tec.br',parsed['From']);self.assertIn('interessado@example.com',parsed['Reply-To'])
        self.assertIn('Mensagem sintética',parsed.get_payload(decode=True).decode())
    def test_metrics_count_only_new_accepted_delivery(self):
        time.sleep(2.1);self.smtp.mode='fail'
        headers={'X-PD-Metrics':'1'}
        self.assertEqual(self.request(self.payload,headers=headers)[0],503)
        self.assertFalse((self.private/'metrics/aggregate.sqlite').exists())
        self.smtp.mode='normal'
        self.assertEqual(self.request(self.payload,headers=headers)[0],200)
        self.assertEqual(self.request(self.payload,headers=headers)[0],200)
        with managed_sqlite(self.private/'metrics/aggregate.sqlite') as db:
            self.assertEqual(db.execute("SELECT SUM(total) FROM totals WHERE event='form_accepted'").fetchone()[0],1)
            self.assertEqual(db.execute("SELECT page FROM totals").fetchone()[0],'/')
        self.assertEqual(len(self.smtp.messages),1)
    def test_metrics_optout_never_changes_contact_delivery(self):
        time.sleep(2.1)
        self.assertEqual(self.request(self.payload,headers={'X-PD-Metrics':'1','DNT':'1'})[0],200)
        self.assertEqual(len(self.smtp.messages),1)
        self.assertFalse((self.private/'metrics/aggregate.sqlite').exists())
    def test_context_is_optional_and_requires_explicit_current_permission(self):
        time.sleep(2.1)
        context={'version':1,'events':[{'kind':'page','path':'/servicos/'}]}
        self.assertEqual(self.request(self.payload|{'context':context})[0],200)
        body=email.message_from_bytes(self.smtp.messages[0]).get_payload(decode=True).decode()
        self.assertNotIn('Contexto do atendimento',body)
        self.assertNotIn('/servicos/',body)
    def test_authorized_context_is_allowlisted_and_does_not_duplicate_email(self):
        time.sleep(2.1)
        context={'version':1,'events':[
            {'kind':'page','path':'/servicos/'},
            {'kind':'project','path':'/projetos/linave-vieira/'},
            {'kind':'page','path':'/?email=private@example.com'},
            {'kind':'page','path':'/not-a-page/'},
            {'kind':'project','path':'/servicos/'},
            {'kind':'page','path':'/','extra':'private input'},
        ]}
        self.assertEqual(self.request(self.payload|{'contextConsent':True,'context':context})[0],200)
        body=email.message_from_bytes(self.smtp.messages[0]).get_payload(decode=True).decode()
        self.assertIn('Página: /servicos/',body)
        self.assertIn('Ficha: /projetos/linave-vieira/',body)
        for excluded in ['private@example.com','not-a-page','private input','Ficha: /servicos/']: self.assertNotIn(excluded,body)
        self.assertEqual(self.request(self.payload)[0],200)
        self.assertEqual(len(self.smtp.messages),1)
    def test_invalid_or_oversized_context_never_blocks_contact(self):
        time.sleep(2.1)
        context={'version':1,'events':[{'kind':'page','path':'/'}]*21}
        self.assertEqual(self.request(self.payload|{'contextConsent':True,'context':context})[0],200)
        body=email.message_from_bytes(self.smtp.messages[0]).get_payload(decode=True).decode()
        self.assertNotIn('Contexto do atendimento',body)
    def test_auth_failure_preserves_retry(self):
        time.sleep(2.1);self.smtp.mode='fail'
        self.assertEqual(self.request(self.payload)[0],503);self.assertFalse(self.smtp.messages)
        self.smtp.mode='normal';self.assertEqual(self.request(self.payload)[0],200);self.assertEqual(len(self.smtp.messages),1)
    def test_uncertain_delivery_blocks_retry(self):
        time.sleep(2.1);self.smtp.mode='uncertain'
        self.assertEqual(self.request(self.payload)[0],409);self.assertEqual(self.request(self.payload)[0],409);self.assertEqual(len(self.smtp.messages),1)
    def test_turnstile_missing_token_blocks_email(self):
        (self.private/'turnstile.env').write_text('TURNSTILE_SITE_KEY=synthetic-site-key\nTURNSTILE_SECRET_KEY=synthetic-secret-key\n')
        status,data=self.request(method='GET');self.assertEqual(status,200)
        self.assertTrue(data['turnstile']['enabled']);self.assertEqual(data['turnstile']['siteKey'],'synthetic-site-key')
        self.assertNotIn('synthetic-secret-key',json.dumps(data));self.assertEqual(data['turnstile']['action'],'contact')
        time.sleep(2.1)
        self.assertEqual(self.request(self.payload)[0],422);self.assertEqual(len(self.smtp.messages),0)
    def test_confirmed_duplicate_does_not_redeem_turnstile_twice(self):
        time.sleep(2.1);self.assertEqual(self.request(self.payload)[0],200)
        (self.private/'turnstile.env').write_text('TURNSTILE_SITE_KEY=synthetic-site-key\nTURNSTILE_SECRET_KEY=synthetic-secret-key\n')
        self.assertEqual(self.request(self.payload|{'turnstileToken':'previously-used-token'})[0],200)
        self.assertEqual(len(self.smtp.messages),1)
    def test_incomplete_turnstile_configuration_fails_closed(self):
        (self.private/'turnstile.env').write_text('TURNSTILE_SITE_KEY=synthetic-site-key\n')
        self.assertEqual(self.request(method='GET')[0],503);self.assertFalse(self.smtp.messages)
    def test_security_token_replay_is_rejected_before_provider_or_smtp(self):
        (self.private/'turnstile.env').write_text('TURNSTILE_SITE_KEY=synthetic-site-key\nTURNSTILE_SECRET_KEY=synthetic-secret-key\n')
        time.sleep(2.1)
        # First rejection creates the private schema without calling an external provider.
        self.assertEqual(self.request(self.payload)[0],422)
        token='already-claimed-synthetic-token'
        token_hash=hmac.new(self.config['rate_secret'].encode(),token.encode(),hashlib.sha256).hexdigest()
        with managed_sqlite(self.private/'state/contact.sqlite') as db:
            db.execute('INSERT INTO security_tokens (token_hash, request_id, at) VALUES (?, ?, ?)',(token_hash,str(uuid.uuid4()),int(time.time())))
        self.rid=str(uuid.uuid4())
        status,data=self.request(self.payload|{'turnstileToken':token})
        self.assertEqual(status,422);self.assertIn('já foi utilizada',data['message']);self.assertEqual(len(self.smtp.messages),0)
    def test_rate_limit(self):
        time.sleep(2.1);self.smtp.mode='fail'
        for i in range(5):
            self.rid=str(uuid.uuid4());self.assertEqual(self.request(self.payload|{'mensagem':'Pedido sintético de número '+str(i)})[0],503)
        self.rid=str(uuid.uuid4());self.assertEqual(self.request(self.payload|{'mensagem':'Solicitação além do limite'})[0],429)

if __name__=='__main__':unittest.main(verbosity=2)
