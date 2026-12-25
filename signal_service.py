"""Source-bound market signals, local captures, and case promotion.
Curated signals are public; captured research and decisions remain in the local database.
"""
from __future__ import annotations
import datetime as dt,json,re,secrets,sqlite3
from pathlib import Path
from urllib.parse import urlsplit
import commercial_cases as cases
ROOT=Path(__file__).resolve().parent
PUBLIC=tuple(json.loads((ROOT/'data'/'signal_register.json').read_text(encoding='utf-8'))['signals'])
BY_ID={r['id']:r for r in PUBLIC}
def now():return dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
def clean(v,n=2000):return str(v or '').strip()[:n]
def init(cx):
    cx.execute('CREATE TABLE IF NOT EXISTS signal_captures (id TEXT PRIMARY KEY, record TEXT NOT NULL, research_ref TEXT UNIQUE, updated_at TEXT NOT NULL)')
    cx.execute('CREATE TABLE IF NOT EXISTS signal_case_links (signal_id TEXT PRIMARY KEY, case_id INTEGER NOT NULL)')
def get(cx,id):
    init(cx);id=clean(id,100)
    if id in BY_ID:return dict(BY_ID[id])
    row=cx.execute('SELECT record FROM signal_captures WHERE id=?',(id,)).fetchone()
    if not row:raise ValueError('Unknown signal.')
    return json.loads(row[0])
def private_list(cx):
    init(cx);return [json.loads(x[0]) for x in cx.execute('SELECT record FROM signal_captures ORDER BY updated_at DESC LIMIT 150').fetchall()]
def source(s):
    if not isinstance(s,dict):return None
    try:
        u=urlsplit(clean(s.get('url'),2500))
        if u.scheme!='https' or not u.hostname or u.username or u.password:return None
    except ValueError:return None
    return {'title':clean(s.get('title'),180) or u.hostname,'url':u.geturl(),'provider':clean(s.get('provider'),100) or 'Source captured from research'}
def capture(cx,record,ref):
    init(cx)
    found=cx.execute('SELECT id FROM signal_captures WHERE research_ref=?',(clean(ref,150),)).fetchone()
    if found:return get(cx,found[0])
    links=[s for s in (source(x) for x in record.get('sources',[])[:12]) if s]
    if not links:raise ValueError('A signal needs at least one source from a completed public search.')
    stamp=now();id='local-'+secrets.token_hex(9)
    row={'id':id,'title':clean(record.get('query'),180) or 'New public research','date':stamp[:10],'checked':'Not independently verified','sector':'Unclassified','region':'Not established','status':'UNREVIEWED CAPTURE','fact':clean(record.get('answer'),6000),'sources':links,'actors':[],'leads':[],'uncertainty':'Search-provider summary: check the original sources and event date before treating claims as established facts.','action':'Open the original sources, identify the development and document an opportunity hypothesis.','trigger':'Not established','origin':'Private / search result captured, not independently verified'}
    cx.execute('INSERT INTO signal_captures VALUES (?,?,?,?)',(id,json.dumps(row,ensure_ascii=False),clean(ref,150),stamp))
    return row
def update(cx,id,data):
    id=clean(id,100)
    if id in BY_ID:raise ValueError('Public editorial signals are read-only. Open a case to add your interpretation.')
    row=get(cx,id)
    for k,n in [('title',180),('sector',100),('region',100),('fact',6000),('uncertainty',2000),('action',2000),('trigger',400)]:
        if k in data:row[k]=clean(data[k],n)
    if not row['title'] or not row['fact']:raise ValueError('A signal needs a title and observed development.')
    if 'date' in data:
        try:row['date']=dt.date.fromisoformat(clean(data['date'],10)).isoformat()
        except ValueError:raise ValueError('Enter a valid date or retain capture date.')
    if 'leads'in data:
        leads=[]
        if not isinstance(data['leads'],list):raise ValueError('Leads must be a list.')
        for l in data['leads'][:6]:
            if not isinstance(l,dict):continue
            title=clean(l.get('title'),180);mechanism=clean(l.get('mechanism'),900);validate=clean(l.get('validate'),900)
            if not title and not mechanism and not validate:continue
            if not title or not mechanism or not validate:raise ValueError('Each hypothesis needs a title, mechanism and validation step.')
            kind=clean(l.get('type'),50)
            if kind not in ('Business','Career','Research'):kind='Research'
            leads.append({'type':kind,'title':title,'mechanism':mechanism,'validate':validate})
        row['leads']=leads
    # Review is explicitly user's review, never an automatic verification claim.
    if data.get('reviewed') is True:
        row['status']='USER REVIEWED';row['checked']='User reviewed '+now()[:10];row['origin']='Private / user-reviewed source capture'
    elif data.get('reviewed') is False:
        row['status']='UNREVIEWED CAPTURE';row['checked']='Not independently verified';row['origin']='Private / search result captured, not independently verified'
    cx.execute('UPDATE signal_captures SET record=?,updated_at=? WHERE id=?',(json.dumps(row,ensure_ascii=False),now(),id))
    return row
def promote(cx,id,valid_entity_ids,chosen_entity='',lead_index=None):
    row=get(cx,id)
    if row['status']=='UNREVIEWED CAPTURE':raise ValueError('Review the original sources and mark the capture user-reviewed before creating a decision case.')
    # A signal can be tracked as a whole or as one specific lead. Repeated promotion reopens same case.
    lead=None;case_key=row['id']
    if lead_index is not None:
        try:idx=int(lead_index)
        except (TypeError,ValueError):raise ValueError('Choose a valid lead.')
        if not 0<=idx<len(row['leads']):raise ValueError('Choose a valid lead.')
        lead=row['leads'][idx];case_key+=':lead:'+str(idx)
    linked=cx.execute('SELECT case_id FROM signal_case_links WHERE signal_id=?',(case_key,)).fetchone()
    if linked:cases.set_active(cx,linked[0]);return cases.get(cx,linked[0])
    allowed={a['entity_id'] for a in row['actors'] if a.get('entity_id') and a['entity_id'] in valid_entity_ids}
    entity=clean(chosen_entity,100)
    if entity and entity not in allowed:raise ValueError('Select a documented ontology link from this signal.')
    if not entity:entity=next((a['entity_id'] for a in row['actors'] if a.get('entity_id') in allowed),'')
    objective=('Is the following opportunity supported by evidence, and what should I do next? '+lead['title'] if lead else 'Which potential opportunities are supported by further evidence, and what should I do next?')
    cid=cases.create(cx,{'title':(lead['title'] if lead else row['title'])[:160],'subject':row['title'],'objective':objective,'entity_id':entity,'sector':row['sector'],'region':row['region']},valid_entity_ids)
    leads=[lead] if lead else row['leads']
    interpretation='\n\n'.join(l['type']+' hypothesis: '+l['title']+' — '+l['mechanism']+'\nValidate: '+l['validate'] for l in leads) or 'No opportunity hypothesis recorded yet.'
    cases.update(cx,cid,{'known':'Signal status: '+row['status']+' | '+row['date']+'\n'+row['fact'],'implication':interpretation,'uncertainty':row['uncertainty'],'action':lead['validate'] if lead else row['action'],'stage':'Evidence review'},valid_entity_ids)
    for i,src in enumerate(row['sources']):cases.attach(cx,cid,src['title'],row['fact'],row['origin'],[src],row['id']+':source:'+str(i),row['date']+'T00:00:00+00:00')
    cx.execute('INSERT INTO signal_case_links VALUES (?,?)',(case_key,cid))
    return cases.get(cx,cid)
def brief(row):
    return row['title']+'\nStatus: '+row['status']+' / '+row['date']+'\nObserved development: '+row['fact']+'\n\n'+ '\n\n'.join('Hypothesis ('+l['type']+'): '+l['title']+'\nMechanism: '+l['mechanism']+'\nValidate: '+l['validate'] for l in row['leads'])+'\n\nUncertainty: '+row['uncertainty']+'\nNext action: '+row['action']+'\nWatch for: '+row['trigger']
