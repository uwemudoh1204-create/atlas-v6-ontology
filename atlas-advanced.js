'use strict';
/* ATLAS V6: advanced browser-side graph analysis. No network requests are made.
   Authoritative relationships remain distinct from derived relationships.
   Local investigation data stays in the current browser until exported. */

MENU.query='GRAPH QUERY LAB';
MENU.lineage='LINEAGE & PATHFINDER';
MENU.quality='SCHEMA & DATA QUALITY';
MENU.cases='INVESTIGATION BOARDS';
state.query={sourceType:'Employer',relation:'*',targetType:'Evidence',maxDepth:2,search:'',includeDerived:false,...(state.query||{})};
state.cases=state.cases && typeof state.cases==='object' ? state.cases : {};
state.activeCase=state.activeCase||'';
state.lineageId=state.lineageId||'';
state.auditSeverity=state.auditSeverity||'All';
state.pathTrace=Array.isArray(state.pathTrace)?state.pathTrace:[];
const RULENAMES={EVIDENCED_BY:'Derived: employer evidence via pathway',PATHWAY_IN_SECTOR:'Derived: programme in employer sector'};
const v6Clock=()=>new Date().toISOString();
const opts=(values,selected,labeler=(x)=>x)=>values.map(v=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(labeler(v))}</option>`).join('');
const actionBtn=(label,action,extra='',cls='btn small')=>`<button class="${cls}" data-intel-action="${action}" ${extra}>${label}</button>`;
const pill=(label,color='cyan')=>`<span class="intel-pill intel-${color}">${esc(label)}</span>`;
const nodeChip=(n)=>`<button class="object-chip" data-node="${esc(n.id)}"><span class="object-light" style="background:${COLORS[n.type]||'#d8e6f3'}"></span><b>${esc(n.label)}</b><small>${esc(n.type)}</small></button>`;
const nodeSelect=(id,val)=>`<select class="select" id="${esc(id)}"><option value="">Select an entity…</option>${nodes().slice().sort((a,b)=>a.label.localeCompare(b.label)).map(n=>`<option value="${esc(n.id)}" ${n.id===val?'selected':''}>${esc(n.label)} · ${esc(n.type)}</option>`).join('')}</select>`;

// Derive two explicit composition rules. Proof chains are kept alongside every derived edge.
function inferredEdges(){
 const all=edges(),from=new Map();
 for(const e of all){if(!from.has(e.from))from.set(e.from,[]);from.get(e.from).push(e)}
 const out=[],seen=new Set();
 const add=(a,b,t,rule,proof)=>{const id=`inferred:${t}:${a}:${b}`;if(a===b||seen.has(id))return;seen.add(id);out.push({id,from:a,to:b,type:t,trust:'DERIVED / NOT A SOURCE FACT',inferred:true,rule,proof})};
 for(const e of all){if(e.type!=='HAS_PATHWAY')continue;
  for(const x of from.get(e.from)||[])if(x.type==='OPERATES_IN')add(e.to,x.to,'PATHWAY_IN_SECTOR','HAS_PATHWAY + OPERATES_IN',[e.id,x.id]);
  for(const x of from.get(e.to)||[])if(x.type==='SUPPORTED_BY')add(e.from,x.to,'EVIDENCED_BY','HAS_PATHWAY + SUPPORTED_BY',[e.id,x.id]);
 }
 return out;
}
function network({derived=false}={}){
 const n=nodes(),e=derived?edges().concat(inferredEdges()):edges(),m=new Map(n.map(x=>[x.id,x]));
 const adj=new Map(n.map(x=>[x.id,[]]));
 for(const link of e){if(!m.has(link.from)||!m.has(link.to))continue;
  adj.get(link.from).push({to:link.to,link,forward:true});
  adj.get(link.to).push({to:link.from,link,forward:false});
 }
 return {nodes:n,edges:e,map:m,adj};
}
function walkPaths(start, net, {depth=2,relation='*',endType='*',max=140}={}){
 const seen=new Set([start]),pending=[{id:start,path:[]}],out=[];
 while(pending.length && out.length<max){const cur=pending.shift();if(cur.path.length>=depth)continue;
  for(const arc of net.adj.get(cur.id)||[]){if(relation!=='*' && arc.link.type!==relation)continue;
   if(cur.path.some(p=>p.from===arc.to||p.to===arc.to)||arc.to===start)continue;
   const step={from:cur.id,to:arc.to,edge:arc.link,forward:arc.forward},path=[...cur.path,step],node=net.map.get(arc.to);
   if((endType==='*'||node?.type===endType)&&path.length<=depth)out.push({start,end:arc.to,path});
   if(!seen.has(arc.to) && path.length<depth){seen.add(arc.to);pending.push({id:arc.to,path})}
   if(out.length>=max)break;
  }
 }
 return out;
}
function pathBetween(a,b,net,maxDepth=7){
 if(!a||!b||!net.map.has(a)||!net.map.has(b))return null;
 if(a===b)return [];
 const queue=[{id:a,path:[]}],seen=new Set([a]);
 while(queue.length){const cur=queue.shift();if(cur.path.length>=maxDepth)continue;
  for(const arc of net.adj.get(cur.id)||[]){if(seen.has(arc.to))continue;
   const step={from:cur.id,to:arc.to,edge:arc.link,forward:arc.forward},path=cur.path.concat(step);
   if(arc.to===b)return path;seen.add(arc.to);queue.push({id:arc.to,path});
  }
 }
 return null;
}
function pathHtml(path,net,compact=false){
 if(!path?.length)return '<span class="small">No steps</span>';
 const pieces=[nodeChip(net.map.get(path[0].from))];
 for(const s of path){pieces.push(`<span class="rel-arrow" title="${esc(s.edge.rule||s.edge.trust||'')}" >${s.forward?'→':'←'} ${esc(s.edge.type.replaceAll('_',' '))}${s.edge.inferred?' ✧':''}</span>`);pieces.push(nodeChip(net.map.get(s.to)))}
 return `<div class="path-chain ${compact?'compact':''}">${pieces.join('')}</div>`;
}
function quickBar(){const a=network(),m=a.map,programmes=nodes().filter(n=>n.type==='Programme').length;
 return `<div class="intel-toolbar"><span class="status-dot"></span> <b>GRAPH ENGINE ONLINE</b><span>·</span><span>${formatNum(a.nodes.length)} objects</span><span>·</span><span>${formatNum(a.edges.length)} asserted links</span><span>·</span><span>${inferredEdges().length} derived links</span><span class="intel-toolbar-right">${programmes} recorded pathways · snapshot ${esc(BASE.metadata?.catalogueAsOf||'unknown')}</span></div>`;
}
function defaultPair(){const net=network();for(const p of nodes().filter(x=>x.type==='Programme')){
  const emp=net.edges.find(e=>e.type==='HAS_PATHWAY'&&e.to===p.id),ev=net.edges.find(e=>e.type==='SUPPORTED_BY'&&e.from===p.id);
  if(emp&&ev)return [emp.from,ev.to];
 }return ['', ''];}
const PAIR=defaultPair();
state.lineageId=state.lineageId||PAIR[0];
state.pathFrom=state.pathFrom||PAIR[0];
state.pathTo=state.pathTo||PAIR[1];

function queryPage(){
 const q=state.query,net=network({derived:q.includeDerived}),start=net.nodes.filter(n=>(q.sourceType==='*'||n.type===q.sourceType)&&(!q.search||`${n.label} ${n.id} ${n.attrs?.specialty||''}`.toLowerCase().includes(q.search.toLowerCase())));
 let results=[];for(const n of start){if(results.length>=120)break;results.push(...walkPaths(n.id,net,{depth:Number(q.maxDepth),relation:q.relation,endType:q.targetType,max:120-results.length}))}
 const unique=new Set();results=results.filter(r=>{const k=r.start+'|'+r.end+'|'+r.path.map(p=>p.edge.type).join(':');if(unique.has(k))return false;unique.add(k);return true});
 const sources=net.nodes.filter(n=>n.type===q.sourceType).length;
 return `${headings('Graph query lab','Execute bounded, typed relationship traversals over your actual ontology. Derived edges are optional and are never merged into the source facts.',actionBtn('⇩ Export query results','export-query'))}${quickBar()}
 <div class="intel-pagegrid"><section class="panel intel-query-panel"><div class="intel-cardtitle"><div><span class="eyebrow">QUERY CONSTRUCTOR / QL-01</span><h2>Traverse the operational graph</h2></div>${pill('Typed graph search')}</div>
 <div class="query-form"><div class="form-item"><label>Starting object type</label><select class="select" id="q-source">${opts(['*',...TYPES],q.sourceType,x=>x==='*'?'All types':x)}</select></div>
 <div class="form-item"><label>Relationship</label><select class="select" id="q-relation">${opts(['*',...Object.keys(BASE.schema.linkRules),...(q.includeDerived?Object.keys(RULENAMES):[])],q.relation,x=>x==='*'?'Any relationship':x.replaceAll('_',' '))}</select></div>
 <div class="form-item"><label>End object type</label><select class="select" id="q-target">${opts(['*',...TYPES],q.targetType,x=>x==='*'?'All types':x)}</select></div>
 <div class="form-item"><label>Maximum hops</label><select class="select" id="q-depth">${opts(['1','2','3','4'],String(q.maxDepth),x=>`${x} ${x==='1'?'hop':'hops'}`)}</select></div>
 <div class="form-item query-search"><label>Optional source label filter</label><input class="input" id="q-search" maxlength="120" placeholder="e.g. Quantem, Turner, Aon" value="${esc(q.search)}"></div>
 </div>
 <label class="checkline"><input type="checkbox" id="q-derived" ${q.includeDerived?'checked':''}> Include explicitly labelled rule-derived connections</label>
 <div class="row wrap" style="margin-top:18px">${actionBtn('Run query ↗','run-query','','btn primary')}${actionBtn('Employer → pathway → evidence','query-preset-evidence')}${actionBtn('Sectors → employers','query-preset-sector')}</div>
 <div class="code-query"><span class="eyebrow">EXECUTION PLAN</span><code>MATCH (${esc(q.sourceType)})-[${esc(q.relation==='*'?'ANY':q.relation)}*1..${esc(q.maxDepth)}]-&gt;(${esc(q.targetType)})</code><span class="small">Relationship direction is shown in each returned path. Engine traverses both directions for discovery.</span></div>
 </section>
 <aside class="panel"><span class="eyebrow">EXECUTION / RESULT SET</span><div class="bigmetric">${results.length}${results.length===120?'+':''}</div><div class="small">Connected paths found, limited to 120 on screen</div><div class="mini-stat"><span>Source candidates</span><b>${sources}</b></div><div class="mini-stat"><span>Filtered source objects</span><b>${start.length}</b></div><div class="mini-stat"><span>Derived rule links</span><b>${q.includeDerived?inferredEdges().length:0}</b></div><div class="intel-note"><b>Evidence ≠ a live vacancy.</b> These edges refer to the dated ATLAS research snapshot. Programmes may be historical or unverified.</div></aside></div>
 <section class="panel intel-results"><div class="intel-cardtitle"><div><span class="eyebrow">MATCHED PATHS</span><h2>Relationship results</h2></div>${pill(`${results.length}${results.length===120?'+':''} pathways`)}</div>
 ${results.length?`<div class="result-list">${results.map((r,i)=>`<article class="query-result"><div class="row between wrap"><div class="row"><span class="result-index">${String(i+1).padStart(3,'0')}</span>${pill(`${r.path.length} HOPS`,'blue')}${r.path.some(p=>p.edge.inferred)?pill('DERIVED','violet'):pill('SOURCE LINKS','green')}</div><div class="row">${actionBtn('Pin ending object','pin-node',`data-id="${esc(r.end)}"`)}${actionBtn('Inspect','inspect',`data-id="${esc(r.end)}"`)}</div></div>${pathHtml(r.path,net,true)}</article>`).join('')}</div>`:'<div class="empty-intel">No matching paths. Widen your starting type, relationship type or search filter.</div>'}</section>`;
}
function lineagePage(){
 const net=network({derived:true}),n=net.map.get(state.lineageId),adj=n?(net.adj.get(n.id)||[]):[],docs=adj.filter(s=>s.link.type==='SUPPORTED_BY'||s.link.type==='EVIDENCED_BY');
 const path=pathBetween(state.pathFrom,state.pathTo,net,7);
 const recordEvidence=n?collectEvidence(n.id,net):[];
 return `${headings('Lineage & pathfinder','Trace provenance and shortest connection chains across employers, programmes, sources and sectors.',actionBtn('Open visual graph','plot-path'))}${quickBar()}
 <div class="intel-2cols"><section class="panel"><div class="intel-cardtitle"><div><span class="eyebrow">RELATIONSHIP TRACER / PATH-01</span><h2>Shortest connection path</h2></div>${pill('BFS · up to 7 hops')}</div>
 <div class="path-filters"><div class="form-item"><label>Source object</label>${nodeSelect('path-from',state.pathFrom)}</div><div class="form-item"><label>Destination object</label>${nodeSelect('path-to',state.pathTo)}</div></div>
 <div class="row wrap" style="margin:15px 0">${actionBtn('Trace path ↗','trace-path','','btn primary')}${actionBtn('Plot in graph','plot-path')}</div>
 ${path===null?'<div class="empty-intel">No connection was found within seven hops in the available graph. Unconnected entities are not assumed related.</div>':`<div class="path-output"><div class="row between"><span class="eyebrow">DISCOVERED ROUTE</span>${pill(`${path.length} hops`,'green')}</div>${pathHtml(path,net)}${path.some(s=>s.edge.inferred)?'<div class="intel-note">✧ The trace contains an inferred relationship. Inspect its proof before using it.</div>':''}</div>`}</section>
 <section class="panel"><div class="intel-cardtitle"><div><span class="eyebrow">PROVENANCE EXPLORER / LIN-02</span><h2>Object lineage</h2></div>${pill('Source history')}</div>
 <div class="form-item"><label>Inspect object</label>${nodeSelect('lineage-select',state.lineageId)}</div>
 ${n?`<div class="lineage-entity"><div class="row between wrap"><span class="eyebrow">${esc(n.type)} / ${esc(n.id)}</span>${pill(n.trust||'UNCLASSIFIED','blue')}</div><h2>${esc(n.label)}</h2><div class="small">${esc(n.attrs?.specialty||n.attrs?.route||n.attrs?.title||'Typed ontology object')}</div></div>
 <div class="mini-stat"><span>Direct links</span><b>${adj.length}</b></div><div class="mini-stat"><span>Reachable evidence references</span><b>${recordEvidence.length}</b></div><div class="mini-stat"><span>Rule-derived links</span><b>${adj.filter(e=>e.link.inferred).length}</b></div>
 ${recordEvidence.length?`<div class="intel-source-list"><span class="eyebrow">EVIDENCE LINEAGE</span>${recordEvidence.slice(0,8).map(d=>`<div class="source-row"><b>${esc(d.label)}</b><span class="small">${esc(d.attrs?.checked||'Date not recorded')}</span>${safeUrl(d.attrs?.url)?`<a href="${esc(safeUrl(d.attrs.url))}" target="_blank" rel="noopener noreferrer">Open source ↗</a>`:''}</div>`).join('')}</div>`:'<div class="small" style="margin-top:14px">No supporting evidence nodes reachable within this object’s pathway.</div>'}
 ${actionBtn('Pin to investigation','pin-node',`data-id="${esc(n.id)}"`)} ${actionBtn('Inspect full attributes','inspect',`data-id="${esc(n.id)}"`)}`:'<div class="empty-intel">Choose an object to inspect.</div>'}</section></div>`;
}
function collectEvidence(id,net){const out=[],seen=new Set([id]),todo=[{id,depth:0}];while(todo.length){const {id:cur,depth}=todo.shift();if(depth>=2)continue;for(const arc of net.adj.get(cur)||[]){if(seen.has(arc.to))continue;seen.add(arc.to);const n=net.map.get(arc.to);if(n?.type==='Evidence')out.push(n);else if(['Employer','Programme'].includes(n?.type))todo.push({id:arc.to,depth:depth+1})}}return out}
function auditGraph(){
 const n=nodes(),e=edges(),rules=BASE.schema?.linkRules||{},map=new Map(),ids=new Set(),edgeSet=new Set(),issues=[];
 const issue=(severity,category,message,id='')=>issues.push({severity,category,message,id});
 for(const x of n){if(ids.has(x.id))issue('Critical','Duplicate entity ID',`${x.id} appears more than once`,x.id);ids.add(x.id);map.set(x.id,x);if(!BASE.schema?.types?.[x.type])issue('Critical','Unknown object type',`${x.id} has type ${x.type}`,x.id);if(!x.label||typeof x.label!=='string')issue('Critical','Missing display label',`${x.id} lacks a usable label`,x.id);if(!x.attrs||typeof x.attrs!=='object'||Array.isArray(x.attrs))issue('Warning','Properties',`${x.id} properties should be a JSON object`,x.id)}
 for(const x of e){if(!map.has(x.from)||!map.has(x.to)){issue('Critical','Dangling relationship',`${x.type} links ${x.from} → ${x.to}, but an endpoint is missing`,x.from);continue}
  const rule=rules[x.type],a=map.get(x.from),b=map.get(x.to);
  if(!rule||!Array.isArray(rule)||!((rule[0]==='*'||rule[0]===a.type)&&(rule[1]==='*'||rule[1]===b.type)))issue('Critical','Domain/range violation',`${a.type} → ${x.type} → ${b.type}`,x.from);
  const key=[x.from,x.type,x.to].join('|');if(edgeSet.has(key))issue('Warning','Duplicate relationship',`Repeated ${key}`,x.from);edgeSet.add(key)}
 const supported=new Set(e.filter(x=>x.type==='SUPPORTED_BY').map(x=>x.from));
 const documented=new Set(e.filter(x=>x.type==='DOCUMENTED_BY').map(x=>x.to));
 for(const x of n){if(x.type==='Programme'&&!supported.has(x.id))issue('Warning','Evidence gap',`${x.label} has no direct SUPPORTED_BY evidence`,x.id);
  if(x.type==='Evidence'&&!safeUrl(x.attrs?.url))issue('Warning','Evidence reference',`${x.label} has no valid URL`,x.id)}
 const evidence=n.filter(x=>x.type==='Evidence'),unchecked=evidence.filter(x=>/NOT LIVE CHECKED/i.test(x.trust||''));
 return {issues,critical:issues.filter(x=>x.severity==='Critical').length,warnings:issues.filter(x=>x.severity==='Warning').length,unchecked:unchecked.length,evidenceCount:evidence.length,programmes:n.filter(x=>x.type==='Programme').length,supportedCount:n.filter(x=>x.type==='Programme'&&supported.has(x.id)).length,types:BASE.schema.types,rules};
}
function qualityPage(){const a=auditGraph(),n=nodes(),types=Object.keys(a.types),rels=Object.entries(a.rules);const shown=a.issues.filter(x=>state.auditSeverity==='All'||x.severity===state.auditSeverity);
 return `${headings('Schema & data quality','Run integrity checks against the ontology type system, domain/range constraints, evidence references and source lineage.',actionBtn('⇩ Download audit report','export-audit'))}${quickBar()}
 <div class="kpis intel-kpis"><div class="kpi"><div class="small">OBJECT TYPES</div><div class="num">${types.length}</div><div class="desc">Declared in the schema</div></div><div class="kpi"><div class="small">RELATION RULES</div><div class="num">${rels.length}</div><div class="desc">Typed relationship signatures</div></div><div class="kpi"><div class="small">CRITICAL ISSUES</div><div class="num ${a.critical?'danger-text':'good-text'}">${a.critical}</div><div class="desc">Violations of the graph model</div></div><div class="kpi"><div class="small">WARNINGS</div><div class="num">${a.warnings}</div><div class="desc">Data completeness / duplicates</div></div></div>
 <div class="intel-2cols"><section class="panel"><div class="intel-cardtitle"><div><span class="eyebrow">MODEL DEFINITION / SCH-01</span><h2>Object taxonomy</h2></div>${pill('Schema-defined')}</div><div class="type-stack">${types.map(t=>`<div class="type-line"><span class="object-light" style="background:${COLORS[t]||'#9ac0d5'}"></span><b>${esc(t)}</b><span class="small" title="${esc(a.types[t])}">${esc(truncate(a.types[t],64))}</span><strong class="mono">${n.filter(x=>x.type===t).length}</strong></div>`).join('')}</div></section>
 <section class="panel"><div class="intel-cardtitle"><div><span class="eyebrow">DOMAIN / RANGE / SCH-02</span><h2>Relationship contracts</h2></div>${pill(`${rels.length} rules`,'blue')}</div><div class="rule-stack">${rels.map(([k,v])=>`<div class="rule-line"><span class="tag">${esc(v[0])}</span><b>${esc(k.replaceAll('_',' '))}</b><span class="tag">${esc(v[1])}</span></div>`).join('')}</div></section></div>
 <div class="intel-2cols"><section class="panel"><div class="intel-cardtitle"><div><span class="eyebrow">PROVENANCE MONITOR / QA-03</span><h2>Evidence coverage</h2></div>${pill('Dated snapshot','violet')}</div><div class="bigmetric">${a.supportedCount}<small> / ${a.programmes}</small></div><div class="small">Programmes with a direct source evidence link</div><div class="bartrack" style="margin:15px 0"><div class="bar" style="width:${a.programmes?100*a.supportedCount/a.programmes:0}%"></div></div><div class="mini-stat"><span>Evidence nodes marked not live checked</span><b>${a.unchecked}/${a.evidenceCount}</b></div><div class="intel-note">Supporting links describe historical research, not a guaranteed open apprenticeship. Check employer sources before taking action.</div></section>
 <section class="panel"><div class="intel-cardtitle"><div><span class="eyebrow">DERIVATION ENGINE / INF-04</span><h2>Explainable inference rules</h2></div>${pill(`${inferredEdges().length} relationships`,'violet')}</div><div class="type-stack"><div class="inference-rule"><b>EMPLOYER → EVIDENCE</b><span class="small">HAS_PATHWAY ∧ SUPPORTED_BY → EVIDENCED_BY</span></div><div class="inference-rule"><b>PROGRAMME → SECTOR</b><span class="small">Employer HAS_PATHWAY Programme ∧ Employer OPERATES_IN Sector → PATHWAY_IN_SECTOR</span></div></div><div class="small" style="margin-top:13px">These links are computed at runtime and never written into the authoritative edge list.</div></section></div>
 <section class="panel"><div class="intel-cardtitle"><div><span class="eyebrow">VALIDATION LOG / QA-05</span><h2>Integrity findings</h2></div><select id="audit-severity" class="select">${opts(['All','Critical','Warning'],state.auditSeverity)}</select></div>${shown.length?`<div class="audit-list">${shown.slice(0,150).map((z,i)=>`<div class="audit-row"><span class="result-index">${String(i+1).padStart(3,'0')}</span>${pill(z.severity,z.severity==='Critical'?'red':'amber')}<b>${esc(z.category)}</b><span class="audit-desc">${esc(z.message)}</span>${z.id&&lookup().has(z.id)?actionBtn('Inspect','inspect',`data-id="${esc(z.id)}"`):''}</div>`).join('')}</div>`:'<div class="empty-intel success">No findings at the selected severity. This does not prove the external research is accurate or current.</div>'}</section>`;
}
function caseList(){return Object.values(state.cases).sort((a,b)=>String(b.updated||'').localeCompare(String(a.updated||'')))}
function activeCase(){return state.cases[state.activeCase]||null}
function casesPage(){const cs=caseList(),selected=activeCase(),m=lookup();
 return `${headings('Investigation boards','Build a personal, exportable dossier of connected employers, programmes, sources and follow-up hypotheses.',actionBtn('+ New investigation','new-case','','btn primary'))}${quickBar()}
 <div class="intel-case-layout"><aside class="panel"><div class="intel-cardtitle"><div><span class="eyebrow">SAVED INVESTIGATIONS</span><h2>Case files</h2></div>${pill(`${cs.length}`)}</div><div class="case-list">${cs.map(c=>`<button class="case-button ${c.id===state.activeCase?'active':''}" data-intel-action="select-case" data-id="${esc(c.id)}"><span class="eyebrow">CASE / ${esc(c.id.slice(-5))}</span><b>${esc(c.name)}</b><small>${c.nodes?.length||0} linked objects · ${esc((c.updated||'').slice(0,10))}</small></button>`).join('')||'<p class="small">No investigations yet. Start with a target employer or a research question.</p>'}</div></aside>
 <section class="panel case-main">${selected?`<div class="row between wrap"><div><span class="eyebrow">ACTIVE INVESTIGATION / ${esc(selected.id)}</span><h2 style="font-size:24px;margin:6px 0">${esc(selected.name)}</h2></div><div class="row wrap">${actionBtn('Graph view','plot-case')}${actionBtn('⇩ Export dossier','export-case')}${actionBtn('Delete case','delete-case','','btn small danger')}</div></div>
 <p class="small" style="margin:12px 0">This is a private browser-side workspace. Added links are only evidence of a connection if that connection exists in the source graph.</p>
 <div class="form-item"><label>Research notes / hypotheses</label><textarea class="textarea case-notes" id="case-notes" rows="5" placeholder="Research question, source validation, next action…">${esc(selected.notes||'')}</textarea></div><div class="row wrap" style="margin:12px 0">${actionBtn('Save notes','save-case-notes','','btn primary')}<span class="small">No cloud synchronisation</span></div>
 <div class="case-add"><div class="form-item"><label>Add ontology object</label>${nodeSelect('case-add-node','')}</div>${actionBtn('Pin object','pin-selected','','btn primary')}</div>
 <div class="intel-cardtitle" style="margin-top:22px"><div><span class="eyebrow">DOSSIER OBJECTS</span><h3>Saved intelligence entities</h3></div>${pill(`${selected.nodes?.length||0} pinned`)}</div>
 <div class="case-objects">${(selected.nodes||[]).map(id=>m.get(id)).filter(Boolean).map(n=>`<div class="case-object"><div>${nodeChip(n)}<div class="small" style="margin-top:4px">${esc(n.attrs?.specialty||n.attrs?.route||'Ontology entity')}</div></div><div class="row">${actionBtn('Inspect','inspect',`data-id="${esc(n.id)}"`)}${actionBtn('×','unpin-node',`data-id="${esc(n.id)}"`)}</div></div>`).join('')||'<div class="empty-intel">This investigation is empty. Pin an employer or a source from Query Lab or add an entity above.</div>'}</div>
 </section>`:'<div class="empty-intel">Select an investigation on the left, or create a new case file.</div>'}</div>`;
}

window.atlasExtendedViews={query:queryPage,lineage:lineagePage,quality:qualityPage,cases:casesPage};
// Extend the existing inspector without altering the original profile information.
const originalDetail=renderDetail;
renderDetail=function(id){const raw=originalDetail(id),n=lookup().get(id);if(!n)return raw;
 const inferred=network({derived:true}).adj.get(id)?.filter(a=>a.edge.inferred)||[];
 return raw+`<div class="intel-inspector-footer"><span class="eyebrow">ADVANCED ANALYSIS</span><div class="row wrap" style="margin:12px 0">${actionBtn('Trace lineage','lineage-of',`data-id="${esc(id)}"`)}${actionBtn('Pin to case','pin-node',`data-id="${esc(id)}"`)}</div><div class="small">${inferred.length} inferred connections may be discoverable for this object. Inferences are not authoritative data.</div></div>`;
};
// Focus the graphical explorer on active case records and recorded path traces.
const nativeGraphSubset=graphSubset;
graphSubset=function(){
 if(!['Investigation board','Path trace'].includes(state.graphMode))return nativeGraphSubset();
 const net=network(),ids=new Set();
 if(state.graphMode==='Path trace')for(const s of state.pathTrace){ids.add(s.from);ids.add(s.to)}
 if(state.graphMode==='Investigation board')for(const id of activeCase()?.nodes||[])ids.add(id);
 const graphEdges=net.edges.filter(e=>ids.has(e.from)&&ids.has(e.to));
 return {n:net.nodes.filter(n=>ids.has(n.id)).slice(0,95),e:graphEdges};
};

// Delegated UI handlers for the investigative workspaces.
document.addEventListener('click',(ev)=>{
 const b=ev.target.closest('[data-intel-action]');if(!b)return;
 const a=b.dataset.intelAction,id=b.dataset.id;
 if(a==='inspect'){showDetail(id);return}
 if(a==='run-query'){
  state.query={sourceType:$('#q-source').value,relation:$('#q-relation').value,targetType:$('#q-target').value,maxDepth:parseInt($('#q-depth').value,10),search:$('#q-search').value.trim(),includeDerived:$('#q-derived').checked};render();return;
 }
 if(a==='query-preset-evidence'){state.query={sourceType:'Employer',relation:'*',targetType:'Evidence',maxDepth:2,search:'',includeDerived:false};render();return}
 if(a==='query-preset-sector'){state.query={sourceType:'Sector',relation:'OPERATES_IN',targetType:'Employer',maxDepth:1,search:'',includeDerived:false};render();return}
 if(a==='trace-path'){state.pathFrom=$('#path-from').value;state.pathTo=$('#path-to').value;render();return}
 if(a==='plot-path'){if(state.view==='lineage'){state.pathFrom=$('#path-from').value;state.pathTo=$('#path-to').value}let route=pathBetween(state.pathFrom,state.pathTo,network(),7);if(!route?.length){toast('No source relationship path found to plot',true);return}state.pathTrace=route;state.graphMode='Path trace';setView('graph');return}
 if(a==='lineage-of'){state.lineageId=id;closeModal();setView('lineage');return}
 if(a==='export-query'){
  const q=state.query,net=network({derived:q.includeDerived}),starts=net.nodes.filter(n=>q.sourceType==='*'||n.type===q.sourceType).filter(n=>!q.search||n.label.toLowerCase().includes(q.search.toLowerCase()));let res=[];for(const n of starts){res.push(...walkPaths(n.id,net,{depth:q.maxDepth,relation:q.relation,endType:q.targetType,max:500-res.length}));if(res.length>=500)break}
  exportFile('ATLAS_V6_Query_Results.json',JSON.stringify({query:q,exportedAt:v6Clock(),results:res.map(r=>({start:r.start,end:r.end,steps:r.path.map(p=>({from:p.from,to:p.to,type:p.edge.type,edgeId:p.edge.id,inferred:!!p.edge.inferred,proof:p.edge.proof||[]}))}))},null,2),'application/json');toast('Query results exported');return;
 }
 if(a==='export-audit'){exportFile('ATLAS_V6_Audit.json',JSON.stringify({time:v6Clock(),dataAsOf:BASE.metadata?.catalogueAsOf,summary:auditGraph()},null,2),'application/json');toast('Integrity report exported');return}
 if(a==='new-case'){
  const name=prompt('Name your investigation (e.g. 2027 QS degree apprenticeships):');if(!name?.trim())return;const title=name.trim().slice(0,100),id='case-'+Date.now();state.cases[id]={id,name:title,notes:'',nodes:[],created:v6Clock(),updated:v6Clock()};state.activeCase=id;render();toast('Investigation created');return;
 }
 if(a==='select-case'){state.activeCase=id;render();return}
 if(a==='pin-node'||a==='pin-selected'){
  let nodeId=id||$('#case-add-node')?.value;if(!nodeId||!lookup().has(nodeId)){toast('Select a valid entity',true);return}
  if(!activeCase()){const newId='case-'+Date.now();state.cases[newId]={id:newId,name:'Working investigation',notes:'',nodes:[],created:v6Clock(),updated:v6Clock()};state.activeCase=newId}
  const c=activeCase();if(!c.nodes.includes(nodeId))c.nodes.push(nodeId);c.updated=v6Clock();save();if(state.view==='cases')render();toast('Entity pinned to investigation');return;
 }
 if(a==='unpin-node'){const c=activeCase();if(c){c.nodes=c.nodes.filter(x=>x!==id);c.updated=v6Clock();render();}return}
 if(a==='save-case-notes'){const c=activeCase();if(c){c.notes=$('#case-notes').value;c.updated=v6Clock();save();toast('Notes saved to this browser')}return}
 if(a==='delete-case'){const c=activeCase();if(c&&confirm(`Delete local case "${c.name}"?`)){delete state.cases[c.id];state.activeCase=caseList()[0]?.id||'';render()}return}
 if(a==='plot-case'){if(!activeCase()?.nodes?.length){toast('Pin at least one entity first',true);return}state.graphMode='Investigation board';setView('graph');return}
 if(a==='export-case'){const c=activeCase();if(!c)return;const m=lookup(),ids=new Set(c.nodes);exportFile('ATLAS_V6_Case_'+c.id+'.json',JSON.stringify({exportedAt:v6Clock(),case:c,nodes:Array.from(ids).map(id=>m.get(id)).filter(Boolean),edges:edges().filter(e=>ids.has(e.from)&&ids.has(e.to)),warning:'May include personal research notes. Do not publish a private dossier.'},null,2),'application/json');toast('Private case dossier exported');return}
});
document.addEventListener('change',(ev)=>{
 if(ev.target.id==='lineage-select'){state.lineageId=ev.target.value;render()}
 if(ev.target.id==='audit-severity'){state.auditSeverity=ev.target.value;render()}
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Enter'&&ev.target.id==='q-search'){ev.preventDefault();$('#main-content [data-intel-action="run-query"]')?.click()}
});
// Reuse existing graph renderer and persistence mechanisms.
render();
