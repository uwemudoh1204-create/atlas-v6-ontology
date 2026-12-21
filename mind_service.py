"""ATLAS V10 user-triggered source-led company discovery.

Public Wikidata entity search, with optional Brave Search API (server-side key).
This is not an autonomous crawler. No retrieved claim is auto-approved as verified ontology data.
"""
from __future__ import annotations
import datetime as dt
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

WIKIDATA='https://www.wikidata.org/w/api.php'
BRAVE='https://api.search.brave.com/res/v1/web/search'


def _get_json(url: str, headers=None, limit=2500000):
    req=urllib.request.Request(url,headers=headers or {'User-Agent':'ATLASMindResearch/10.0 (user-triggered entity lookup; no automated harvesting)', 'Accept':'application/json'})
    with urllib.request.urlopen(req,timeout=11) as f:
        raw=f.read(limit+1)
        if len(raw)>limit:raise ValueError('Source API response too large')
        return json.loads(raw.decode('utf-8'))


def _wiki(action,**params):
    data={'action':action,'format':'json','language':'en',**params}
    return _get_json(WIKIDATA+'?'+urllib.parse.urlencode(data))


def _claim(entity,prop):
    for item in entity.get('claims',{}).get(prop,[]):
        try:return item['mainsnak']['datavalue']['value']
        except (KeyError,TypeError):pass
    return None


def _qid(val):
    return val.get('id') if isinstance(val,dict) and re.fullmatch(r'Q\d+',str(val.get('id',''))) else None


def _canonical(val):
    return re.sub(r'[^a-z0-9]','',re.sub(r'\b(group|ltd|limited|inc|plc|llc|co)\b','',str(val).lower()))


def _commons(val):
    if not isinstance(val,str) or not val or len(val)>200:return ''
    return 'https://commons.wikimedia.org/wiki/Special:FilePath/'+urllib.parse.quote(val.replace(' ','_'),safe='')


def discover(query: str,pick=None):
    """Search for named entities with disambiguation, not blanket company recognition."""
    if not isinstance(query,str) or not 2<=len(query.strip())<=120:raise ValueError('Enter a company or industry name (2–120 characters)')
    query=query.strip()
    raw=_wiki('wbsearchentities',search=query,limit='6',type='item')
    cands=[{'id':x.get('id',''),'label':x.get('label',''),'description':x.get('description','')} for x in raw.get('search',[]) if re.fullmatch(r'Q\d+',x.get('id',''))]
    if not cands:return {'external':None,'candidates':[],'ambiguous':False}
    chosen=next((x for x in cands if x['id']==pick),None) if pick else None
    chosen=chosen or next((x for x in cands if _canonical(x['label'])==_canonical(query)),None) or cands[0]
    eid=chosen['id']
    entity=_wiki('wbgetentities',ids=eid,props='labels|descriptions|claims|sitelinks',languages='en').get('entities',{}).get(eid,{})
    places={p:_qid(_claim(entity,p)) for p in ('P159','P452','P17','P31')};ids=[p for p in places.values() if p]
    labels={}
    if ids:
        related=_wiki('wbgetentities',ids='|'.join(sorted(set(ids))),props='labels',languages='en').get('entities',{})
        labels={id:r.get('labels',{}).get('en',{}).get('value',id) for id,r in related.items()}
    coord=_claim(entity,'P625');coord=[coord['latitude'],coord['longitude']] if isinstance(coord,dict) and all(isinstance(coord.get(k),(int,float)) for k in ('latitude','longitude')) else None
    site=_claim(entity,'P856')
    site=site if isinstance(site,str) and re.match(r'^https?://',site) else ''
    inception=_claim(entity,'P571')
    out={'id':eid,'label':entity.get('labels',{}).get('en',{}).get('value',chosen['label']),
        'description':entity.get('descriptions',{}).get('en',{}).get('value',chosen['description']),
        'industry':labels.get(places['P452'],'') if places['P452'] else '',
        'kind':labels.get(places['P31'],'') if places['P31'] else '',
        'headquarters':labels.get(places['P159'],'') if places['P159'] else '',
        'country':labels.get(places['P17'],'') if places['P17'] else '',
        'website':site,'inception':inception.get('time','').lstrip('+')[:10] if isinstance(inception,dict) else '',
        'logo':_commons(_claim(entity,'P154')),'image':_commons(_claim(entity,'P18')),
        'coordinates':coord,'wikidata':'https://www.wikidata.org/wiki/'+eid}
    return {'external':out,'candidates':cands,'ambiguous':not bool(pick) and _canonical(out['label'])!=_canonical(query)}


def web_results(query):
    """Optional broader search, not silently promoted to trusted company properties."""
    key=os.getenv('BRAVE_SEARCH_API_KEY','')
    if not key:return []
    requrl=BRAVE+'?'+urllib.parse.urlencode({'q':query+' official company services offices','country':'GB','search_lang':'en','count':'5'})
    response=_get_json(requrl,{'X-Subscription-Token':key,'Accept':'application/json','User-Agent':'ATLASMindResearch/10.0'})
    items=[]
    for r in response.get('web',{}).get('results',[])[:5]:
        u=r.get('url','')
        if not (isinstance(u,str) and u.startswith('https://')):continue
        items.append({'title':str(r.get('title',''))[:180],'snippet':str(r.get('description',''))[:550],'url':u,'status':'SEARCH RESULT — NOT FACT VERIFIED'})
    return items


def investigate(query,local_nodes=None,pick=None):
    if not isinstance(query,str) or not 2 <= len(query.strip()) <= 120:
        raise ValueError('Enter a company or industry name (2–120 characters)')
    query=query.strip()
    result={'query':query,'time':dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds'),
        'external':None,'candidates':[],'ambiguous':False,'sources':[], 'geo':None, 'web_hits':[],
        'gaps':[],'steps':[],'failure':''}
    def step(agent,description,status='COMPLETE'):result['steps'].append({'agent':agent,'description':description,'status':status})
    try:
        data=discover(query,pick)
        result.update(data)
        ex=data['external'];step('DISCOVERY',f'Wikidata returned {len(data["candidates"])} possible entities.')
        if ex:
            result['sources'].append({'label':'Wikidata '+ex['id'],'url':ex['wikidata'],'kind':'PUBLIC INDEX'})
            if ex['website']:result['sources'].append({'label':'Official website property (Wikidata)','url':ex['website'],'kind':'INDEXED URL — NOT VERIFIED'})
            step('IDENTITY','Public entity labels and selected claims retrieved; not independently corroborated.')
            if ex['coordinates']:
                result['geo']={'lat':ex['coordinates'][0],'lng':ex['coordinates'][1],'label':'Wikidata entity coordinate — not a confirmed office'}
                step('GEOSPATIAL','Public entity coordinate retrieved; exact office unverified.')
            elif ex['headquarters']:step('GEOSPATIAL','Headquarters place label retrieved; exact office coordinate unavailable.')
            else:step('GEOSPATIAL','No reliably located office point; no map marker created.')
        else:
            step('IDENTITY','No matching Wikidata entity. This is not evidence of nonexistence.','LIMITED')
            step('GEOSPATIAL','No supported location; omitted from map.','LIMITED')
    except (ValueError,TimeoutError,OSError,KeyError,TypeError,urllib.error.URLError,UnicodeError) as ex:
        result['failure']=str(ex)[:220];step('DISCOVERY','Public index unavailable: '+result['failure'],'ERROR')
    try:
        result['web_hits']=web_results(query)
        if result['web_hits']:step('EXTERNAL SEARCH',f'{len(result["web_hits"])} additional web search result(s), not verified source facts.')
    except (ValueError,TimeoutError,OSError,urllib.error.URLError,UnicodeError) as ex:
        step('EXTERNAL SEARCH','Optional Brave search unavailable: '+str(ex)[:100],'LIMITED')
    step('ONTOLOGY','A newly discovered entity needs a reviewed identity resolution before linking to the trusted local graph.')
    if not result['external']:result['gaps'].append('Company identity not established by Wikidata lookup')
    if not result['geo']:result['gaps'].append('Precise office location has not been verified')
    if result['ambiguous']:result['gaps'].append('Possible entity disambiguation required')
    if not (result['external'] or {}).get('website'):result['gaps'].append('Official corporate website not established')
    step('EVIDENCE',f'{len(result["sources"])} index references; {len(result["gaps"])} validation gaps.')
    step('SYNTHESIS','Evidence-labelled research dossier prepared. No AI model invoked automatically.')
    return result
