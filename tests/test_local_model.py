"""Native Ollama routing tests. Mock server/data; no live model costs."""
import io,json,unittest,urllib.error
from unittest.mock import patch
import local_model,server
class FakeResponse(io.BytesIO):
    def __enter__(self):return self
    def __exit__(self,*_):self.close()
def response(value):return FakeResponse(json.dumps(value).encode())
class TestLocalModel(unittest.TestCase):
    def test_status_requires_exact_installed_tag(self):
        with patch.object(local_model,'json_request',return_value=response({'models':[{'name':'qwen3:4b'}]})):
            self.assertTrue(local_model.status('qwen3:4b')['ready'])
        with patch.object(local_model,'json_request',return_value=response({'models':[{'name':'qwen3:1.7b'}]})):
            self.assertFalse(local_model.status('qwen3:4b')['ready'])
    def test_no_cloud_model_or_arbitrary_url(self):
        for tag in ['qwen3:cloud','https://evil.test','qwen3:4b-cloud']:
            with self.assertRaises(ValueError):local_model.validate_model(tag)
        self.assertEqual(local_model.BASE,'http://127.0.0.1:11434')
    def test_native_ndjson_stream_excludes_reasoning_and_reports_text(self):
        fake=FakeResponse(b'\n'.join(json.dumps(x).encode() for x in [{'message':{'thinking':'hidden','content':'{"answer":"Hello '},'done':False},{'message':{'content':'Uwem"}'},'done':True}]))
        with patch.object(local_model,'json_request',return_value=fake) as req:
            self.assertEqual(''.join(local_model.stream('qwen3:4b','system','hello')),'Hello Uwem')
            args,kw=req.call_args;self.assertEqual(args[0],'/api/chat');self.assertEqual(args[1]['think'],False);self.assertTrue(args[1]['stream']);self.assertIn('/no_think',args[1]['messages'][1]['content']);self.assertEqual(args[1]['format'],local_model.ANSWER_SCHEMA)
    def test_incomplete_stream_is_not_a_success(self):
        with patch.object(local_model,'json_request',return_value=FakeResponse(b'{"message":{"content":"partial"},"done":false}\n')):
            with self.assertRaises(ValueError):list(local_model.stream('qwen3:4b','s','p'))
    def test_local_ask_model_does_not_send_cloud_request(self):
        with patch.object(server,'AI_PROVIDER','ollama'),patch.object(local_model,'status',return_value={'ready':True,'detail':'Local model available'}),patch.object(local_model,'complete',return_value='Local text'),patch.object(server.urllib.request,'urlopen',side_effect=AssertionError('cloud request prohibited')):
            res=server.ask_model('What is cost management?',{});self.assertEqual(res['mode'],'LOCAL_MODEL');self.assertEqual(res['answer'],'Local text')
    def test_local_extraction_uses_same_excerpt_check(self):
        raw=json.dumps({'findings':[{'field':'service','value':'cost management','excerpt':'cost management'},{'field':'service','value':'nonexistent','excerpt':'not in text'}]})
        with patch.object(server,'AI_PROVIDER','ollama'),patch.object(local_model,'status',return_value={'ready':True,'detail':'Local model available'}),patch.object(local_model,'complete',return_value=raw):
            res=server.ai_extract_source('We offer cost management.','source');self.assertEqual(len(res['findings']),1)
    def test_draft_or_malformed_answer_is_not_displayed(self):
        for raw in ['Okay, the user wants a greeting.',json.dumps({'answer':'Okay, the user wants me to greet him.'}),json.dumps({'answer':'<think>draft</think>hello'}),json.dumps({'answer':''})]:
            fake=FakeResponse(json.dumps({'message':{'content':raw},'done':True}).encode())
            with patch.object(local_model,'json_request',return_value=fake):
                with self.assertRaises(local_model.FinalAnswerError):list(local_model.stream('qwen3:4b','s','p'))
    def test_product_questions_use_verified_architecture(self):
        answer=server.answer_product_question('Can you physically manifest like the universe and mind? How many AI agents are working together?')
        self.assertIn('six workflow roles',answer);self.assertIn('One configured language model',answer);self.assertIn('interactive digital interface',answer)
        self.assertIsNone(server.answer_product_question('What does a quantity surveyor do?'))
        self.assertIsNone(server.answer_product_question('How many agents are working at this company?',target='Quantem'))
if __name__=='__main__':unittest.main()
