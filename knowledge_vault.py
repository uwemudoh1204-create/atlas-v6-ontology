"""Private opt-in saved research and user-selected text notes. Never sent online."""
import json, re, sqlite3, secrets, threading, time, datetime as dt
from collections import OrderedDict
LOCK=threading.RLock()
PENDING=OrderedDict()
def stamp():return dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
def pending(query,answer,sources,provider):
    with LOCK:
        k=secrets.token_urlsafe(16)
        PENDING[k]={'query':str(query)[:4000],'answer':str(answer)[:15000],'sources':sources[:12],'provider':str(provider)[:100],'created_at':stamp(),'time':time.monotonic()}
        while len(PENDING)>24:PENDING.popitem(last=False)
        for old in list(PENDING):
            if time.monotonic()-PENDING[old]['time']>7200:del PENDING[old]
        return k
def init(cx):
    cx.execute('CREATE TABLE IF NOT EXISTS jarvis_knowledge (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, title TEXT NOT NULL, content TEXT NOT NULL, sources TEXT NOT NULL, created_at TEXT NOT NULL, provider TEXT NOT NULL)')
def save(cx,key):
    with LOCK:
        row=PENDING.get(str(key))
        if not row:raise ValueError('Research result is not available in this session. Search again first.')
        init(cx)
        existing=cx.execute('SELECT id FROM jarvis_knowledge WHERE kind=? AND title=? AND content=?',('research',row['query'],row['answer'])).fetchone()
        if existing:return int(existing[0])
        cur=cx.execute('INSERT INTO jarvis_knowledge (kind,title,content,sources,created_at,provider) VALUES (?,?,?,?,?,?)',('research',row['query'],row['answer'],json.dumps(row['sources'],ensure_ascii=False),row['created_at'],row['provider']))
        return cur.lastrowid
def import_text(cx,title,content):
    if not isinstance(title,str) or not isinstance(content,str) or not 1<=len(content.strip())<=45000:raise ValueError('Select a text document under 45,000 characters.')
    init(cx)
    title=title.split('/')[-1].split('\\')[-1][:180]
    cur=cx.execute('INSERT INTO jarvis_knowledge (kind,title,content,sources,created_at,provider) VALUES (?,?,?,?,?,?)',('note',title,content,'[]',stamp(),'User-imported local text'))
    return cur.lastrowid
def count(cx):
    init(cx);return cx.execute('SELECT COUNT(*) FROM jarvis_knowledge').fetchone()[0]
def query(cx,question):
    init(cx)
    terms={x.lower() for x in re.findall(r'[a-zA-Z0-9]{3,}',question) if x.lower() not in ('search','saved','research','recall','knowledge','for','about','notes','my','from','what','the','and')}
    rows=cx.execute('SELECT id,kind,title,content,sources,created_at,provider FROM jarvis_knowledge ORDER BY id DESC LIMIT 500').fetchall()
    matches=[]
    for id,kind,title,content,sources,created,provider in rows:
        text=(title+' '+content).lower()
        score=sum((3 if t in title.lower() else 0)+(1 if t in text else 0) for t in terms)
        if not terms or score:matches.append((score,id,{'id':id,'kind':kind,'title':title,'content':content[:2200],'sources':json.loads(sources),'created_at':created,'provider':provider}))
    return [x[2] for x in sorted(matches,key=lambda x:(x[0],x[1]),reverse=True)[:5]]
