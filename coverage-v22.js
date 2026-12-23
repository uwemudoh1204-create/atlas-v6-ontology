/* Corpus provenance audit, computed from the public graph. No network calls. */
(function(root,factory){const core=factory();if(typeof module==='object'&&module.exports)module.exports=core;else{root.ATLAS_COVERAGE=core;core.mount(root.document,root);}})(typeof window!=='undefined'?window:globalThis,function(){'use strict';
const norm=x=>String(x??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function audit(graph){
 const nodes=new Map(graph.nodes.map(n=>[n.id,n])),rows=graph.nodes.filter(n=>n.type==='Employer').map(n=>({id:n.id,name:n.label,trust:n.trust||'Unknown',sector:n.attrs?.sector||'Unclassified',sectors:[],evidence:[],programmes:[],offices:[],relatedEvidence:[]}));
 const map=new Map(rows.map(r=>[r.id,r])),groups=new Map(),trust=new Map(),programmeEvidence=new Map();
 for(const r of rows){const key=norm(r.name);groups.set(key,(groups.get(key)||0)+1);}
 for(const n of graph.nodes){if(n.type==='Evidence')trust.set(n.trust||'Unknown',(trust.get(n.trust||'Unknown')||0)+1);}
 for(const e of graph.edges){if(e.type==='SUPPORTED_BY'&&nodes.get(e.from)?.type==='Programme'&&nodes.get(e.to)?.type==='Evidence'){if(!programmeEvidence.has(e.from))programmeEvidence.set(e.from,[]);programmeEvidence.get(e.from).push(nodes.get(e.to));}const r=map.get(e.from),to=nodes.get(e.to);if(!r||!to)continue;if(e.type==='OPERATES_IN'&&to.type==='Sector')r.sectors.push(to.label);if(e.type==='DOCUMENTED_BY'&&to.type==='Evidence')r.evidence.push(to);if(e.type==='HAS_PATHWAY'&&to.type==='Programme')r.programmes.push(to);if(e.type==='LOCATED_AT'&&to.type==='Office')r.offices.push(to);}
 const sectorMap=new Map(),counts={total:rows.length,direct:0,linked:0,programme:0,office:0,repeated:0,distinctNames:groups.size};
 for(const r of rows){
  r.sectors=[...new Set(r.sectors.length?r.sectors:[r.sector])];r.duplicate=groups.get(norm(r.name))>1;r.search=norm([r.name,r.trust,...r.sectors].join(' '));
  r.relatedEvidence=[...new Map([...r.evidence,...r.programmes.flatMap(p=>programmeEvidence.get(p.id)||[])].map(n=>[n.id,n])).values()];if(r.evidence.length)counts.direct++;if(r.relatedEvidence.length)counts.linked++;if(r.programmes.length)counts.programme++;if(r.offices.length)counts.office++;if(r.duplicate)counts.repeated++;
  for(const name of r.sectors){const s=sectorMap.get(name)||{name,total:0,direct:0,linked:0,programme:0};s.total++;if(r.evidence.length)s.direct++;if(r.relatedEvidence.length)s.linked++;if(r.programmes.length)s.programme++;sectorMap.set(name,s);}
 }
 rows.sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
 return {rows,counts,sectors:[...sectorMap.values()].sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name)),trust:[...trust].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
}
function filter(rows,{query='',mode='all',sector=''}={}){let q=norm(query);return rows.filter(r=>(!q||r.search.includes(q))&&(!sector||r.sectors.includes(sector))&&(mode==='all'||mode==='source'&&r.evidence.length>0||mode==='no-source'&&r.evidence.length===0||mode==='linked'&&r.relatedEvidence.length>0||mode==='no-linked'&&r.relatedEvidence.length===0||mode==='no-pathway'&&r.programmes.length===0||mode==='duplicate'&&r.duplicate));}
function quote(v){v=String(v??'');if(/^[\s]*[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}
function csv(rows){return [['Employer','ID','Sectors','Direct evidence count','All distinct linked evidence','Programme count','Office count','Record classification','Repeated normalized name','Evidence URLs'],...rows.map(r=>[r.name,r.id,r.sectors.join('; '),r.evidence.length,r.relatedEvidence.length,r.programmes.length,r.offices.length,r.trust,r.duplicate?'Yes':'No',r.relatedEvidence.map(n=>n.attrs?.url||'').filter(Boolean).join('; ')])].map(x=>x.map(quote).join(',')).join('\r\n');}
function mount(doc,win){
 if(!doc||!win.ATLAS_V7_DATA||!doc.getElementById('coverage-metrics'))return;
 const a=audit(win.ATLAS_V7_DATA),$=id=>doc.getElementById(id),fmt=n=>n.toLocaleString('en-GB'),el=(t,cls,txt)=>{let x=doc.createElement(t);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x;};
 const controls={query:$('coverage-search'),mode:$('coverage-filter'),sector:$('coverage-sector')};let page=0,shown=[];const size=25;
 for(const s of a.sectors.slice().sort((x,y)=>x.name.localeCompare(y.name))){let o=el('option','',s.name);o.value=s.name;controls.sector.append(o);}
 for(const [caption,value,sub] of [['Employer records',a.counts.total,'Corpus entries, not deduplicated legal entities'],['Linked evidence',a.counts.linked,'Employer or pathway evidence recorded'],['No linked evidence',a.counts.total-a.counts.linked,'No direct or pathway evidence links'],['Programme linked',a.counts.programme,'Employers with recorded career pathways'],['Repeated label',a.counts.repeated,'Possible multi-sector / duplicate records']]){let x=el('div','coverage-stat');x.append(el('span','',caption),el('b','',fmt(value)),el('small','',sub));$('coverage-metrics').append(x);}
 for(const s of a.sectors){const button=el('button','coverage-sector-row');button.type='button';button.append(el('span','coverage-sector-name',s.name),el('span','coverage-sector-value',fmt(s.linked)+' / '+fmt(s.total)));const bar=el('span','coverage-bar'),fill=el('i');fill.style.width=(s.total?s.linked/s.total*100:0)+'%';bar.append(fill);button.append(bar);button.addEventListener('click',()=>{controls.sector.value=s.name;page=0;render();$('coverage-search').focus();});$('coverage-sectors').append(button);}
 for(const [name,count] of a.trust){const row=el('div','coverage-trust-row');row.append(el('span','',name),el('b','',fmt(count)));$('coverage-trust').append(row);}
 function render(){shown=filter(a.rows,{query:controls.query.value,mode:controls.mode.value,sector:controls.sector.value});let pages=Math.max(1,Math.ceil(shown.length/size));page=Math.min(page,pages-1);$('coverage-result').textContent=fmt(shown.length)+' records';$('coverage-page').textContent=(page+1)+' / '+pages;$('coverage-prev').disabled=page===0;$('coverage-next').disabled=page>=pages-1;const tbody=$('coverage-rows');tbody.replaceChildren();
 for(const r of shown.slice(page*size,(page+1)*size)){const tr=el('tr'),name=el('td'),strong=el('b','',r.name),small=el('small','',r.sectors.join(' · ')+(r.duplicate?' · REPEATED LABEL':''));name.append(strong,small);tr.append(name);for(const n of [r.evidence.length,r.relatedEvidence.length,r.programmes.length,r.offices.length])tr.append(el('td','coverage-num',String(n)));tr.append(el('td','coverage-class',r.trust));const td=el('td'),b=el('button','coverage-inspect','Open');b.type='button';b.onclick=()=>{win.ATLAS_NEURAL?.selectNode?.(r.id);};td.append(b);tr.append(td);tbody.append(tr);}
 if(!shown.length){const tr=el('tr'),td=el('td','coverage-empty','No records match the selected filters.');td.colSpan=7;tr.append(td);tbody.append(tr);}
 }
 for(const x of Object.values(controls))x.addEventListener(x.tagName==='INPUT'?'input':'change',()=>{page=0;render();});
 $('coverage-prev').onclick=()=>{if(page>0){page--;render();}};$('coverage-next').onclick=()=>{if((page+1)*size<shown.length){page++;render();}};
 $('coverage-export').onclick=()=>{const blob=new Blob(['\ufeff'+csv(shown)],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='ATLAS-corpus-audit.csv';doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 render();
}
return {audit,filter,csv,mount,norm};
});
