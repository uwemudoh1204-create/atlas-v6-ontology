import unittest,sqlite3
import signal_service as s,commercial_cases as c
class SignalTests(unittest.TestCase):
 def test_public_seed_schema_and_case(self):
    self.assertEqual(len(s.PUBLIC),6)
    self.assertEqual(len({x['sector'] for x in s.PUBLIC}),6)
    self.assertEqual(sum(len(x['leads']) for x in s.PUBLIC),18)
    cx=sqlite3.connect(':memory:')
    row=s.get(cx,'digit-2026-12-21')
    self.assertIn('Q1 2027',row['fact']);self.assertIn('not investment advice',row['uncertainty'])
    ids={a['entity_id'] for a in row['actors'] if a['entity_id']}
    case=s.promote(cx,row['id'],ids,'employer:F0453',0)
    self.assertEqual(case['entity_id'],'employer:F0453')
    self.assertIn('hypothesis:',case['implication']);self.assertEqual(len(case['evidence']),1)
    self.assertEqual(s.promote(cx,row['id'],ids,'employer:F0453',0)['id'],case['id'])
    self.assertNotEqual(s.promote(cx,row['id'],ids,lead_index=1)['id'],case['id'])
    with self.assertRaises(ValueError):s.promote(cx,row['id'],ids,'fake-entity',2)
 def test_private_capture_review_gate(self):
    cx=sqlite3.connect(':memory:')
    research={'query':'Test public research','answer':'Provider summary [1]','sources':[{'url':'https://www.gov.uk','title':'Official'}]}
    row=s.capture(cx,research,'abc')
    self.assertEqual(row['status'],'UNREVIEWED CAPTURE');self.assertEqual(s.capture(cx,research,'abc')['id'],row['id'])
    self.assertEqual(len(s.private_list(cx)),1)
    with self.assertRaises(ValueError):s.promote(cx,row['id'],set())
    with self.assertRaises(ValueError):s.update(cx,row['id'],{'reviewed':True,'leads':[{'title':'Test'}]})
    reviewed=s.update(cx,row['id'],{'title':'Reviewed pilot','fact':'Original source reviewed','reviewed':True,'leads':[{'type':'Research','title':'Potential need','mechanism':'New programme','validate':'Check tender'}]})
    self.assertEqual(reviewed['status'],'USER REVIEWED');self.assertIn('Hypothesis',s.brief(reviewed))
    result=s.promote(cx,row['id'],set(),lead_index=0)
    self.assertEqual(result['title'],'Potential need')
    self.assertIn('USER REVIEWED',result['known'])
    self.assertEqual(len(result['evidence']),1)
    with self.assertRaises(ValueError):s.update(cx,'digit-2026-12-21',{'title':'Overwrite'})
 def test_reject_source_without_https(self):
    cx=sqlite3.connect(':memory:')
    with self.assertRaises(ValueError):s.capture(cx,{'query':'test','answer':'text','sources':[{'url':'http://example.com'}]},'error')
if __name__=='__main__':unittest.main()
