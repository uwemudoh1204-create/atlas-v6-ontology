import json
import pathlib
import sys
import unittest
from unittest.mock import patch
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import server

class AtlasBackendTests(unittest.TestCase):
    def test_catalogue_privacy_and_graph(self):
        d=server.DATA
        self.assertEqual(len(d['nodes']),564)
        self.assertEqual(len(d['edges']),571)
        self.assertEqual(sum(x['type']=='Employer' for x in d['nodes']),516)
        self.assertFalse(any(x['type'] in ('Candidate','Contact','Placement') for x in d['nodes']))
        allowed={x['id'] for x in d['nodes']}
        self.assertTrue(all(e['from'] in allowed and e['to'] in allowed for e in d['edges']))
    def test_text_extraction_does_not_promote_claims(self):
        value=server.extract_text('A company operates an office at 123 Example Street AB1 2CD. Degree apprenticeships are offered. Applications close 1 June 2027.','Research')
        self.assertGreater(len(value['findings']),0)
        self.assertTrue(all(v['status']=='UNREVIEWED' for v in value['findings']))
    def test_html_parses_metadata_and_jsonld(self):
        html='''<html><head><title>ABC Careers</title><meta property="og:description" content="Technical apprenticeships"/><script type="application/ld+json">{"@type":"Organization","name":"ABC","logo":"https://example.com/logo.svg"}</script></head><body><h1>Apprenticeship opportunities</h1><p>Our address is 123 Street, AB1 2CD, United Kingdom.</p></body></html>'''
        output=server.extract_from_html(html,'https://example.com')
        self.assertEqual(output['title'],'ABC Careers')
        self.assertTrue(any(f['field']=='logo' for f in output['findings']))
        self.assertTrue(all(f['status']=='UNREVIEWED' for f in output['findings']))
    def test_blocks_local_urls(self):
        for u in ['file:///etc/passwd','http://127.0.0.1:80','http://localhost:8765','http://192.168.1.1','http://10.0.0.1','http://169.254.169.254','https://example.com:8333','https://user:pw@example.com']:
            with self.assertRaises(ValueError, msg=u):server.validate_url(u)
    def test_prevents_networkless_ai_call(self):
        with patch.object(server,'OPENAI_API_KEY',''):
            with self.assertRaisesRegex(ValueError,'not configured'):
                server.ask_model('hello',{})
if __name__=='__main__': unittest.main()
