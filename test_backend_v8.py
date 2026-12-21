import pathlib, sys, unittest
from unittest.mock import patch
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
import server
class AtlasV8BatchTests(unittest.TestCase):
 def test_batch_success_and_failures_stay_unreviewed(self):
  with patch.object(server,'validate_url',lambda u:u),patch.object(server,'fetch_public') as fetch:
   fetch.side_effect=lambda url: ({'title':'Sample employer','source':url,'findings':[{'field':'name','value':'Example','status':'UNREVIEWED'}]} if 'good' in url else (_ for _ in ()).throw(ValueError('Source blocked')))
   result=server.extract_batch(['https://good.example','https://bad.example'])
   self.assertEqual(result['submitted'],2);self.assertEqual(result['successful'],1)
   self.assertEqual(result['results'][0]['result']['findings'][0]['status'],'UNREVIEWED')
   self.assertEqual(result['results'][1]['status'],'FAILED')
 def test_batch_caps_inputs(self):
  for urls in ([],['https://example.org']*6,'https://example.org'):
   with self.assertRaises(ValueError):server.extract_batch(urls)
