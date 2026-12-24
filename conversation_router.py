"""Scope retrieval and conversation history to the question actually asked."""
import re
STOP={'what','where','when','which','would','could','should','about','please','tell','have','does','with','this','that','their','there','from','your','they','them','these','those','into','some','more','much','very','search','research','find','latest','current','today','information','answer','know','like','jarvis','explain','give','company','companies','firm','firms','services','industry','industries','consulting','construction','engineering','london','work','working','business','limited','group','inc','ltd','plc'}
def words(t):
    return {w for w in re.findall(r'[a-z0-9]{3,}',str(t).lower()) if w not in STOP}
def is_followup(q):
    q=str(q).strip().lower()
    # Explicit references or elliptical requests are continuity signals.
    if re.search(r'^(?:and\b|also\b|what about\b|how about\b|continue\b|go on\b|expand\b|elaborate\b|summari[sz]e\b|tell me more\b|why\??$|how so\??$|same\b)',q):return True
    if re.search(r'\b(?:that one|those ones|this company|that company|this firm|that firm|their (?:office|salary|programme|deadline|role|website|career|requirements)|its (?:office|salary|programme|deadline|role|website|career|requirements)|your last (?:answer|response)|previous question|you just said|what did i (?:ask|say)|earlier (?:question|answer)|the (?:first|second|third|last) (?:one|option|company|person|source|example))\b',q):return True
    if re.search(r'\b(?:it|they|them|he|she|his|her|their|its|that|those|these)\b',q) and re.match(r'^(?:who|when|where|what|why|how|is|are|was|were|does|do|did|can|could|would|should|will|has|have|tell|explain|search|find)\b',q):
        # "What is it like to study medicine?" is a standalone topic.
        if not re.match(r'^what is it like to\b',q):return True
    if re.fullmatch(r'(?:what (?:is|are) (?:the )?)?(?:salary|pay|deadline|requirements|entry requirements|cost|location|founder|ceo|next steps|sources|price|risks|benefits)(?:\s*\?)?',q):return True
    return False
def related(q,previous):
    a,b=words(q),words(previous)
    return bool(a and b and (len(a&b)>=2 or (len(a&b)==1 and (len(a)<=3 or len(b)<=3))))
def pairs(history):
    valid=[{'role':i.get('role'),'content':str(i.get('content',''))[:3000]} for i in history[-160:] if isinstance(i,dict) and i.get('role') in ('user','assistant') and i.get('content')]
    out=[]
    for item in valid:
        if item['role']=='user':out.append([item])
        elif out and len(out[-1])==1:out[-1].append(item)
    return [x for x in out if len(x)==2]
def scoped_history(q,history):
    p=pairs(history)
    if not p:return []
    follow=is_followup(q);chosen=set()
    if follow:
        # Follow-up needs the immediately preceding conversation chain.
        chosen.update(range(max(0,len(p)-3),len(p)))
    for i,row in enumerate(p):
        if related(q,row[0]['content']):chosen.add(i)
    if not chosen:return []
    # Prefer recent chain plus up to two topic-matched older exchanges.
    selected=sorted(chosen)[-5:]
    return [x for i in selected for x in p[i]]
def format_context(history,budget=1600):
    p=pairs(history)
    chunks=[];used=0
    for i,row in enumerate(reversed(p)):
        cap=850 if i==0 else 300
        text='Previous user: '+row[0]['content'][:240]+'\nPrevious answer: '+row[1]['content'][:cap]
        if used+len(text)>budget:
            text=text[:max(0,budget-used)]
        if len(text)>60:chunks.append(text);used+=len(text)+2
        if used>=budget:break
    return '\n\n'.join(reversed(chunks))
def scope_target(prompt,target,object_id,origin=''):
    if origin!='avatar':return target,object_id
    label=' '.join(re.findall(r'[a-z0-9]+',str(target).lower()))
    q=' '.join(re.findall(r'[a-z0-9]+',str(prompt).lower()))
    if target and (label and label in q or is_followup(q)):return target,object_id
    if re.search(r'\b(?:this company|this firm|selected company|selected firm)\b',q):return '',object_id
    return '',''
def employer_match(prompt,label):
    q=' '+' '.join(re.findall(r'[a-z0-9]+',str(prompt).lower()))+' '
    name=' '.join(re.findall(r'[a-z0-9]+',str(label).lower()))
    if name=='palantir technologies':return ' palantir ' in q
    if name=='quantem':return ' quantem ' in q
    if not name or len(name)<5:return False
    # Generic industry words alone must never pick a random employer.
    return bool(words(name) and ' '+name+' ' in q)
def has_standalone_question(prompt):
    return not is_followup(prompt)
