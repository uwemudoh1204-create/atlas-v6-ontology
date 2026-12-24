"""Decision-oriented private case records; known source claims versus interpretation.
No automated external activity. Cases link to actual public ontology employer IDs.
"""
import datetime as dt,json,sqlite3,re
from urllib.parse import urlsplit
FIELDS=('title','subject','objective','entity_id','sector','region','stage','known','implication','uncertainty','decision','action','due')
STAGES=('Investigating','Evidence review','Decision ready','Action planned','Closed')
def now():return dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
def init(cx):
    cx.execute('CREATE TABLE IF NOT EXISTS atlas_cases (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, subject TEXT NOT NULL, objective TEXT NOT NULL, entity_id TEXT NOT NULL, sector TEXT NOT NULL, region TEXT NOT NULL, stage TEXT NOT NULL, known TEXT NOT NULL, implication TEXT NOT NULL, uncertainty TEXT NOT NULL, decision TEXT NOT NULL, action TEXT NOT NULL, due TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, template_key TEXT UNIQUE)')
    cx.execute('CREATE TABLE IF NOT EXISTS atlas_case_evidence (id INTEGER PRIMARY KEY AUTOINCREMENT, case_id INTEGER NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL, provider TEXT NOT NULL, sources TEXT NOT NULL, created_at TEXT NOT NULL, ref TEXT UNIQUE)')
    cx.execute('CREATE TABLE IF NOT EXISTS atlas_case_state (key TEXT PRIMARY KEY, value TEXT NOT NULL)')
    cx.execute('CREATE INDEX IF NOT EXISTS atlas_case_evidence_case ON atlas_case_evidence(case_id,id DESC)')
def _text(v,maximum=3000):return str(v or '').strip()[:maximum]
def _source(s):
    if not isinstance(s,dict):return None
    try:
        u=urlsplit(str(s.get('url','')))
        if u.scheme!='https' or not u.hostname or u.username or u.password:return None
    except ValueError:return None
    return {'url':str(s['url'])[:2500],'title':_text(s.get('title'),180),'provider':_text(s.get('provider'),120)}
def _case(row):
    return {'id':row[0],**{k:row[i+1] for i,k in enumerate(FIELDS)},'created_at':row[14],'updated_at':row[15]}
def create(cx,data,valid_entity_ids):
    init(cx)
    title=_text(data.get('title'),160)
    subject=_text(data.get('subject'),200) or title
    objective=_text(data.get('objective'),800)
    if not title or not objective:raise ValueError('A case needs a title and a decision question.')
    entity=_text(data.get('entity_id'),100)
    if entity and entity not in valid_entity_ids:raise ValueError('Linked ontology object is not in ATLAS.')
    v=[title,subject,objective,entity,_text(data.get('sector'),100),_text(data.get('region'),100),'Investigating','','','','','','',now(),now(),None]
    cur=cx.execute('INSERT INTO atlas_cases ('+','.join(FIELDS)+',created_at,updated_at,template_key) VALUES ('+','.join('?' for _ in v)+')',v)
    cid=cur.lastrowid;set_active(cx,cid);return cid
def set_active(cx,cid):
    init(cx);cid=int(cid)
    if not cx.execute('SELECT 1 FROM atlas_cases WHERE id=?',(cid,)).fetchone():raise ValueError('Unknown case.')
    cx.execute("INSERT OR REPLACE INTO atlas_case_state VALUES ('active_case',?)",(str(cid),));return cid
def active(cx):
    init(cx);r=cx.execute("SELECT value FROM atlas_case_state WHERE key='active_case'").fetchone();return int(r[0]) if r else None
def get(cx,cid):
    init(cx);r=cx.execute('SELECT id,'+','.join(FIELDS)+',created_at,updated_at FROM atlas_cases WHERE id=?',(int(cid),)).fetchone()
    if not r:raise ValueError('Unknown case.')
    row=_case(r)
    row['evidence']=[{'id':e[0],'title':e[1],'summary':e[2],'provider':e[3],'sources':json.loads(e[4]),'created_at':e[5]} for e in cx.execute('SELECT id,title,summary,provider,sources,created_at FROM atlas_case_evidence WHERE case_id=? ORDER BY id DESC LIMIT 60',(int(cid),)).fetchall()]
    return row
def list_cases(cx):
    init(cx)
    rows=cx.execute('SELECT id,title,subject,objective,entity_id,sector,region,stage,updated_at FROM atlas_cases ORDER BY updated_at DESC,id DESC LIMIT 200').fetchall()
    return [{'id':r[0],'title':r[1],'subject':r[2],'objective':r[3],'entity_id':r[4],'sector':r[5],'region':r[6],'stage':r[7],'updated_at':r[8],'evidence_count':cx.execute('SELECT COUNT(*) FROM atlas_case_evidence WHERE case_id=?',(r[0],)).fetchone()[0]} for r in rows]
def update(cx,cid,data,valid_entity_ids):
    init(cx);get(cx,cid)
    vals={}
    for k in FIELDS:
        if k not in data:continue
        v=_text(data[k],160 if k in ('title','sector','region','entity_id') else 200 if k=='subject' else 3000)
        if k in ('title','objective') and not v:raise ValueError('Title and decision question cannot be empty.')
        if k=='entity_id' and v and v not in valid_entity_ids:raise ValueError('Link an existing ontology object.')
        if k=='stage' and v not in STAGES:raise ValueError('Invalid commercial stage.')
        if k=='due' and v and not re.fullmatch(r'\d{4}-\d{2}-\d{2}',v):raise ValueError('Due date must be YYYY-MM-DD.')
        vals[k]=v
    if vals:
        vals['updated_at']=now()
        cx.execute('UPDATE atlas_cases SET '+','.join(k+'=?' for k in vals)+' WHERE id=?',[*vals.values(),int(cid)])
    return get(cx,cid)
def attach(cx,cid,title,summary,provider,sources,ref=None,created=None):
    init(cx);get(cx,cid)
    clean=[x for x in (_source(s) for s in sources[:12]) if x]
    if not clean:raise ValueError('Attach research that has traceable public sources.')
    # refs are namespaced to each case so evidence can be reused across cases.
    ref=(str(cid)+':'+str(ref)) if ref else None
    if ref:
        old=cx.execute('SELECT id FROM atlas_case_evidence WHERE ref=?',(ref,)).fetchone()
        if old:return old[0]
    c=cx.execute('INSERT INTO atlas_case_evidence(case_id,title,summary,provider,sources,created_at,ref) VALUES (?,?,?,?,?,?,?)',(int(cid),_text(title,220),_text(summary,15000),_text(provider,160),json.dumps(clean,ensure_ascii=False),created or now(),ref))
    cx.execute('UPDATE atlas_cases SET updated_at=? WHERE id=?',(now(),cid));return c.lastrowid
def example(cx,valid_entity_ids):
    init(cx);existing=cx.execute("SELECT id FROM atlas_cases WHERE template_key='ark-union-2026-12-24'").fetchone()
    if existing:set_active(cx,existing[0]);return existing[0]
    cid=create(cx,{'title':'Data centres | Ark Union Park','subject':'Ark Project Union data centre campus and Ridge and Partners','objective':'What does the project tell a client-side quantity surveyor about commercially important packages, programme and procurement risks?','entity_id':'employer:F0469' if 'employer:F0469' in valid_entity_ids else '','sector':'Data centres','region':'Hayes, Greater London'},valid_entity_ids)
    known='Ridge reports managing cost, project delivery and CDM design leadership at Ark’s London campus. Its case study describes NEC4 contracts, phased cost planning, a 150MVA power connection and 15% savings on the electrical package. Building 1 was completed in 2024; the stated Building 2 target was Q3 2026, not confirmation of current completion. A Hillingdon planning condition entry refers to permission for a campus extension (14 August 2026).'
    implication='A QS should separate base-build, specialist electrical/MEP and power infrastructure packages, model procurement lead times and programme impacts, and test whether modular methods offset premiums. The reported 15% electrical saving is package-specific, not a project-wide return.'
    uncertainty='No overall contract value, capex actually spent, current Building 2 status, final account, or current recruitment demand established by these sources. The planning entry is not evidence that the extension has been built.'
    decision='Example working conclusion: investigate data-centre cost management as a specialism; do not infer employer hiring or confirmed spend from a project case study.'
    action='Read the original Ridge and planning sources; compare the power and procurement risk with another data-centre project, and identify transferable QS skills.'
    update(cx,cid,{'stage':'Evidence review','known':known,'implication':implication,'uncertainty':uncertainty,'decision':decision,'action':action},valid_entity_ids)
    cx.execute("UPDATE atlas_cases SET template_key='ark-union-2026-12-24' WHERE id=?",(cid,))
    attach(cx,cid,'Ridge | Ark campus case study','The consultancy describes cost planning and managing NEC4 arrangements; electrical value engineering amounted to 15% for that package. The completion dates and savings are source-reported, not independently audited.','Consultancy primary case study',[{'title':'Ridge: Ark Project Union Data Centre Campus','url':'https://ridge.co.uk/projects/ark-data-centre-union-park/','provider':'Primary source checked 24 Dec 2026'}],'ridge-case-study','2026-12-24T19:06:00+00:00')
    attach(cx,cid,'Hillingdon | extension planning record','The Hillingdon condition discharge listing references permission 75111/APP/2025/739 dated 14 August 2026 for extending Union Park. This establishes a planning reference, not expenditure or project completion.','Official planning index',[{'title':'Hillingdon planning: 75111/APP/2026/2622','url':'https://planning.hillingdon.gov.uk/OcellaWeb/planningDetails?from=planningSearch&reference=75111%2FAPP%2F2026%2F2622','provider':'Official public record checked 24 Dec 2026'}],'hillingdon-condition','2026-12-24T19:06:00+00:00')
    return cid
def brief(case):
    parts=[case['title'],'Decision question: '+case['objective'],'Stage: '+case['stage'],'Evidence records: '+str(len(case.get('evidence',[])))]
    for k,label in [('known','Source-backed findings'),('implication','Commercial interpretation'),('uncertainty','Uncertainty / gaps'),('decision','Working decision'),('action','Next action')]:
        parts.append(label+': '+(case.get(k) or 'Not yet recorded.'))
    if case.get('due'):parts.append('Action due: '+case['due'])
    return '\n\n'.join(parts)
