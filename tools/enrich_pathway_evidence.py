"""Append reviewed employer pathway evidence without treating general careers pages as vacancies."""
from pathlib import Path
import json
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'data/ontology_public.json';g=json.loads(p.read_text());rows=json.loads((ROOT/'data/pathway_evidence_v22.json').read_text())
g['nodes']=[n for n in g['nodes'] if not n['id'].startswith(('programme:v22-','evidence:v22-'))]
ids={n['id'] for n in g['nodes']};g['edges']=[e for e in g['edges'] if e['from'] in ids and e['to'] in ids]
for r in rows:
 assert r['employerId'] in ids and r['url'].startswith('https://')
 pid='programme:v22-'+r['id'];eid='evidence:v22-'+r['id'];label='DOCUMENTED PATHWAY — CURRENT VACANCY NOT ESTABLISHED'
 g['nodes'].extend([dict(id=pid,type='Programme',label=r['employer']+' — '+r['title'],attrs={'route':r['route'],'level':r['level'],'status':label,'cycle':'Not established','location':r['location'],'requirements':r['requirements'],'sourceChecked':r['checked'],'notes':r['summary'],'url':r['url']},trust='EMPLOYER-PUBLISHED CAREER EVIDENCE'),dict(id=eid,type='Evidence',label=r['employer']+' — employer career source',attrs={'url':r['url'],'checked':r['checked'],'summary':r['summary'],'status':label},trust='EMPLOYER PUBLICATION REVIEWED — GENERAL PATHWAY')])
 for a,b,t in [(r['employerId'],pid,'HAS_PATHWAY'),(pid,eid,'SUPPORTED_BY'),(r['employerId'],eid,'DOCUMENTED_BY')]:
  g['edges'].append(dict(id=f'{a}|{t}|{b}',**{'from':a,'to':b},type=t,trust='OFFICIAL SOURCE — GENERAL PATHWAY'))
g['metadata'].update(name='ATLAS V22 — Professional Intelligence Platform',version='22.0',sourceNote='Historic and reviewed general pathways are not current vacancies. Dated vacancy records carry source status and check dates.')
p.write_text(json.dumps(g,ensure_ascii=False,separators=(',',':'))+'\n')
for name in ('atlas-data.js','atlas-data-v21.js'):
 (ROOT/name).write_text('/* Public graph; no candidate records. */\nwindow.ATLAS_V7_DATA = '+json.dumps(g,ensure_ascii=False,separators=(',',':'))+';\n')
stats=ROOT/'v13-stats.json';d=json.loads(stats.read_text());d.update(current=dict(Counter(n['type'] for n in g['nodes'])),objects=len(g['nodes']),edges=len(g['edges']));stats.write_text(json.dumps(d,indent=2)+'\n')
print(d['current'],d['objects'],d['edges'])
