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
os.environ['ATLAS_DB_PATH'] = tempfile.mktemp(prefix='atlas_v29_unittest_',suffix='.sqlite3')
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
    def test_clean_local_chat_only_displays_final_answer(self):
        from unittest.mock import patch
        import io
        raw=(json.dumps({'message':{'thinking':'private draft','content':json.dumps({'answer':'A quantity surveyor manages project costs.'})},'done':True})+'\n').encode()
        with patch.object(server,'AI_PROVIDER','ollama'),patch.object(server,'OLLAMA_MODEL','qwen3:4b'),patch.object(server.local_model,'status',return_value={'ready':True,'detail':'Local model available'}),patch.object(server.local_model,'json_request',return_value=io.BytesIO(raw)):
            status,text=self.req('/api/chat/stream','POST',{'message':'What does a quantity surveyor do?','history':[],'reasoning_effort':'quick'})
            self.assertEqual(status,200)
            events=[json.loads(line[6:]) for line in text.splitlines() if line.startswith('data: ')]
            self.assertEqual([e['text'] for e in events if e['type']=='delta'],['A quantity surveyor manages project costs.'])
            self.assertEqual(events[-1]['type'],'done')
            self.assertNotIn('private draft',text)

    def test_rejected_draft_not_streamed(self):
        from unittest.mock import patch
        import io
        raw=(json.dumps({'message':{'content':json.dumps({'answer':'Okay, the user wants a greeting.'})},'done':True})+'\n').encode()
        with patch.object(server,'AI_PROVIDER','ollama'),patch.object(server,'OLLAMA_MODEL','qwen3:4b'),patch.object(server.local_model,'status',return_value={'ready':True,'detail':'Local model available'}),patch.object(server.local_model,'json_request',return_value=io.BytesIO(raw)):
            status,text=self.req('/api/chat/stream','POST',{'message':'What is a construction estimate?','history':[]})
            self.assertEqual(status,200)
            self.assertNotIn('Okay, the user wants',text)
            self.assertIn('"type": "error"',text)

    def test_fast_model_http_chat_trims_context_and_streams_final_sentences(self):
        from unittest.mock import patch
        import io
        events=[{'message':{'content':'A direct reply. '},'done':False},{'message':{'content':'One more sentence.'},'done':True}]
        raw=b'\n'.join(json.dumps(e).encode() for e in events)+b'\n'
        with patch.object(server,'AI_PROVIDER','ollama'),patch.object(server,'OLLAMA_MODEL',server.local_model.FAST_MODEL),patch.object(server.local_model,'status',return_value={'ready':True,'detail':'Local model available'}),patch.object(server.local_model,'json_request',return_value=io.BytesIO(raw)) as mocked:
            status,text=self.req('/api/chat/stream','POST',{'message':'What is photosynthesis?','history':[],'reasoning_effort':'quick'})
            self.assertEqual(status,200)
            events=[json.loads(line[6:]) for line in text.splitlines() if line.startswith('data: ')]
            self.assertEqual(''.join(e['text'] for e in events if e['type']=='delta'),'A direct reply. One more sentence.')
            self.assertEqual(events[-1]['type'],'done')
            body=mocked.call_args[0][1];self.assertNotIn('think',body);self.assertNotIn('format',body)
            self.assertNotIn('ONTOLOGY / SOURCES',body['messages'][1]['content'])

    def test_dataset_private_exclusion(self):
        d=json.loads((ROOT/'data/ontology_public.json').read_text())
        self.assertEqual(len(d['nodes']),2705)
        self.assertEqual(len(d['edges']),3074)
        self.assertFalse(any(n['type'] in ('Candidate','Contact','Placement','Application') for n in d['nodes']))
    def raw_req(self,path,method='GET',body=None,headers=None):
        conn=http.client.HTTPConnection('127.0.0.1',self.port,timeout=8)
        conn.request(method,path,body=body,headers=headers or {})
        r=conn.getresponse();out=(r.status,r.read().decode());conn.close();return out
    def test_loopback_rejects_cross_origin_and_rebinding(self):
        data=json.dumps({'text':'example'})
        self.assertEqual(self.raw_req('/api/extract/text','POST',data,{'Origin':'https://example.test','Content-Type':'application/json'})[0],403)
        self.assertEqual(self.raw_req('/api/health',headers={'Host':'evil.example'})[0],403)
        self.assertEqual(self.raw_req('/api/extract/text','POST',data,{'Content-Type':'text/plain'})[0],400)
    def test_same_origin_and_configured_origin(self):
        self.assertEqual(self.raw_req('/api/health',headers={'Origin':f'http://127.0.0.1:{self.port}'})[0],200)
        previous=server.ALLOWED_ORIGIN;server.ALLOWED_ORIGIN='https://atlas.example'
        try:
            self.assertEqual(self.raw_req('/api/health',headers={'Origin':'https://atlas.example'})[0],200)
            self.assertEqual(self.raw_req('/api/health',headers={'Origin':'https://other.example'})[0],403)
            self.assertEqual(self.raw_req('/api/health','OPTIONS',headers={'Origin':'https://atlas.example'})[0],204)
        finally: server.ALLOWED_ORIGIN=previous
    def test_invalid_json_shape(self):
        self.assertEqual(self.raw_req('/api/extract/text','POST','[]',{'Content-Type':'application/json'})[0],400)
    def test_v21_assets_and_graph_integrity(self):
        for asset in ('atlas-data-v21.js','opportunities-data-v21.js','opportunities-v21.js','opportunities-v21.css','render-budget-v21.js','cortex-v21.js','engine-v21.js','v12-v21.js','data/opportunity_register.json'):
            self.assertEqual(self.req('/'+asset)[0],200,asset)
        d=server.DATA; ids={n['id'] for n in d['nodes']}
        self.assertEqual(len(ids),len(d['nodes']))
        self.assertEqual(len({e['id'] for e in d['edges']}),len(d['edges']))
        self.assertTrue(all(e['from'] in ids and e['to'] in ids for e in d['edges']))
        r=json.loads((ROOT/'data/opportunity_register.json').read_text())
        for x in r:
            self.assertIn('programme:v21-'+x['id'],ids)
            self.assertIn('evidence:v21-'+x['id'],ids)
            self.assertIn(x['employerId'],ids)
    def test_v22_product_and_workspace_assets(self):
        for asset in ('/','/workspace.html?view=coverage','/product-v22.css','/product-v22.js','/product-data-v22.js','/professional-v22.css','/coverage-v22.js','/navigation-v22.js','/command-v22.js','/intelligence-v23.js','/ultron-v23.js','/ultron-v24.js','/assets/atlas-network-v22.svg'):
            status,body=self.req(asset)
            self.assertEqual(status,200,asset)
            self.assertTrue(body.strip(),asset)
        self.assertIn('commercial decisions',self.req('/')[1])
        self.assertIn('screen-coverage',self.req('/workspace.html')[1])
        self.assertEqual(self.req('/data/pathway_evidence_v22.json')[0],404)
    def test_v25_distance_uses_source_addresses(self):
        answer,rows=server.answer_office_distance('How far is Palantir from Quantem?')
        self.assertIn('20 Soho Square',answer);self.assertIn('73–75 Endell Street',answer)
        self.assertIn('historical',answer);self.assertIn('cannot give an accurate',answer)
        self.assertEqual(len(rows),2)
    def test_v25_voice_and_avatar(self):
        for route in ['/jarvis-v26.js','/jarvis-v26.css','/jarvis-core-v26.js','/jarvis-chat-v26.js','/vendor/three/three.module.js','/vendor/three/three.core.js']:
            c=http.client.HTTPConnection('127.0.0.1',self.http.server_port);c.request('GET',route);r=c.getresponse();self.assertEqual(r.status,200);r.read();c.close()
        c=http.client.HTTPConnection('127.0.0.1',self.http.server_port);c.request('GET','/api/voice/status');r=c.getresponse();self.assertEqual(r.status,200);self.assertIn('tts',json.loads(r.read()));c.close()
        c=http.client.HTTPConnection('127.0.0.1',self.http.server_port);c.request('GET','/api/voice/status',headers={'Origin':'https://untrusted.example'});r=c.getresponse();self.assertEqual(r.status,403);r.read();c.close()
        c=http.client.HTTPConnection('127.0.0.1',self.http.server_port);c.request('POST','/api/voice/transcribe',body=b'bad',headers={'Content-Type':'audio/wav'});r=c.getresponse();self.assertEqual(r.status,400);r.read();c.close()
        c=http.client.HTTPConnection('127.0.0.1',self.http.server_port);c.request('GET','/voice_runtime/any.exe');r=c.getresponse();self.assertEqual(r.status,404);r.read();c.close()
    def test_v26_voice_runtime_private(self):
        status,_=self.req('/jarvis_voice_runtime/models/kokoro-v1.0.int8.onnx');self.assertEqual(status,404)
        status,_=self.req('/vendor/jarvis_lvm/jarvis_lvm/engine.py');self.assertEqual(status,404)
        self.assertIn('Good day, Uwem',server.answer_product_question('Hello Jarvis'))
    def test_v27_live_research_without_model(self):
        from unittest.mock import patch
        result={'sources':[{'title':'Apprenticeships','url':'https://www.gov.uk/apprenticeships','description':'Official information','provider':'GOV.UK public index'}],'failed':[],'coverage':'limited public indexes'}
        with patch.object(server,'AI_PROVIDER','ollama'),patch.object(server.local_model,'status',return_value={'ready':False,'detail':'Not installed'}),patch.object(server.live_research,'tavily_search',side_effect=RuntimeError('offline test')),patch.object(server.live_research,'public_search',return_value=result) as call:
            status,text=self.req('/api/chat/stream','POST',{'message':'Search UK apprenticeships','research_mode':'web','history':[{'role':'user','content':'private prior turn'}]})
            self.assertEqual(status,200);self.assertIn('https://www.gov.uk/apprenticeships',text);self.assertIn('ATLAS public index fallback',text);self.assertNotIn('private prior turn',text);call.assert_called_once()
    def test_v27_explicit_cloud_research(self):
        from unittest.mock import patch
        result={'answer':'Official information [1].','sources':[{'url':'https://www.gov.uk','title':'Government'}],'model':'gpt-5.4-mini'}
        with patch.object(server,'AI_PROVIDER','openai'),patch.object(server,'OPENAI_API_KEY','fake-key'),patch.object(server.live_research,'openai_web',return_value=result) as call:
            status,text=self.req('/api/chat/stream','POST',{'message':'Find news','research_mode':'web'})
            self.assertEqual(status,200);self.assertIn('Official information',text);self.assertIn('live web',text);self.assertNotIn('fake-key',text);call.assert_called_once()
    def test_v28_keyless_search_vault_and_recall(self):
        from unittest.mock import patch
        fake={'query':'test research','answer':'Source-supported [1] answer.','sources':[{'title':'Gov','url':'https://www.gov.uk'}],'provider':'Tavily web search (keyless)'}
        with patch.object(server,'AI_PROVIDER','ollama'),patch.object(server.live_research,'tavily_search',return_value=fake):
            status,text=self.req('/api/chat/stream','POST',{'message':'Search test research','research_mode':'web','origin':'avatar'})
            self.assertEqual(status,200);self.assertIn('Tavily web search',text)
            events=[json.loads(l[6:]) for l in text.splitlines() if l.startswith('data: ')]
            rid=events[-1]['research_id']
            status,body=self.req('/api/knowledge/save','POST',{'research_id':rid});self.assertEqual(status,200);self.assertTrue(json.loads(body)['saved'])
            status,text=self.req('/api/chat/stream','POST',{'message':'Search saved research for test research','research_mode':'auto'});self.assertEqual(status,200);self.assertIn('Private knowledge vault',text)
    def test_v28_arithmetic_no_model_required(self):
        status,text=self.req('/api/chat/stream','POST',{'message':'2+2','research_mode':'local','origin':'avatar'})
        self.assertEqual(status,200);self.assertIn('= 4',text);self.assertIn('Calculator',text)
    def test_v28_unrelated_chat_excludes_old_context(self):
        from unittest.mock import patch
        import io
        events=[{'message':{'content':'Photosynthesis uses light.'},'done':True}]
        raw=b'\n'.join(json.dumps(e).encode() for e in events)+b'\n'
        with patch.object(server,'AI_PROVIDER','ollama'),patch.object(server,'OLLAMA_MODEL',server.local_model.FAST_MODEL),patch.object(server.local_model,'status',return_value={'ready':True,'detail':'ready'}),patch.object(server.local_model,'json_request',return_value=io.BytesIO(raw)) as mock:
            status,text=self.req('/api/chat/stream','POST',{'message':'What is photosynthesis?','origin':'avatar','target':'Palantir Technologies','history':[{'role':'user','content':'Research Palantir careers'},{'role':'assistant','content':'Previous Palantir response'}]})
            self.assertEqual(status,200)
            body=mock.call_args.args[1];self.assertNotIn('Palantir',body['messages'][1]['content']);self.assertIn('photosynthesis',body['messages'][1]['content'])
    def test_v29_http_case_research_memory(self):
        from unittest.mock import patch
        status,raw=self.req('/api/memory/new','POST',{})
        sid=json.loads(raw)['session_id'];self.assertEqual(status,200)
        def chat(msg,mode='auto',**kw):
            status,raw=self.req('/api/chat/stream','POST',{'message':msg,'session_id':sid,'origin':'avatar','research_mode':mode,**kw})
            self.assertEqual(status,200,raw)
            return [json.loads(x[6:]) for x in raw.splitlines() if x.startswith('data: ')]
        status,raw=self.req('/api/cases/example','POST',{})
        case=json.loads(raw);self.assertEqual(status,200);self.assertEqual(len(case['evidence']),2)
        fake={'query':'Research Ark Union Park','answer':'Official source [1].','sources':[{'title':'Gov','url':'https://www.gov.uk'}],'provider':'Tavily web search'}
        with patch.object(server,'AI_PROVIDER','ollama'),patch.object(server.live_research,'tavily_search',return_value=fake) as search:
            events=chat('Research Ark Union Park','web',case_id=case['id'],case_link=True)
            self.assertTrue(events[-1]['memory_saved']);rid=events[-1]['research_id']
            status,raw=self.req('/api/cases/attach','POST',{'id':case['id'],'research_id':rid})
            self.assertEqual(status,200);self.assertGreaterEqual(len(json.loads(raw)['evidence']),3)
            events=chat('Who developed it?')
            self.assertIn('Ark Union Park',search.call_args.args[0]);self.assertTrue(events[-1]['memory_saved'])
        events=chat('What did I just ask?','local');self.assertIn('Who developed it?',str(events))
        events=chat('Remember that my name is Test User','local');self.assertTrue(events[-1]['memory_saved'])
        _,raw=self.req('/api/memory/session');self.assertGreaterEqual(json.loads(raw)['turn_count'],4)
        _,raw=self.req('/api/memory/new','POST',{});new_sid=json.loads(raw)['session_id']
        status,raw=self.req('/api/chat/stream','POST',{'message':'What is my name?','session_id':new_sid,'origin':'avatar','research_mode':'local'})
        self.assertEqual(status,200);self.assertIn('Test User',raw)
        events=chat('Show active case brief','local',case_id=case['id'],case_link=True)
        self.assertIn('Decision question',str(events))
    def test_v30_signal_http_capture_and_promotion(self):
        from unittest.mock import patch
        status,raw=self.req('/data/signal_register.json')
        self.assertEqual(status,200);self.assertEqual(len(json.loads(raw)['signals']),6)
        self.assertEqual(self.req('/signal_service.py')[0],404)
        status,raw=self.req('/api/signals/promote','POST',{'id':'digit-2026-12-21','entity_id':'employer:F0453','lead_index':0})
        self.assertEqual(status,200,raw);case=json.loads(raw);self.assertEqual(case['entity_id'],'employer:F0453')
        self.assertEqual(len(case['evidence']),1)
        status,raw=self.req('/api/chat/stream','POST',{'message':'Show signal brief digit-2026-12-21','research_mode':'local'})
        self.assertEqual(status,200);self.assertIn('UK digital sovereign bond',raw)
        fake={'query':'Search public technology news','answer':'Verified tool fixture [1].','sources':[{'title':'Government','url':'https://www.gov.uk'}],'provider':'Test Tavily'}
        with patch.object(server,'AI_PROVIDER','ollama'),patch.object(server.live_research,'tavily_search',return_value=fake):
            status,raw=self.req('/api/chat/stream','POST',{'message':'Search public technology news','origin':'avatar','research_mode':'web'})
            self.assertEqual(status,200);events=[json.loads(l[6:]) for l in raw.splitlines() if l.startswith('data: ')]
        rid=events[-1]['research_id']
        status,raw=self.req('/api/signals/capture','POST',{'research_id':rid})
        self.assertEqual(status,200,raw);capture=json.loads(raw)
        self.assertEqual(capture['status'],'UNREVIEWED CAPTURE')
        self.assertEqual(self.req('/api/signals/promote','POST',{'id':capture['id']})[0],400)
        status,raw=self.req('/api/signals/update','POST',{'id':capture['id'],'title':'Reviewed source','reviewed':True,'leads':[{'type':'Business','title':'Test opportunity','mechanism':'Source example','validate':'Check the notice'}]})
        self.assertEqual(status,200,raw);self.assertEqual(json.loads(raw)['status'],'USER REVIEWED')
        status,raw=self.req('/api/signals/promote','POST',{'id':capture['id'],'lead_index':0})
        self.assertEqual(status,200,raw);self.assertEqual(json.loads(raw)['title'],'Test opportunity')
        self.assertEqual(self.req('/api/signals/private')[0],200)
    def test_health(self):
        status,text=self.req('/api/health')
        self.assertEqual(status,200);self.assertEqual(json.loads(text)['version'],'30.0.0')
    def test_rendering_assets_are_served(self):
        for asset in ('spectral-renderer.js','spectral.css','cinematic.css','cortex.css','cortex.js','universe.js','engine.js','motion.js','engine-v19.js','motion-v19.js','cortex-v19.js','v12-v19.js','clarity-v20.js','engine-v20.js','cortex-v20.js','v12-v20.js','universe-v20.js'):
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
