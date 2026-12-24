import unittest,sqlite3
from unittest.mock import patch
import live_research as r, conversation_router as c, knowledge_vault as v, jarvis_tools as t
class ToolkitTests(unittest.TestCase):
 def test_topic_switch_drops_history(self):
    h=[{'role':'user','content':'Tell me about Palantir careers and recruitment'},{'role':'assistant','content':'Palantir has career roles.'}]
    self.assertEqual(c.scoped_history('What is the capital of France?',h),[])
    self.assertEqual(len(c.scoped_history('What about their office?',h)),2)
    self.assertEqual(c.scope_target('What is photosynthesis?','Palantir Technologies','old','avatar'),('',''))
    self.assertTrue(c.employer_match('Search Palantir careers','Palantir Technologies'))
    self.assertFalse(c.employer_match('How does construction work?','Construction'))
 def test_keyless_tavily_request_and_sources(self):
    fake={'answer':'A source-supported answer.','results':[{'title':'Official data','url':'https://www.gov.uk/example','content':'A relevant excerpt'}]}
    with patch.object(r,'request_json',return_value=fake) as call:
      result=r.tavily_search('What is new?')
      self.assertIn('A source-supported answer',result['answer']);self.assertIn('[1]',result['answer'])
      self.assertEqual(call.call_args.args[1]['X-Tavily-Access-Mode'],'keyless')
      self.assertEqual(call.call_args.args[2]['search_depth'],'basic')
      self.assertEqual(len(result['sources']),1)
    with patch.object(r,'request_json',return_value=fake) as call:
      r.tavily_search('What is new?','secret-key')
      self.assertEqual(call.call_args.args[1]['Authorization'],'Bearer secret-key')
      self.assertNotIn('X-Tavily-Access-Mode',call.call_args.args[1])
 def test_invalid_private_url(self):
    for url in ['https://127.0.0.1/a','https://localhost/a','https://host.local/a','https://10.1.2.3/a','https://user:pass@example.com/a','http://example.com']:
        self.assertFalse(r.public_web_url(url))
 def test_no_unverified_provider_answer(self):
    with patch.object(r,'request_json',return_value={'answer':'Made up','results':[]}):
        with self.assertRaises(RuntimeError):r.tavily_search('test')
 def test_knowledge_vault(self):
    cx=sqlite3.connect(':memory:')
    k=v.pending('UK apprenticeships','Government guide',[{'title':'Official','url':'https://www.gov.uk'}],'test')
    self.assertEqual(v.count(cx),0)
    v.save(cx,k);v.save(cx,k);self.assertEqual(v.count(cx),1)
    v.import_text(cx,'Personal note.txt','Ideas for a career plan')
    self.assertEqual(v.count(cx),2);self.assertEqual(v.query(cx,'recall saved research for apprenticeships')[0]['title'],'UK apprenticeships')
    self.assertEqual(v.query(cx,'recall saved notes career')[0]['kind'],'note')
 def test_safe_calculator(self):
    self.assertEqual(t.calculate('2*(3+4)'),14)
    for bad in ["__import__('os')","99999999999999999**9999","open('secret')"]:
        with self.assertRaises((ValueError,SyntaxError)):t.calculate(bad)
    self.assertIn('= 4',t.handle('2+2')['answer'])
if __name__=='__main__':unittest.main()
