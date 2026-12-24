import unittest
from unittest.mock import patch
import live_research as r
class TestResearch(unittest.TestCase):
 def test_auto_and_explicit(self):
    self.assertTrue(r.wants_research('Search for Quantity surveying apprenticeships'))
    self.assertTrue(r.wants_research('What is most recent?', 'web'))
    self.assertFalse(r.wants_research('Search for my private chat','local'))
    self.assertFalse(r.wants_research('Hello Jarvis'))
 def test_clean_query(self):
    self.assertEqual(r.query_text('Find information on UK apprenticeships?'),'UK apprenticeships')
 def test_limited_sources_distinct(self):
    sample={'title':'Apprenticeships','url':'https://www.gov.uk/apprenticeships','description':'Official information','provider':'GOV.UK public index'}
    with patch.object(r,'gov',return_value=[sample]),patch.object(r,'wiki',return_value=[]):
      out=r.public_search('search UK apprenticeships')
      self.assertEqual(len(out['sources']),1)
      self.assertIn('limited public',out['coverage'])
      self.assertIn('[1]',r.render_results(out))
 def test_protected_source_urls(self):
    for bad in ['javascript:alert(1)','https://foo:bar@example.com/','file:///etc/passwd','http://localhost/test']:
     self.assertFalse(r.safe_url(bad))
 def test_cloud_citations_and_forced_live_search(self):
    fake={'status':'completed','output':[{'type':'web_search_call','status':'completed'},{'type':'message','content':[{'type':'output_text','text':'The source states X.','annotations':[{'type':'url_citation','url':'https://www.gov.uk/example','title':'Official source','end_index':19}]}]}]}
    with patch.object(r,'request_json',return_value=fake) as mock:
     z=r.openai_web('Research UK advice','key')
     self.assertEqual(len(z['sources']),1);self.assertIn('[1]',z['answer'])
     call=mock.call_args;self.assertEqual(call.args[2]['tool_choice'],'required');self.assertTrue(call.args[2]['tools'][0]['external_web_access'])
     self.assertFalse(call.args[2]['store'])
 def test_cloud_never_claim_search_without_sources(self):
    with patch.object(r,'request_json',return_value={'status':'completed','output':[{'type':'message','content':[{'type':'output_text','text':'I searched'}]}]}):
     with self.assertRaises(RuntimeError):r.openai_web('Research','key')
