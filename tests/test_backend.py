"""ATLAS V12 local API / streaming behaviour tests (no network or API charges)."""
import http.client
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import threading
import unittest

ROOT = Path(__file__).resolve().parents[1]
os.environ['ATLAS_DB_PATH'] = str(Path(tempfile.gettempdir())/'atlas_v12_unittest.sqlite3')
spec = importlib.util.spec_from_file_location('server', ROOT/'server.py')
import sys
sys.path.insert(0,str(ROOT))
server=importlib.util.module_from_spec(spec);spec.loader.exec_module(server)

class FakeModelResponse:
    def __enter__(self):return self
    def __exit__(self,*args):return False
    def __iter__(self):
        yield b'data: {"type":"response.output_text.delta","delta":"A sourced "}\n'
        yield b'data: {"type":"response.output_text.delta","delta":"answer."}\n'
        yield b'data: {"type":"response.completed"}\n'
        yield b'data: [DONE]\n'

class TestAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.http=server.ThreadingHTTPServer(('127.0.0.1',0),server.APIHandler)
        cls.thread=threading.Thread(target=cls.http.serve_forever,daemon=True);cls.thread.start()
        cls.port=cls.http.server_address[1]
    @classmethod
    def tearDownClass(cls):
        cls.http.shutdown();cls.http.server_close()
    def req(self,path,method='GET',data=None):
        conn=http.client.HTTPConnection('127.0.0.1',self.port,timeout=8)
        raw=json.dumps(data).encode('utf-8') if data is not None else None
        conn.request(method,path,body=raw,headers={'Content-Type':'application/json'} if raw else {})
        r=conn.getresponse();result=r.read().decode();status=r.status;conn.close();return status,result
    def test_dataset_private_exclusion(self):
        d=json.loads((ROOT/'data/ontology_public.json').read_text())
        self.assertEqual(len(d['nodes']),2665)
        self.assertEqual(len(d['edges']),3027)
        self.assertFalse(any(n['type'] in ('Candidate','Contact','Placement','Application') for n in d['nodes']))
    def test_health(self):
        status,text=self.req('/api/health')
        self.assertEqual(status,200);self.assertEqual(json.loads(text)['version'],'18.0')
    def test_rendering_assets_are_served(self):
        for asset in ('spectral-renderer.js','spectral.css','cinematic.css','cortex.css','cortex.js','universe.js','engine.js','motion.js'):
            status,body=self.req('/'+asset)
            self.assertEqual(status,200,asset)
            self.assertTrue(body.strip(),asset)
        self.assertEqual(self.req('/server.py')[0],404)
    def test_photo_lookup_requires_private_key(self):
        prior=server.GOOGLE_MAPS_API_KEY
        server.GOOGLE_MAPS_API_KEY=''
        try:
            status,text=self.req('/api/office/photos','POST',{'office_id':'employer:F0355:oxford'})
            self.assertEqual(status,400)
            self.assertIn('GOOGLE_MAPS_API_KEY',text)
        finally:
            server.GOOGLE_MAPS_API_KEY=prior

    def test_photo_lookup_office_id_validation(self):
        prior=server.GOOGLE_MAPS_API_KEY
        server.GOOGLE_MAPS_API_KEY='nonempty-test-only'
        try:
            status,text=self.req('/api/office/photos','POST',{'office_id':'bogus-office-id'})
            self.assertEqual(status,400)
            self.assertIn('not in the source-backed directory',text)
        finally:
            server.GOOGLE_MAPS_API_KEY=prior

    def test_place_photos_accept_only_matching_business(self):
        prior=server.GOOGLE_MAPS_API_KEY
        previous=server.urllib.request.urlopen
        class Reply:
            def __init__(self,obj): self.obj=obj
            def __enter__(self):return self
            def __exit__(self,*args):return False
            def read(self):return json.dumps(self.obj).encode()
        def fake_urlopen(req,timeout=12):
            url=req.full_url
            if url.endswith('places:searchText'):
                return Reply({'places':[
                  {'id':'unrelated','displayName':{'text':'Another Company'},'formattedAddress':'36 George Street, Oxford OX1 2BJ, UK',
                   'photos':[{'name':'places/unrelated/photos/photo1'}]},
                  {'id':'matching','displayName':{'text':'Gleeds Oxford'},'formattedAddress':'Threeways House, 36 George Street, Oxford OX1 2BJ, UK',
                   'googleMapsUri':'https://www.google.com/maps/place/Gleeds',
                   'photos':[{'name':'places/matching/photos/photo1','authorAttributions':[{'displayName':'Photographer'}]}]}
                ]})
            if 'places/matching/photos/photo1' in url:
                return Reply({'photoUri':'https://example.com/image.jpg'})
            raise AssertionError('Wrong place photo requested: '+url)
        server.GOOGLE_MAPS_API_KEY='unit-test-only';server.urllib.request.urlopen=fake_urlopen
        try:
            status,text=self.req('/api/office/photos','POST',{'office_id':'employer:F0355:oxford'})
            self.assertEqual(status,200)
            result=json.loads(text)
            self.assertEqual(result['match_status'],'NAME_CITY_POSTCODE_MATCH')
            self.assertEqual(len(result['photos']),1)
            self.assertIn('Photographer',result['photos'][0]['publisher'])
            self.assertEqual(result['photos'][0]['type'],'UNCLASSIFIED')
        finally:
            server.GOOGLE_MAPS_API_KEY=prior
            server.urllib.request.urlopen=previous

    def test_local_text_extraction(self):
        status,text=self.req('/api/extract/text','POST',{'title':'Source test','text':'Company Example has an office at 14 Queen Street, Manchester M2 3HT. It offers degree apprenticeships.'})
        self.assertEqual(status,200);self.assertGreater(len(json.loads(text)['findings']),0)
    def test_private_url_block(self):
        with self.assertRaises(ValueError):server.validate_url('http://127.0.0.1:5000/private')
    def test_ai_requires_credential(self):
        prior=server.OPENAI_API_KEY;server.OPENAI_API_KEY=''
        try:
            status,text=self.req('/api/chat/stream','POST',{'message':'Hello','target':'Turner & Townsend'})
            self.assertEqual(status,400);self.assertIn('OPENAI_API_KEY',text)
        finally:server.OPENAI_API_KEY=prior
    def test_sse_streaming(self):
        prior=server.OPENAI_API_KEY;old_urlopen=server.urllib.request.urlopen
        server.OPENAI_API_KEY='test-server-side-key'
        server.urllib.request.urlopen=lambda req,timeout=None:FakeModelResponse()
        try:
            status,raw=self.req('/api/chat/stream','POST',{'message':'Explain Turner & Townsend','target':'Turner & Townsend','object_id':'employer:F0344','history':[],'session_id':'unittest'})
            self.assertEqual(status,200)
            self.assertIn('"type": "delta"',raw)
            self.assertIn('A sourced ',raw)
            self.assertIn('"type": "done"',raw)
            self.assertIn('"type": "status"',raw)
        finally:
            server.OPENAI_API_KEY=prior
            server.urllib.request.urlopen=old_urlopen


    def test_reasoning_depth_is_sent_for_reasoning_models(self):
        old_key,old_model,old_open=server.OPENAI_API_KEY,server.OPENAI_MODEL,server.urllib.request.urlopen
        sent=[]
        def capture(req,timeout=None):
            sent.append(json.loads(req.data.decode('utf-8')))
            return FakeModelResponse()
        server.OPENAI_API_KEY='unit-test-key';server.OPENAI_MODEL='gpt-6-luna';server.urllib.request.urlopen=capture
        try:
            status,response=self.req('/api/chat/stream','POST',{'message':'Discuss the economic impacts of automation','reasoning_effort':'deep','history':[],'session_id':'depth-test'})
            self.assertEqual(status,200)
            self.assertEqual(sent[0]['reasoning']['effort'],'high')
            self.assertEqual(sent[0]['max_output_tokens'],2700)
            self.assertIn('examine assumptions',sent[0]['instructions'])
        finally:
            server.OPENAI_API_KEY,server.OPENAI_MODEL,server.urllib.request.urlopen=old_key,old_model,old_open

    def test_nonreasoning_model_uses_answer_depth_instruction(self):
        old_key,old_model,old_open=server.OPENAI_API_KEY,server.OPENAI_MODEL,server.urllib.request.urlopen
        sent=[]
        def capture(req,timeout=None):
            sent.append(json.loads(req.data.decode('utf-8')))
            return FakeModelResponse()
        server.OPENAI_API_KEY='unit-test-key';server.OPENAI_MODEL='gpt-4.1-mini';server.urllib.request.urlopen=capture
        try:
            status,_=self.req('/api/chat/stream','POST',{'message':'Explain this briefly','reasoning_effort':'quick','history':[]})
            self.assertEqual(status,200)
            self.assertNotIn('reasoning',sent[0])
            self.assertEqual(sent[0]['max_output_tokens'],850)
            self.assertIn('concise response',sent[0]['instructions'])
        finally:
            server.OPENAI_API_KEY,server.OPENAI_MODEL,server.urllib.request.urlopen=old_key,old_model,old_open
if __name__=='__main__':unittest.main()
