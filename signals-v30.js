/* Opportunity intelligence: recorded developments -> hypotheses -> validation -> decisions.
   Public evidence stays public; private research is retrieved only from the loopback server. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),root=$('screen-signals');
if(!root)return;
const api=()=>window.ATLAS_CONVERSATION;
const state={public:[],private:[],selected:null,loaded:false,local:false,editing:false};
const $make=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const notice=t=>{$('sig-notice').textContent=t};
function readWatch(){try{const v=JSON.parse(localStorage.getItem('atlas-signals-watch-v30')||'[]');return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'):[])}catch{return new Set()}}
const watch=readWatch();
function toggleWatch(id){if(watch.has(id))watch.delete(id);else watch.add(id);try{localStorage.setItem('atlas-signals-watch-v30',JSON.stringify([...watch]))}catch{notice('Browser storage unavailable. Watchlist is temporary.')}renderAll()}
function getAll(){return [...state.private,...state.public].sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title))}
function current(){return getAll().find(x=>x.id===state.selected)||null}
function localAPI(){const base=api()?.connection()?.api;if(!base)return '';try{const u=new URL(base);if(['127.0.0.1','localhost','::1','[::1]'].includes(u.hostname))return u.origin}catch{}return ''}
async function request(path,data){const base=localAPI();if(!base)throw Error('Start the private local ATLAS server to use this action. Public Signals remain available.');const response=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{...api().headers(),...(data===undefined?{}:{'Content-Type':'application/json'})},...(data===undefined?{}:{body:JSON.stringify(data)}),signal:AbortSignal.timeout(15000)});const j=await response.json();if(!response.ok)throw Error(j.error||'Private server request failed');return j}
function navigate(v){document.querySelector('.nav-tab[data-view="'+v+'"]')?.click()}
function action(label,fn,{primary=false,disabled=false}={}){const b=$make('button','sig-button'+(primary?' primary':''),label);b.type='button';b.disabled=disabled;b.onclick=async()=>{try{await fn()}catch(e){notice(e.message)}};return b}
function sourceLink(source){try{const u=new URL(source.url);if(u.protocol!=='https:'||u.username||u.password)return null;const a=$make('a','',source.title||u.hostname);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a}catch{return null}}
function filtered(){const sector=$('sig-sector').value,type=$('sig-type').value,theme=$('sig-theme').value,q=$('sig-search').value.toLowerCase().trim(),watched=$('sig-only-watch').checked;return getAll().filter(s=>(!sector||s.sector===sector)&&(!type||s.leads.some(l=>l.type===type))&&(!theme||(s.themes||[]).includes(theme))&&(!watched||watch.has(s.id))&&(!q||q.split(/\s+/).every(t=>[s.title,s.fact,s.sector,s.region,s.status,s.actors.map(a=>a.name).join(' '),s.leads.map(l=>l.title+' '+l.mechanism).join(' ')].join(' ').toLowerCase().includes(t))))}
function renderFilter(){
 const list=[...new Set(getAll().map(x=>x.sector))].sort(),f=$('sig-sector'),old=f.value;f.replaceChildren(new Option('All industries',''));for(const l of list)f.add(new Option(l,l));if(list.includes(old))f.value=old;const themes=[...new Set(getAll().flatMap(x=>x.themes||[]))].sort(), tf=$('sig-theme'),prev=tf.value;tf.replaceChildren(new Option('All shared themes',''));for(const t of themes)tf.add(new Option(t,t));if(themes.includes(prev))tf.value=prev;
}
function renderList(){
 const all=getAll(),rs=filtered();$('sig-total').textContent=state.loaded?all.length:'—';$('sig-sectors').textContent=state.loaded?new Set(all.map(x=>x.sector)).size:'—';$('sig-lead-count').textContent=state.loaded?all.reduce((a,r)=>a+r.leads.length,0):'—';$('sig-watch-count').textContent=watch.size;$('sig-results').textContent=rs.length+(rs.length===1?' RESULT':' RESULTS');
 const host=$('sig-list');host.replaceChildren();
 if(!rs.length)host.append($make('p','sig-empty',state.loaded?'No signals match these filters.':'Loading the source register…'));
 if(!rs.some(x=>x.id===state.selected))state.selected=rs[0]?.id||null;
 for(const row of rs){const b=$make('button','sig-row'+(row.id===state.selected?' active':''));b.type='button';b.append($make('span','',(watch.has(row.id)?'★  ':'')+row.date+' / '+row.sector.toUpperCase()),$make('strong','',row.title),$make('span','',row.status+' · '+row.leads.length+' HYPOTHESES'));b.onclick=()=>{if(state.editing){notice('Save or cancel the current edits first.');return}state.selected=row.id;renderAll()};host.append(b)}
}
function summaryCard(label,text){const box=$make('div','sig-truth');box.append($make('div','sig-kicker',label),$make('p','',text));return box}
function prepareResearch(text){if(!state.local){notice('Use the local ATLAS server for live research. This public build shows the curated register.');return}navigate('avatar');$('av-case-link').checked=false;$('av-research-mode').value='web';$('av-input').value=text;$('av-input').focus()}
function readBrief(row){if(!state.local){notice('Use the local ATLAS server to ask JARVIS for the signal brief.');return}navigate('avatar');$('av-case-link').checked=false;$('av-research-mode').value='local';$('av-input').value='Show signal brief '+row.id;$('av-input').focus()}
async function promote(row,idx=null){const commercial=window.ATLAS_COMMERCIAL;if(commercial?.isDirty?.())throw Error('Save your existing Operations draft before opening another case.');const selected=$('sig-linked-entity')?.value||'';const d=await request('/api/signals/promote',{id:row.id,lead_index:idx,entity_id:selected});await commercial?.refresh?.();navigate('operations');notice('Opened commercial decision case '+d.id+'.')}
function exportRow(row){const md=['# ATLAS signal | '+row.title,'Status: '+row.status+' | '+row.date+' | '+row.sector+' | '+row.region,'## Observed development\n'+row.fact,'## Opportunity hypotheses (not established outcomes)',...row.leads.map(l=>'### '+l.type+': '+l.title+'\n'+l.mechanism+'\nValidation: '+l.validate),'## Uncertainty\n'+row.uncertainty,'## Actors\n'+row.actors.map(a=>'- '+a.name+' — '+a.role).join('\n'),'## Next action\n'+row.action+'\nWatch for: '+row.trigger,'## Sources\n'+row.sources.map(x=>'- '+x.title+' — '+x.url).join('\n')].join('\n\n');const a=$make('a');a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown'}));a.download='ATLAS-signal-'+row.id+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function editCapture(row,host){
 const box=$make('form','sig-edit');box.append($make('div','sig-kicker','REVIEW CAPTURE / PRIVATE'));box.append($make('p','sig-note','Open the actual sources. Edit the search-provider summary, correct the event date, and label possible opportunities as hypotheses. Your review does not establish independent verification.'));
 const field=(label,k,tag='input')=>{const l=$make('label','',label);const v=$make(tag);v.name=k;v.value=row[k]||'';if(k==='date')v.type='date';l.append(v);box.append(l);return v};
 const fs={};for(const [k,l,t] of [['title','Signal title'],['sector','Industry'],['region','Region'],['date','Event or capture date'],['fact','Observed development / source summary','textarea'],['uncertainty','Uncertainty / missing evidence','textarea'],['action','Next action','textarea'],['trigger','Next milestone']])fs[k]=field(l,k,t);
 const leadBox=$make('div','sig-edit');const inputs=[];
 function addLead(l={}){const g=$make('fieldset');g.append($make('legend','', 'Opportunity hypothesis '+(inputs.length+1)));const type=$make('select');for(const v of ['Business','Career','Research'])type.add(new Option(v,v));type.value=l.type||'Research';const title=$make('input'),mechanism=$make('textarea'),validate=$make('textarea');title.placeholder='Lead title';mechanism.placeholder='Why the change could create demand';validate.placeholder='What evidence would validate this?';title.value=l.title||'';mechanism.value=l.mechanism||'';validate.value=l.validate||'';g.append(type,title,mechanism,validate);inputs.push({type,title,mechanism,validate,g});leadBox.append(g)}
 for(const l of row.leads)addLead(l);if(!row.leads.length)addLead();
 box.append(leadBox,action('+ ADD HYPOTHESIS',()=>{if(inputs.length<6)addLead();else notice('Maximum six hypotheses per signal.')}))
 const checked=$make('input');checked.type='checkbox';checked.checked=row.status==='USER REVIEWED';const check=$make('label','sig-check');check.append(checked,document.createTextNode('I have reviewed the original sources (not independently verified).'));box.append(check)
 const actions=$make('div','sig-actions');actions.append(action('SAVE REVIEW',async()=>{const payload={id:row.id,reviewed:checked.checked,leads:inputs.map(x=>({type:x.type.value,title:x.title.value,mechanism:x.mechanism.value,validate:x.validate.value}))};for(const [k,v] of Object.entries(fs))payload[k]=v.value;const updated=await request('/api/signals/update',payload);state.private=state.private.map(x=>x.id===updated.id?updated:x);state.editing=false;renderFilter();renderAll();notice('Signal review saved in your local database.')},{primary:true}),action('CANCEL',()=>{state.editing=false;renderAll()}));box.append(actions);box.onsubmit=e=>e.preventDefault();host.append(box);
}
function renderDetail(){
 const row=current(),host=$('sig-detail'),actors=$('sig-actors'),sources=$('sig-sources'),next=$('sig-next'),related=$('sig-related');host.replaceChildren();actors.replaceChildren();sources.replaceChildren();next.replaceChildren();related.replaceChildren();
 if(!row){$('sig-id').textContent='NO SELECTION';host.append($make('p','sig-empty','No matching signal. Change the filters or discover a new development.'));return}
 $('sig-id').textContent=row.id.startsWith('local-')?'PRIVATE CAPTURE':'PUBLIC SOURCE';
 const title=$make('div');title.append($make('div','sig-kicker',row.date+' / '+row.region),$make('h2','',row.title));const tags=$make('div','sig-tags');for(const t of [row.sector,row.status,row.origin])tags.append($make('span','sig-chip',t));title.append(tags);host.append(title);if(row.themes?.length){const themes=$make('div','sig-tags');for(const t of row.themes)themes.append(action(t,()=>{$('sig-theme').value=t;renderAll()}));host.append(themes)}
 const actions=$make('div','sig-actions');actions.append(action(watch.has(row.id)?'★ WATCHING':'☆ WATCH SIGNAL',()=>toggleWatch(row.id)),action('EXPORT BRIEF',()=>exportRow(row)),action('ASK JARVIS',()=>readBrief(row),{disabled:!state.local}));
 if(row.id.startsWith('local-'))actions.append(action('REVIEW / EDIT',()=>{state.editing=true;renderDetail()},{primary:row.status==='UNREVIEWED CAPTURE'}));
 host.append(actions)
 if(state.editing){editCapture(row,host)}else{
 host.append(summaryCard(row.status==='UNREVIEWED CAPTURE'?'01 / SEARCH SUMMARY — UNREVIEWED':'01 / OBSERVED DEVELOPMENT',row.fact),$make('div','sig-arrow','↓  POSSIBLE IMPLICATIONS  ↓'))
 const leads=$make('div','sig-leads');
 if(!row.leads.length)leads.append($make('p','sig-empty','No hypotheses recorded. Review the source and identify what changed, who could benefit, and what would validate the lead.'));
 for(const [i,l] of row.leads.entries()){const b=$make('article','sig-lead');b.append($make('div','sig-kicker','0'+(i+2)+' / '+l.type.toUpperCase()+' HYPOTHESIS'),$make('h3','',l.title),$make('p','',l.mechanism));const v=$make('p','sig-validate');v.append($make('b','','VALIDATE: '),document.createTextNode(l.validate));b.append(v);const buttons=$make('div','sig-actions');buttons.append(action('INVESTIGATE ↗',()=>prepareResearch('Search original public announcements about '+row.title+'. Investigate evidence for '+l.title+'. Identify actual organisations, dates and documented opportunities. Distinguish evidence from assumptions.'),{disabled:!state.local}),action('OPEN DECISION CASE ↗',()=>promote(row,i),{disabled:!state.local||row.status==='UNREVIEWED CAPTURE'}));b.append(buttons);leads.append(b)}
 host.append(leads);
 const further=$make('div','sig-actions');further.append(action('CREATE SIGNAL CASE ↗',()=>promote(row),{primary:true,disabled:!state.local||row.status==='UNREVIEWED CAPTURE'}),action('VERIFY LATEST ↗',()=>prepareResearch('Search latest official updates about '+row.title+'; verify dates and report what has changed since '+row.date+'.'),{disabled:!state.local}));host.append(further)
 if(!state.local)host.append($make('p','sig-note','You can explore, watch and export signals on GitHub. Opening private cases and live JARVIS research requires your running local server.'))
 }
 const linked=row.actors.filter(a=>a.entity_id);
 if(!row.actors.length)actors.append($make('p','sig-empty','No direct actor links established for this private capture.'));
 for(const a of row.actors){const b=$make('div','sig-actor');b.append($make('b','',a.name),$make('small','',a.role));if(a.entity_id)b.append(action('OPEN OBJECT ↗',()=>{if(!api()?.openObject(a.entity_id))notice('Ontology object not available.') }));else b.append($make('small','','Source-named · not indexed'));actors.append(b)}
 if(linked.length){const l=$make('label','sig-check','Case ontology link');const select=$make('select');select.id='sig-linked-entity';for(const a of linked)select.add(new Option(a.name,a.entity_id));l.append(select);actors.append(l)}
 for(const s of row.sources){const card=$make('div','sig-evidence');const a=sourceLink(s);if(a)card.append(a);card.append($make('small','',s.provider||'Source'),$make('small','','DATE: '+(s.date||row.date)+' / REVIEW: '+row.checked));sources.append(card)}
 const gap=$make('div','sig-gap');gap.append($make('b','','UNCERTAINTY / DO NOT ASSUME'),$make('p','',row.uncertainty||'Record gaps before acting.'));sources.append(gap);
 next.append($make('div','sig-kicker','TRIGGER'),$make('p','',row.trigger),$make('div','sig-kicker','NEXT ACTION'),$make('p','',row.action));
 const matches=getAll().filter(x=>x.id!==row.id&&x.sector!==row.sector).map(x=>({row:x,shared:(x.themes||[]).filter(t=>(row.themes||[]).includes(t))})).filter(x=>x.shared.length).sort((a,b)=>b.shared.length-a.shared.length||b.row.date.localeCompare(a.row.date));
 related.append($make('p','sig-note','Shared research themes, not proven causal links. Explore recurring needs across sectors.'));
 if(!matches.length)related.append($make('p','sig-empty','No editorial theme overlap recorded.'));
 for(const m of matches){const card=$make('div','sig-actor');card.append($make('b','',m.row.title),$make('small','',m.shared.join(' · ')),action('EXPLORE SIGNAL ↗',()=>{state.selected=m.row.id;$('sig-sector').value='';$('sig-theme').value='';$('sig-type').value='';$('sig-search').value='';$('sig-only-watch').checked=false;renderAll()}));related.append(card)}

}
function renderAll(){renderList();renderDetail();$('sig-status').textContent=state.local?'PRIVATE SERVER CONNECTED':'PUBLIC REGISTER / DATED SNAPSHOT';$('sig-scan').disabled=!state.local}
async function refreshLocal(focusId=null){state.local=!!localAPI();if(state.local){try{const j=await request('/api/signals/private');state.private=j.signals||[]}catch(e){state.local=false;state.private=[];notice(e.message)}}else state.private=[];if(focusId){state.selected=focusId;$('sig-search').value='';$('sig-sector').value='';$('sig-theme').value='';$('sig-type').value='';$('sig-only-watch').checked=false;state.editing=false}renderFilter();if(!state.editing)renderAll()}
async function load(){try{const r=await fetch('data/signal_register.json',{cache:'no-cache'});if(!r.ok)throw Error('Register HTTP '+r.status);const j=await r.json();state.public=j.signals;state.loaded=true;renderFilter();renderAll();await refreshLocal()}catch(e){notice('Signal register unavailable: '+e.message)}}
for(const id of ['sig-search','sig-sector','sig-theme','sig-type','sig-only-watch'])$(id).addEventListener('input',()=>{if(state.editing){notice('Save or cancel the current edits before filtering.');return}renderAll()});
$('sig-scan').onclick=()=>{const topic=$('sig-scan-query').value.trim();if(!topic){notice('Enter a public industry, region or market topic.');return}prepareResearch('Search for recent official public announcements on '+topic+'. Focus on actual dated developments, new commitments, regulatory changes and business activity. Give original sources, dates, confirmed facts, plausible opportunities and what evidence is missing. Do not invent vacancies, contracts or investment returns.')};
window.ATLAS_SIGNALS={capture:async rid=>{const row=await request('/api/signals/capture',{research_id:rid});await refreshLocal(row.id);navigate('signals');notice('Search result captured privately. Open the original sources and review before promoting.');return row},refresh:refreshLocal,available:()=>state.local};
window.addEventListener('atlas:connection',()=>refreshLocal());new MutationObserver(()=>{if(root.classList.contains('active'))refreshLocal()}).observe(root,{attributes:true,attributeFilter:['class']});
load();
})();
