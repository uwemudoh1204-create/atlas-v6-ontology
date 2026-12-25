/* Local, case-oriented intelligence workflow. Public searches only on explicit send. */
(() => {
'use strict';
const $=id=>document.getElementById(id), root=$('screen-operations');
if(!root)return;
const api=()=>window.ATLAS_CONVERSATION, graph=window.ATLAS_NEURAL;
const fields=['title','subject','objective','entity_id','sector','region','stage','known','implication','uncertainty','decision','action','due'];
const state={cases:[],current:null,active:null,ready:false,dirty:false,loading:false};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
const notice=t=>{$('ops-notice').textContent=t;$('ops-form-state').textContent=t};
const object=id=>graph?.byId?.get(id);
const input=k=>$('ops-'+(k==='entity_id'?'entity':k));
const entityLabel=id=>object(id)?.label||id||'';
const employerNodes=(graph?.nodes||[]).filter(n=>n.type==='Employer').sort((a,b)=>a.label.localeCompare(b.label));
for(const n of employerNodes){const op=el('option');op.value=n.label;op.label=n.id;$('ops-entities').append(op)}
$('ops-metric-objects').textContent=(graph?.nodes?.length||0).toLocaleString('en-GB');
async function request(path,data){
 const c=api()?.connection();if(!c?.api)throw Error('Start the private ATLAS server to use Operations.');
 const u=new URL(c.api);if(!['127.0.0.1','localhost','::1','[::1]'].includes(u.hostname))throw Error('Private Operations is available only on the local server.');
 const r=await fetch(u.origin+path,{method:data===undefined?'GET':'POST',headers:{...api().headers(),...(data===undefined?{}:{'Content-Type':'application/json'})},...(data===undefined?{}:{body:JSON.stringify(data)}),signal:AbortSignal.timeout(12000)});
 const j=await r.json();if(!r.ok)throw Error(j.error||'Request failed');return j;
}
function renderAvatar(){
 const c=state.active?state.cases.find(x=>x.id===state.active):null;
 $('av-case-name').textContent=c?c.title:'No active case';
 $('av-case-link').disabled=!c;if(!c)$('av-case-link').checked=false;
 window.dispatchEvent(new CustomEvent('atlas:case',{detail:{id:c?.id||null,title:c?.title||''}}));
}
function renderQueue(){
 const cs=state.cases;$('ops-queue-count').textContent=cs.length+(cs.length===1?' CASE':' CASES');
 $('ops-metric-cases').textContent=state.ready?cs.filter(c=>c.stage!=='Closed').length:'—';
 $('ops-metric-evidence').textContent=state.ready?cs.reduce((a,c)=>a+c.evidence_count,0):'—';
 $('ops-metric-linked').textContent=state.ready?new Set(cs.map(c=>c.entity_id).filter(Boolean)).size:'—';
 const queue=$('ops-queue');queue.replaceChildren();
 if(!cs.length)queue.append(el('p','ops-empty',state.ready?'No cases yet. Frame a real decision question.':'Awaiting private server connection.'));
 for(const c of cs){const b=el('button','ops-case'+(state.current?.id===c.id?' active':''));b.append(el('b','',c.title),el('small','',c.stage.toUpperCase()),el('small','ops-case-meta',c.evidence_count+' evidence · '+(c.sector||'Unclassified')));b.onclick=()=>guard(()=>select(c.id));queue.append(b)}
 renderAvatar();
}
function renderCase(c){
 state.current=c;state.dirty=false;
 for(const k of fields)input(k).value=k==='entity_id'?entityLabel(c?.entity_id):c?.[k]||(k==='stage'?'Investigating':'');
 $('ops-case-heading').textContent=c?.title||'Commercial decision file';$('ops-case-id').textContent=c?'CASE '+String(c.id).padStart(4,'0'):'NEW DRAFT';
 $('ops-form-hint').hidden=!!c;$('ops-form-state').textContent=c?'Saved locally':'Draft';
 const n=object(c?.entity_id);$('ops-network-name').textContent=n?.label||'No linked object';$('ops-network-meta').textContent=n? n.type+' / '+n.id:'Select a case with an ontology object.';
 for(const id of ['ops-open-graph','ops-open-map','ops-open-opps'])$(id).disabled=!n;
 for(const id of ['ops-ask','ops-read-brief','ops-export'])$(id).disabled=!c;
 $('ops-save').disabled=!state.ready;$('ops-new').disabled=!state.ready;$('ops-example').disabled=!state.ready;
 const steps=[!!c,!!c?.evidence?.length,!!c?.known&&!!c?.implication&&!!c?.uncertainty,!!c?.decision,!!c?.action];
 const stageIndex={'Investigating':1,'Evidence review':2,'Decision ready':3,'Action planned':4,'Closed':5}[c?.stage]??0;let first=Math.min(stageIndex,steps.indexOf(false)<0?5:steps.indexOf(false));document.querySelectorAll('.ops-step').forEach((n,i)=>{n.classList.toggle('ok',steps[i]&&i<stageIndex);n.classList.toggle('current',i===first)});
 const host=$('ops-evidence');host.replaceChildren();const evidence=c?.evidence||[];$('ops-evidence-count').textContent=evidence.length+' RECORDS';
 if(!evidence.length)host.append(el('p','ops-empty','No evidence attached. Investigate with JARVIS, then attach a source-bearing result.'));
 for(const e of evidence){const card=el('article','ops-source');card.append(el('span','ops-micro',e.provider+' / '+e.created_at.slice(0,10)),el('strong','',e.title),el('p','',e.summary));for(const s of e.sources){try{const u=new URL(s.url);if(u.protocol!=='https:'||u.username||u.password)continue;const a=el('a','',s.title||u.hostname);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';card.append(a)}catch{}}host.append(card)}
 renderQueue();
}
async function refresh(preserve=false){
 if(state.loading)return;state.loading=true;
 try{const j=await request('/api/cases');state.ready=true;state.cases=j.cases;state.active=j.active_case; $('ops-live-state').textContent='PRIVATE SERVER CONNECTED';
 if(!preserve&&!state.dirty){if(state.active){const c=await request('/api/cases/select',{id:state.active});if(!state.dirty)renderCase(c);else renderQueue()}else renderCase(null)}else renderQueue()
 }catch(e){state.ready=false;$('ops-live-state').textContent='LOCAL SERVER REQUIRED';if(!state.dirty)renderCase(null);notice(e.message)}finally{state.loading=false}
}
async function guard(fn){try{await fn()}catch(e){notice(e.message)}}
async function select(id){if(state.dirty){notice('Save your current draft before switching cases.');return}const c=await request('/api/cases/select',{id});state.active=id;renderCase(c)}
function collect(){const d={};for(const k of fields)d[k]=input(k).value.trim();const name=d.entity_id;if(name){const matched=object(name)||(graph?.nodes||[]).find(n=>n.label.toLowerCase()===name.toLowerCase());if(!matched)throw Error('Choose an exact ontology employer name from the list.');d.entity_id=matched.id}return d}
for(const k of fields)input(k).addEventListener('input',()=>{state.dirty=true;$('ops-form-state').textContent='Unsaved changes'});
$('ops-new').onclick=()=>{if(state.dirty){notice('Save your current changes first.');return}renderCase(null);input('title').focus()};
$('ops-example').onclick=()=>guard(async()=>{if(state.dirty)throw Error('Save your draft first.');const c=await request('/api/cases/example',{});state.active=c.id;renderCase(c);await refresh(true);notice('Worked example loaded from two original public sources.')});
$('ops-save').onclick=()=>guard(async()=>{const d=collect();if(!d.title||!d.objective)throw Error('Enter a case title and decision question.');let c=state.current;if(!c)c=await request('/api/cases/create',d);c=await request('/api/cases/update',{...d,id:c.id});state.active=c.id;renderCase(c);await refresh(true);notice('Case saved locally.')});
function navigate(name){document.querySelector('.nav-tab[data-view="'+name+'"]')?.click()}
$('ops-open-graph').onclick=()=>api()?.openObject(state.current?.entity_id);
$('ops-open-map').onclick=()=>{if(!api()?.openOfficeFor(state.current?.entity_id))notice('No mapped office is documented for this object.')};
$('ops-open-opps').onclick=()=>{navigate('opportunities');const f=$('opp-search');f.value=entityLabel(state.current?.entity_id);f.dispatchEvent(new Event('input',{bubbles:true}))};
function ask(web){if(!state.current||state.dirty){notice('Save the case first.');return}navigate('avatar');$('av-case-link').checked=true;$('av-research-mode').value=web?'web':'local';$('av-input').value=web?'Research '+state.current.subject+'. Focus on public project evidence, source dates, procurement and commercial risks.':'Show active case brief';$('av-input').focus()}
$('ops-ask').onclick=()=>ask(true);$('ops-read-brief').onclick=()=>ask(false);
$('ops-export').onclick=()=>{const c=state.current;if(!c||state.dirty){notice('Save the case before exporting.');return}const labels={title:'Case',subject:'Subject',objective:'Decision question',entity_id:'Ontology object',sector:'Sector',region:'Region',stage:'Stage',known:'Source-backed findings',implication:'Commercial implication',uncertainty:'Verification gaps',decision:'Working decision',action:'Next action',due:'Action due'};const lines=['# ATLAS | Commercial decision brief',...fields.map(k=>'## '+labels[k]+'\n'+(c[k]||'Not recorded')),'## Evidence',...c.evidence.map(e=>'### '+e.title+'\n'+e.summary+'\n'+e.sources.map(s=>'- '+s.title+' — '+s.url).join('\n'))];const url=URL.createObjectURL(new Blob([lines.join('\n\n')],{type:'text/markdown;charset=utf-8'}));const a=el('a');a.href=url;a.download='ATLAS-case-'+c.id+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)};
window.ATLAS_COMMERCIAL={isDirty:()=>state.dirty,activeCaseId:()=>state.active,current:()=>state.current,refresh,openOperations:()=>navigate('operations'),fromObject:id=>{if(state.dirty){navigate('operations');notice('Save your current draft first.');return}const n=object(id);if(!n)return;navigate('operations');renderCase(null);input('title').value=n.label+' | commercial research';input('subject').value=n.label;input('entity_id').value=n.type==='Employer'?n.label:n.id;input('sector').value=n.attrs?.sector||'';state.dirty=true;input('objective').focus();notice('Frame your decision question for this object.');},attach:async rid=>{if(!state.active)throw Error('Select a case first.');const c=await request('/api/cases/attach',{id:state.active,research_id:rid});if(!state.dirty)renderCase(c);await refresh(true);return c},renderAvatar};
window.addEventListener('atlas:connection',()=>refresh());
new MutationObserver(()=>{if(root.classList.contains('active'))refresh(!!state.dirty)}).observe(root,{attributes:true,attributeFilter:['class']});
renderCase(null);if(api()?.connection()?.api)refresh();
})();
