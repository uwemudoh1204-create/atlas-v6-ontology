"""ATLAS local Ollama bridge. Fixed loopback endpoint; no API keys or web requests."""
from __future__ import annotations
import json, re, urllib.request, urllib.error
BASE='http://127.0.0.1:11434'
DEFAULT_MODEL='qwen2.5:1.5b-instruct-q4_K_M'
FAST_MODEL='qwen3:4b-instruct-2507-q4_K_M'
LITE_MODEL='qwen2.5:1.5b-instruct-q4_K_M'
def is_direct(model):return model in (FAST_MODEL,LITE_MODEL)
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**kw): return None
def local_opener():
    return urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
def validate_model(model):
    if not isinstance(model,str) or not re.fullmatch(r'[A-Za-z0-9_.-]+(?::[A-Za-z0-9_.-]+)?',model) or 'cloud' in model.lower():
        raise ValueError('Use an installed local Ollama model tag, not a cloud model.')
    return model
def json_request(path,body=None,timeout=3):
    if path not in ('/api/tags','/api/chat'):raise ValueError('Unknown local model endpoint')
    request=urllib.request.Request(BASE+path,data=None if body is None else json.dumps(body).encode(),headers={'Content-Type':'application/json'})
    return local_opener().open(request,timeout=timeout)
def status(model):
    try:
        model=validate_model(model)
        with json_request('/api/tags',timeout=2) as r: data=json.load(r)
        names={m.get('name') for m in data.get('models',[]) if isinstance(m,dict)}
        return {'ready':model in names,'service':True,'model':model,'detail':'Local model available' if model in names else 'Download the requested local model: '+model}
    except (OSError,ValueError,TypeError,urllib.error.URLError):
        return {'ready':False,'service':False,'model':model,'detail':'Ollama is not reachable on this computer. Start the local model launcher.'}
class FinalAnswerError(ValueError):
    """Model returned no safe, usable final answer."""
ANSWER_SCHEMA={'type':'object','properties':{'answer':{'type':'string','description':'Only the concise final answer addressed to the user.'}},'required':['answer'],'additionalProperties':False}
FINAL_STYLE=('Answer the user directly. Start with the answer, not an explanation of what you are doing. '
             'Do not repeat or paraphrase the question, narrate internal deliberation, talk to yourself, '
             'mention hidden reasoning, or explain the instruction/context format. '
             'Answer first, then add concrete useful detail appropriate to the chosen depth; avoid vague filler. '
             'Use supplied records only when relevant to the question.')
def looks_like_draft(answer):
    if re.match(r'^\s*\{\s*["\']answer["\']',answer,re.I):return True
    return bool(re.search(r'(?i)</?think\b|^\s*(?:okay[,.:!]\s*|alright[,.:!]\s*)?(?:the user (?:wants|asks|is asking)|the question (?:asks|is asking)|i (?:must|should) (?:answer|respond|think)|i need to (?:answer|respond|check|think|consider)|let me (?:think|analyse|analyze|check|break down)|let us (?:break down|think)|let\'s (?:break down|think)|first,? i need to)',answer))
def _validated_answer(raw):
    # Never transmit a draft, hidden thinking fields, JSON envelope or partial schema as chat text.
    try:
        obj=json.loads(raw)
    except (ValueError,TypeError) as exc:
        raise FinalAnswerError('The model did not finish a direct answer. Try a shorter question or choose Quick.') from exc
    answer=obj.get('answer') if isinstance(obj,dict) else None
    if not isinstance(answer,str) or not answer.strip():
        raise FinalAnswerError('The model did not supply a final answer. Try Quick and ask again.')
    answer=answer.strip()
    if looks_like_draft(answer):
        raise FinalAnswerError('The model returned a draft rather than an answer. Please try Quick or rephrase the question.')
    return answer

def _direct_sentence_chunks(events):
    """Yield checked final-answer phrases, never separate thinking fields."""
    pending='';done=False;emitted=False
    for event in events:
        if event.get('error'):raise ValueError('Local model reported an error; check the installed model.')
        msg=event.get('message') or {}
        content=msg.get('content')
        if isinstance(content,str) and content:
            pending+=content
            if looks_like_draft(pending):
                raise FinalAnswerError('The model returned commentary instead of an answer. Try a shorter question.')
            # Avoid treating a split <think> tag or unfinished self-talk opening as a sentence.
            # Wait for punctuation followed by whitespace/newline; then emit a validated sentence.
            while True:
                match=re.search(r'[.!?](?=\s|$)|\n\n',pending)
                if not match:break
                end=match.end()
                if end==len(pending) and not event.get('done'):break
                piece=pending[:end];pending=pending[end:]
                if not piece.strip():continue
                if looks_like_draft(piece):raise FinalAnswerError('Unexpected draft text.')
                emitted=True;yield piece
            # For pinned non-thinking models, let ordinary answer phrases appear
            # before a long sentence ends. Keep a tail so a fragmented tag is
            # never sent; hold known self-talk lead-ins until unambiguous.
            lead=pending.lstrip().lower()
            cautious=bool(re.match(r'^(?:okay|alright|the user|the question|let me|let us|let.s|i (?:must|should|need)|first)',lead))
            if len(pending)>=36 and not cautious and '<' not in pending:
                cut=pending.rfind(' ',0,len(pending)-12)
                if cut>14:
                    piece,pending=pending[:cut],pending[cut:]
                    if looks_like_draft(piece):raise FinalAnswerError('Unexpected draft text.')
                    emitted=True;yield piece
        if event.get('done') is True:done=True;break
    if not done:raise ValueError('Local model response ended unexpectedly.')
    if pending.strip():
        if looks_like_draft(pending):raise FinalAnswerError('Unexpected draft text.')
        emitted=True;yield pending
    if not emitted:raise FinalAnswerError('The model returned no final text.')

def stream(model,instruction,prompt,depth='balanced',json_mode=False):
    validate_model(model)
    direct=is_direct(model) and not json_mode
    if not json_mode:
        instruction=instruction+'\n'+FINAL_STYLE+('\nWrite only normal user-facing answer text.' if direct else '\nReturn a JSON object with precisely one string field named answer.')
        if model.startswith('qwen3') and model!=FAST_MODEL:
            instruction+='\n/no_think'
            prompt+='\n/no_think'
    budgets=({'quick':120,'balanced':320,'deep':700} if direct else {'quick':180,'balanced':360,'deep':850}) if not json_mode else {'quick':600,'balanced':1200,'deep':1800}
    body={'model':model,'messages':[{'role':'system','content':instruction},{'role':'user','content':prompt}],'stream':True,'options':{'temperature':0.4,'num_ctx':2048 if direct else 4096,'num_batch':128,'repeat_penalty':1.12,'repeat_last_n':128,'num_predict':budgets.get(depth,budgets['balanced'])},'keep_alive':'10m' if direct else '5m'}
    if model.startswith('qwen3') and model!=FAST_MODEL:body['think']=False
    if json_mode:body['format']='json'
    elif not direct:body['format']=ANSWER_SCHEMA
    with json_request('/api/chat',body,timeout=180) as r:
        if direct:
            yield from _direct_sentence_chunks(json.loads(raw) for raw in r if raw.strip())
            return
        done=False;chunks=[]
        for raw in r:
            if not raw.strip():continue
            event=json.loads(raw)
            if event.get('error'):raise ValueError('Local model reported an error; check that the selected model is installed.')
            message=event.get('message') or {}
            content=message.get('content')
            if isinstance(content,str) and content:chunks.append(content)
            if event.get('done') is True:done=True;break
        if not done:raise ValueError('Local model response ended unexpectedly.')
    joined=''.join(chunks)
    if json_mode:
        yield joined
    else:
        yield _validated_answer(joined)
def complete(model,instruction,prompt,depth='balanced',json_mode=False):
    return ''.join(stream(model,instruction,prompt,depth,json_mode))
