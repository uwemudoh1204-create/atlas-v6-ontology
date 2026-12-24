import sqlite3,tempfile,unittest
from pathlib import Path
import conversation_memory as m,conversation_router as r,commercial_cases as c
class MemoryCaseTests(unittest.TestCase):
 def test_restart_and_session_boundary(self):
    with tempfile.TemporaryDirectory() as d:
      path=Path(d)/'memory.sqlite'
      with sqlite3.connect(path) as cx:
        sid=m.active_session(cx);m.append_turn(cx,sid,'Search Palantir','Palantir was founded in 2003.','Tavily',[{'url':'https://www.palantir.com/','title':'Official'}],True)
        m.save_fact(cx,'My preferred sector is data centres')
      with sqlite3.connect(path) as cx:
        self.assertEqual(m.active_session(cx),sid);snap=m.snapshot(cx)
        self.assertEqual(snap['turn_count'],1);self.assertTrue(snap['turns'][0]['public_research']);self.assertEqual(len(snap['turns'][0]['sources']),1)
        h=m.history_messages(snap['turns']);self.assertIn('Palantir',r.format_context(r.scoped_history('Who founded it?',h)))
        self.assertEqual(r.scoped_history('How does photosynthesis work?',h),[])
        new=m.new_session(cx);self.assertNotEqual(new,sid);self.assertFalse(m.turns(cx,new));self.assertTrue(m.facts(cx));self.assertEqual(m.recall(cx,'Palantir')[0]['session'],sid)
        self.assertEqual(m.forget(cx,'My preferred sector is data centres'),1)
 def test_cases_evidence_and_example(self):
    with sqlite3.connect(':memory:') as cx:
      ids={'employer:F0469'}
      cid=c.example(cx,ids);self.assertEqual(c.example(cx,ids),cid);self.assertEqual(c.active(cx),cid)
      record=c.get(cx,cid);self.assertEqual(record['entity_id'],'employer:F0469');self.assertEqual(len(record['evidence']),2);self.assertIn('package-specific',record['implication'])
      cid2=c.create(cx,{'title':'Compare consultants','objective':'Which commercial capability should I research?','entity_id':'employer:F0469'},ids)
      self.assertEqual(c.active(cx),cid2)
      c.update(cx,cid2,{'stage':'Action planned','decision':'Review source first','action':'Read case studies','due':'2027-01-03'},ids)
      src=[{'title':'Official','url':'https://www.gov.uk'}]
      a=c.attach(cx,cid2,'Search','Evidence','Tavily',src,'test');self.assertEqual(c.attach(cx,cid2,'Search','Evidence','Tavily',src,'test'),a)
      self.assertEqual(len(c.list_cases(cx)),2);self.assertIn('Review source first',c.brief(c.get(cx,cid2)))
      with self.assertRaises(ValueError):c.update(cx,cid2,{'entity_id':'invented'},ids)
      with self.assertRaises(ValueError):c.attach(cx,cid2,'Bad','No','Unknown',[{'url':'http://localhost'}])
if __name__=='__main__':unittest.main()
