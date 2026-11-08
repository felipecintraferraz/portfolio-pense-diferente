"""Real local PHP + SQLite; synthetic config; no outside network or mail."""
import base64, contextlib, datetime, json, os, pathlib, shutil, socket, sqlite3, subprocess, tempfile, time, unittest, urllib.error, urllib.request
ROOT=pathlib.Path(__file__).resolve().parents[1]
@contextlib.contextmanager
def managed_sqlite(file):
    db=sqlite3.connect(file)
    try:
        with db: yield db
    finally: db.close()

class MetricsIntegration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp=tempfile.TemporaryDirectory(prefix='pd-metrics-test-');cls.private=pathlib.Path(cls.tmp.name)
        with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
        cls.base='http://127.0.0.1:'+str(port)
        hashed=subprocess.check_output(['php','-r',"echo password_hash('synthetic-password', PASSWORD_DEFAULT);"]).decode()
        (cls.private/'metrics-config.php').write_text("<?php return ['origin'=>"+repr(cls.base)+",'rate_secret'=>'"+'s'*64+"','dashboard_user'=>'synthetic','dashboard_password_hash'=>"+repr(hashed)+"];")
        cls.php=subprocess.Popen(['php','-S','127.0.0.1:'+str(port),'-t',str(ROOT/'dist')],env={**os.environ,'PD_PRIVATE_DIR':str(cls.private)},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        for _ in range(50):
            try:urllib.request.urlopen(cls.base);break
            except OSError:time.sleep(.1)
    @classmethod
    def tearDownClass(cls):cls.php.terminate();cls.php.wait();cls.tmp.cleanup()
    def setUp(self):shutil.rmtree(self.private/'metrics',ignore_errors=True)
    def request(self,data=None,path='/api/metricas.php',method='POST',headers=None,raw=None):
        h={'Origin':self.base,'Content-Type':'application/json','Sec-Fetch-Site':'same-origin'};h.update(headers or {})
        body=raw if raw is not None else json.dumps(data or {'page':'/','events':[{'name':'page_view','target':''}]}).encode() if method=='POST' else None
        req=urllib.request.Request(self.base+path,data=body,method=method,headers=h)
        try:r=urllib.request.urlopen(req)
        except urllib.error.HTTPError as e:r=e
        with r:return r.status,r.headers,r.read()
    def test_aggregate_only_and_no_cookies(self):
        for _ in range(2):
            status,headers,_=self.request();self.assertEqual(status,202);self.assertNotIn('Set-Cookie',headers)
        with managed_sqlite(self.private/'metrics/aggregate.sqlite') as db:
            self.assertEqual(db.execute('SELECT page,event,target,total FROM totals').fetchall(),[('/','page_view','',2)])
            for row in db.execute('SELECT key FROM throttles'):self.assertEqual(len(row[0]),64);self.assertNotIn('127.0.0.1',row[0])
    def test_reject_unknown_fields_paths_and_forged_success(self):
        for data in [
          {'page':'/?email=secret','events':[{'name':'page_view','target':''}]},
          {'page':'/','email':'person@example.com','events':[{'name':'page_view','target':''}]},
          {'page':'/','events':[{'name':'form_accepted','target':''}]},
          {'page':'/','events':[{'name':'nav_click','target':'/unknown/path/'}]},
          {'page':'/','events':[{'name':'page_view','target':'','message':'private'}]},
          {'page':'/','events':[]},
        ]:self.assertEqual(self.request(data)[0],422)
        self.assertFalse((self.private/'metrics/aggregate.sqlite').exists())
    def test_origin_protocol_limits_and_privacy_signals(self):
        self.assertEqual(self.request(headers={'Origin':'https://other.example'})[0],403)
        self.assertEqual(self.request(headers={'Sec-Fetch-Site':'cross-site'})[0],403)
        self.assertEqual(self.request(method='GET')[0],405)
        self.assertEqual(self.request(headers={'Content-Type':'text/plain'})[0],415)
        self.assertEqual(self.request(raw=b'x'*2049)[0],413)
        self.assertEqual(self.request(headers={'DNT':'1'})[0],204)
        self.assertEqual(self.request(headers={'Sec-GPC':'1'})[0],204)
        self.assertFalse((self.private/'metrics/aggregate.sqlite').exists())
    def test_dashboard_auth_and_retention(self):
        self.assertEqual(self.request(path='/api/metricas-painel.php',method='GET')[0],401)
        self.request()
        today=datetime.datetime.now(datetime.timezone.utc).date()
        expired=(today-datetime.timedelta(days=90)).isoformat()
        retained=(today-datetime.timedelta(days=89)).isoformat()
        with managed_sqlite(self.private/'metrics/aggregate.sqlite') as db:
            db.execute("INSERT INTO totals VALUES('2020-01-01','/','page_view','',999)")
            db.execute("INSERT INTO totals VALUES(?,'/','page_view','',2)",(expired,))
            db.execute("INSERT INTO totals VALUES(?,'/','page_view','',2)",(retained,))
            db.execute("INSERT INTO throttles VALUES('old',0,9)")
        auth='Basic '+base64.b64encode(b'synthetic:synthetic-password').decode()
        status,headers,body=self.request(path='/api/metricas-painel.php?dias=7',method='GET',headers={'Authorization':auth})
        self.assertEqual(status,200);self.assertIn(b'1 visualiza',body);self.assertIn('noindex',headers['X-Robots-Tag']);self.assertIn('no-store',headers['Cache-Control'])
        with managed_sqlite(self.private/'metrics/aggregate.sqlite') as db:
            self.assertEqual(db.execute("SELECT COUNT(*) FROM totals WHERE day='2020-01-01'").fetchone()[0],0)
            self.assertEqual(db.execute("SELECT COUNT(*) FROM throttles WHERE key='old'").fetchone()[0],0)
            self.assertEqual(db.execute('SELECT COUNT(*) FROM totals WHERE day=?',(expired,)).fetchone()[0],0)
            self.assertEqual(db.execute('SELECT COUNT(*) FROM totals WHERE day=?',(retained,)).fetchone()[0],1)
    def test_rate_limit_and_private_source_guards(self):
        for _ in range(60):self.assertEqual(self.request()[0],202)
        self.assertEqual(self.request()[0],429)
        for p in ['/api/metrics-store.php','/api/metrics-pages.php']:self.assertEqual(self.request(path=p,method='GET')[0],404)
if __name__=='__main__':unittest.main(verbosity=2)
