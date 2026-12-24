"""Rebuild the dated opportunity graph and matching browser payloads. Idempotent."""
from collections import Counter
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
REG=ROOT/'data/opportunity_register.json'
DATA=ROOT/'data/ontology_public.json'
reg=json.loads(REG.read_text()); graph=json.loads(DATA.read_text())
# Replace only V21-generated records on subsequent runs; retain original source snapshots.
graph['nodes']=[n for n in graph['nodes'] if not n['id'].startswith(('programme:v21-','evidence:v21-'))]
valid={n['id'] for n in graph['nodes']};graph['edges']=[e for e in graph['edges'] if e['from'] in valid and e['to'] in valid]
assert len({r['id'] for r in reg})==len(reg)
for r in reg:
 assert r['employerId'] in valid and r['url'].startswith('https://')
 pid='programme:v21-'+r['id']; eid='evidence:v21-'+r['id'];r['programmeId']=pid
 label='CLOSED AS CHECKED' if r['status']=='closed' else 'ADVERTISED AS CHECKED — RECHECK EMPLOYER'
 attrs={'route':r['route'],'level':r['level'],'status':label,'cycle':'2027','location':r['location'],'salary':r['salary'],'deadline':r['deadline'] or 'Not verified','deadlineTime':r['deadlineTime'] or 'Not published','start':r['start'] or 'Not verified','requirements':r['requirements'],'sourceChecked':r['checked'],'verification':r['verification'],'notes':r['notes'],'url':r['url']}
 graph['nodes'] += [dict(id=pid,type='Programme',label=r['employer']+' — '+r['title'],attrs=attrs,trust='DATED EMPLOYER ADVERT / OFFICIAL SOURCE'),dict(id=eid,type='Evidence',label=r['employer']+' — '+r['title']+' source',attrs={'url':r['url'],'checked':r['checked'],'verification':r['verification'],'status':label},trust='EMPLOYER OR GOVERNMENT SOURCE REVIEWED')]
 for a,b,t in [(r['employerId'],pid,'HAS_PATHWAY'),(pid,eid,'SUPPORTED_BY')]:graph['edges'].append(dict(id=f'{a}|{t}|{b}',**{'from':a,'to':b},type=t,trust='DATED OFFICIAL SOURCE'))
 # The company record retains its historical trust/status; link to current dated evidence instead.
graph['metadata'].update(name='ATLAS V21 — Evidence Intelligence',version='21.0',catalogueAsOf='2026-12-23',status='Historical pathway snapshots plus separately dated official opportunity records; not a live feed',sourceNote='Research targets and pathways are not current vacancies. Opportunity records carry explicit verification dates and source status.')
DATA.write_text(json.dumps(graph,ensure_ascii=False,separators=(',',':'))+'\n')
for name in ('atlas-data.js','atlas-data-v21.js'):
 (ROOT/name).write_text('/* Public graph; no candidate records. */\nwindow.ATLAS_V7_DATA = '+json.dumps(graph,ensure_ascii=False,separators=(',',':'))+';\n')
REG.write_text(json.dumps(reg,ensure_ascii=False,indent=2)+'\n')
(ROOT/'opportunities-data-v21.js').write_text('/* Dated official-source opportunity records; not a live feed. */\nwindow.ATLAS_OPPORTUNITIES = '+json.dumps(reg,ensure_ascii=False,separators=(',',':'))+';\n')
counts=Counter(n['type'] for n in graph['nodes']);p=ROOT/'v13-stats.json';stats=json.loads(p.read_text());stats.update(current=dict(counts),objects=len(graph['nodes']),edges=len(graph['edges']),dated_opportunities=len(reg));p.write_text(json.dumps(stats,indent=2)+'\n')
print(dict(counts),len(graph['nodes']),len(graph['edges']))
