"""Durable local conversation ledger. User-provided facts are opt-in;
only relevant session turns enter local chat. No web provider receives
the private vault or saved personal facts automatically.
"""
from __future__ import annotations
import json,re,secrets,sqlite3,datetime as dt
from conversation_router import words
def now():return dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
def init(cx):
    cx.execute('CREATE TABLE IF NOT EXISTS jarvis_sessions (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, title TEXT NOT NULL DEFAULT "")')
    cx.execute('CREATE TABLE IF NOT EXISTS jarvis_memory_state (key TEXT PRIMARY KEY, value TEXT NOT NULL)')
    cx.execute('CREATE TABLE IF NOT EXISTS jarvis_turns (id INTEGER PRIMARY KEY AUTOINCREMENT, session TEXT NOT NULL, question TEXT NOT NULL, answer TEXT NOT NULL, provider TEXT NOT NULL, sources TEXT NOT NULL, public_research INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, case_id INTEGER, legacy_id INTEGER UNIQUE)')
    cx.execute('CREATE INDEX IF NOT EXISTS jarvis_turns_session_idx ON jarvis_turns(session,id DESC)')
    cx.execute('CREATE TABLE IF NOT EXISTS jarvis_saved_memory (id INTEGER PRIMARY KEY AUTOINCREMENT, fact TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL)')
    # One-time migration of old generic model audit rows, preserving data in the original table.
    if not cx.execute("SELECT 1 FROM jarvis_memory_state WHERE key='legacy_migrated'").fetchone():
        if cx.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='conversations'").fetchone():
            rows=cx.execute('SELECT id,session,prompt,answer,created_at FROM conversations ORDER BY id DESC LIMIT 2000').fetchall()
            for id,session,prompt,answer,created in reversed(rows):
                if not isinstance(prompt,str) or not isinstance(answer,str) or not 1<=len(str(session))<=80:continue
                cx.execute('INSERT OR IGNORE INTO jarvis_sessions(id,created_at,title) VALUES (?,?,?)',(str(session),str(created),prompt[:80]))
                cx.execute('INSERT OR IGNORE INTO jarvis_turns(session,question,answer,provider,sources,public_research,created_at,legacy_id) VALUES (?,?,?,?,?,?,?,?)',(str(session),prompt[:4000],answer[:15000],'Earlier ATLAS conversation','[]',0,str(created),id))
        cx.execute("INSERT OR IGNORE INTO jarvis_memory_state VALUES ('legacy_migrated','1')")
def new_session(cx):
    init(cx);sid=secrets.token_urlsafe(18);cx.execute('INSERT INTO jarvis_sessions(id,created_at,title) VALUES (?,?,?)',(sid,now(),'New conversation'))
    cx.execute("INSERT OR REPLACE INTO jarvis_memory_state VALUES ('active_session',?)",(sid,));return sid
def active_session(cx):
    init(cx)
    r=cx.execute("SELECT value FROM jarvis_memory_state WHERE key='active_session'").fetchone()
    if r:return r[0]
    r=cx.execute('SELECT session FROM jarvis_turns ORDER BY id DESC LIMIT 1').fetchone()
    if r:
        cx.execute("INSERT OR REPLACE INTO jarvis_memory_state VALUES ('active_session',?)",(r[0],));return r[0]
    return new_session(cx)
def append_turn(cx,sid,question,answer,provider,sources,public_research=False,case_id=None):
    init(cx)
    sid=str(sid)[:80] or 'default'
    question=str(question).strip()[:4000];answer=str(answer).strip()[:15000]
    if not question or not answer:return None
    cx.execute('INSERT OR IGNORE INTO jarvis_sessions(id,created_at,title) VALUES (?,?,?)',(sid,now(),question[:100]))
    if sid==active_session(cx):
        cx.execute("UPDATE jarvis_sessions SET title=? WHERE id=? AND title='New conversation'",(question[:100],sid))
    clean=[{'url':str(s.get('url',''))[:2000],'title':str(s.get('title',''))[:180],'provider':str(s.get('provider',''))[:80]} for s in sources[:15] if isinstance(s,dict) and str(s.get('url','')).startswith('https://')]
    cur=cx.execute('INSERT INTO jarvis_turns(session,question,answer,provider,sources,public_research,created_at,case_id) VALUES (?,?,?,?,?,?,?,?)',(sid,question,answer,str(provider)[:160],json.dumps(clean,ensure_ascii=False),int(bool(public_research)),now(),case_id))
    return cur.lastrowid
def _record(row):
    return {'id':row[0],'session':row[1],'question':row[2],'answer':row[3],'provider':row[4],'sources':json.loads(row[5]),'public_research':bool(row[6]),'created_at':row[7],'case_id':row[8]}
def turns(cx,sid,limit=80):
    init(cx);limit=max(1,min(100,int(limit)))
    return [_record(row) for row in reversed(cx.execute('SELECT id,session,question,answer,provider,sources,public_research,created_at,case_id FROM jarvis_turns WHERE session=? ORDER BY id DESC LIMIT ?',(sid,limit)).fetchall())]
def history_messages(records):
    out=[]
    for r in records:
        out.append({'role':'user','content':r['question']})
        out.append({'role':'assistant','content':r['answer']})
    return out
def merge_history(records,browser):
    stored=history_messages(records)
    # The durable database is authoritative once it has a matching session.
    # A prior browser-only suffix supplies disconnected-mode conversation.
    if not stored:return [x for x in browser[-40:] if isinstance(x,dict) and x.get('role') in ('user','assistant') and isinstance(x.get('content'),str)]
    valid=[x for x in browser[-40:] if isinstance(x,dict) and x.get('role') in ('user','assistant') and isinstance(x.get('content'),str)]
    if valid:
        last=stored[-1];idx=next((i for i in range(len(valid)-1,-1,-1) if valid[i].get('role')==last['role'] and valid[i]['content']==last['content']),-1)
        if idx>=0:stored.extend(valid[idx+1:])
    return stored[-160:]
def recall(cx,query,session=None,limit=4):
    init(cx);terms=words(query)-{'discuss','discussed','remember','remembered','conversation','conversations','chat','chats','earlier','previous','last','said','recall','asked','know'}
    base='SELECT id,session,question,answer,provider,sources,public_research,created_at,case_id FROM jarvis_turns'
    rows=cx.execute(base+(' WHERE session=?' if session else '')+' ORDER BY id DESC LIMIT 400',(session,) if session else ()).fetchall()
    scored=[]
    for row in rows:
        r=_record(row)
        qwords=words(r['question']);awords=words(r['answer'])
        score=3*len(qwords&terms)+len(awords&terms)
        if score or not terms:scored.append((score,r['id'],r))
    return [x[2] for x in sorted(scored,key=lambda v:(v[0],v[1]),reverse=True)[:limit]]
def save_fact(cx,fact):
    init(cx);fact=' '.join(str(fact).split())[:500]
    if not fact:raise ValueError('Tell me the fact you want remembered.')
    cx.execute('INSERT OR IGNORE INTO jarvis_saved_memory(fact,created_at) VALUES (?,?)',(fact,now()));return fact
def facts(cx,query=None):
    init(cx);rows=cx.execute('SELECT id,fact,created_at FROM jarvis_saved_memory ORDER BY id DESC LIMIT 100').fetchall()
    if query is None:return [dict(id=x[0],fact=x[1],created_at=x[2]) for x in rows]
    terms=words(query);personal=bool(re.search(r'\b(my|me|i|mine)\b',query,re.I));scored=[]
    for id,fact,created in rows:
        score=len(words(fact)&terms)
        if score or personal:scored.append((score,id,{'id':id,'fact':fact,'created_at':created}))
    return [v[2] for v in sorted(scored,key=lambda x:(x[0],x[1]),reverse=True)[:4]]
def forget(cx,text):
    init(cx);text=str(text).strip()
    if not text:raise ValueError('Specify exactly which saved fact to forget.')
    if text.lower() in ('all saved memories','all saved memory','all saved facts'):
        n=cx.execute('DELETE FROM jarvis_saved_memory').rowcount;return n
    n=cx.execute('DELETE FROM jarvis_saved_memory WHERE lower(fact)=lower(?)',(text,)).rowcount
    return n
def snapshot(cx):
    sid=active_session(cx);entries=turns(cx,sid,24)
    total=cx.execute('SELECT COUNT(*) FROM jarvis_turns WHERE session=?',(sid,)).fetchone()[0]
    saved=cx.execute('SELECT COUNT(*) FROM jarvis_saved_memory').fetchone()[0]
    return {'session_id':sid,'turns':entries,'turn_count':total,'saved_facts':saved}
