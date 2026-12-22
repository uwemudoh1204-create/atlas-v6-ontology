#!/usr/bin/env python3
"""Add source-attributed research targets to the offline catalogue.
Not a vacancy or sponsorship eligibility feed. Preview by default.
"""
import argparse, csv, hashlib, json, re, unicodedata
from pathlib import Path
from urllib.parse import urlsplit
from datetime import datetime, timezone
ROOT=Path(__file__).resolve().parent

def normal(s):
    s=unicodedata.normalize('NFKC',s).casefold()
    return ' '.join(re.findall(r'\w+',s))

def valid_url(s):
    try:
        p=urlsplit(s)
        return bool(p.scheme in ('https','http') and p.hostname and not p.username and not p.password)
    except ValueError:return False

def staged(data, file, source, limit):
    if not valid_url(source): raise ValueError('Provide an HTTP(S) source URL')
    known={normal(n['label']) for n in data['nodes'] if n['type']=='Employer'}
    sectors={normal(n['label']):n['id'] for n in data['nodes'] if n['type']=='Sector'}
    added=[]; skipped=0
    with open(file,encoding='utf-8-sig',newline='') as fh:
        reader=csv.DictReader(fh)
        fields={normal(k):k for k in (reader.fieldnames or [])}
        name=next((fields[k] for k in ('name','company','company name','organisation name','organization name','employer') if k in fields),None)
        if not name: raise ValueError('Missing Name / Organisation Name column')
        city=next((fields[k] for k in ('town city','city','town','region','location') if k in fields),None)
        for r in reader:
            label=(r.get(name) or '').strip(); key=normal(label)
            if not key or len(label)>200 or key in known:skipped+=1;continue
            known.add(key)
            sector=(r.get(fields.get('sector','')) or '').strip()
            sid=sectors.get(normal(sector),'sector:unclassified-imports')
            src=(r.get(fields.get('source url','')) or '').strip()
            src=src if valid_url(src) else source
            i='employer:bulk-'+hashlib.sha256(key.encode()).hexdigest()[:24]
            added.append(({'id':i,'type':'Employer','label':label,'attrs':{'sector':sector if sid!='sector:unclassified-imports' else 'Unclassified research imports','region':(r.get(city) or '').strip()[:150] if city else '', 'sourceUrl':src,'status':'UNREVIEWED IMPORT / NO VERIFIED PATHWAY'},'trust':'BULK DIRECTORY RESEARCH TARGET'},sid))
            if len(added)>=limit:break
    return added,skipped

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('csv');p.add_argument('--source',required=True);p.add_argument('--limit',type=int,default=1000);p.add_argument('--commit',action='store_true');args=p.parse_args()
    if not 1<=args.limit<=10000:p.error('limit must be 1 to 10000')
    f=ROOT/'data'/'ontology_public.json'; js=ROOT/'atlas-data.js'; data=json.loads(f.read_text(encoding='utf-8'));new,skipped=staged(data,args.csv,args.source,args.limit)
    print(f'{len(new)} new unique targets; {skipped} duplicate/invalid rows skipped. No career routes or vacancies are inferred.')
    if not args.commit: print('PREVIEW ONLY: add --commit to write changes.');return
    if not new:return
    stamp=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ');backup=ROOT/'backups'/stamp;backup.mkdir(parents=True,exist_ok=False);(backup/f.name).write_bytes(f.read_bytes());(backup/js.name).write_bytes(js.read_bytes())
    if any(s=='sector:unclassified-imports' for _,s in new) and not any(n['id']=='sector:unclassified-imports' for n in data['nodes']):data['nodes'].append({'id':'sector:unclassified-imports','type':'Sector','label':'Unclassified research imports','attrs':{'name':'Unclassified research imports'},'trust':'UNREVIEWED DIRECTORY CLASSIFICATION'})
    for node,sid in new:
        data['nodes'].append(node);data['edges'].append({'id':node['id']+'|OPERATES_IN|'+sid,'from':node['id'],'to':sid,'type':'OPERATES_IN','trust':'USER IMPORTED CLASSIFICATION — REVIEW REQUIRED'})
    data['metadata']['lastBulkImport']=stamp
    # Both runtime data files are updated; retain backups before any write.
    for target,txt in ((f,json.dumps(data,ensure_ascii=False,indent=2)),(js,'/* Public source-linked graph with unreviewed bulk targets. */\nwindow.ATLAS_V7_DATA = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')):
        tmp=target.with_suffix(target.suffix+'.tmp');tmp.write_text(txt,encoding='utf-8');tmp.replace(target)
    print('Catalogue updated. Restart local server and reload. Review imported classifications before publishing. Backup:',backup)
if __name__=='__main__':main()
