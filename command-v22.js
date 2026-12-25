/* Global object / workspace search. Deterministic ranking; no predictive outcomes or remote calls. */
(function(root,factory){const core=factory();if(typeof module==='object'&&module.exports)module.exports=core;else{root.ATLAS_COMMAND=core;core.mount(root.document,root);}})(typeof window!=='undefined'?window:globalThis,function(){'use strict';
const norm=x=>String(x??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const modules=[['signals','Signals','Market developments opportunity intelligence cross-industry hypotheses'],['operations','Operations','Commercial intelligence decision cases'],['universe','Universe','Explore industry systems'],['mind','The Mind','Neural visualisation'],['field','Ontology','Object relationship explorer'],['geo','Map','Recorded office geography'],['corpus','Companies','Employer directory'],['ingest','Research','Extract and review evidence'],['opportunities','Opportunities','Dated recruitment records and watchlist'],['coverage','Coverage','Data quality and provenance audit'],['avatar','JARVIS Live','Digital embodiment and voice conversation'],['connect','Connect AI','Configure the private JARVIS model gateway']];
function index(graph){
 const i=modules.map(([id,title,description])=>({id,title,description,type:'Workspace',name:norm(title),search:norm(title+' '+description)}));
 for(const n of graph.nodes){const attrs=n.attrs||{},description=[attrs.sector,attrs.route,attrs.city,attrs.title,attrs.status].filter(Boolean).join(' · ')||n.trust||n.type;i.push({id:n.id,title:n.label,description,type:n.type,name:norm(n.label),search:norm([n.label,n.type,description,attrs.specialty,attrs.region].filter(Boolean).join(' '))})}
 return i;
}
function search(items,q,limit=14){let query=norm(q),tokens=query.split(' ').filter(Boolean);if(!tokens.length)return items.filter(x=>x.type==='Workspace').slice(0,limit);let ranked=[];for(const x of items){if(!tokens.every(t=>x.search.includes(t)))continue;let score=x.name===query?10000:x.name.startsWith(query)?5000:x.name.includes(query)?3000:1000;score+=tokens.filter(t=>x.name.includes(t)).length*80;score+=x.type==='Employer'?35:x.type==='Workspace'?25:0;ranked.push([x,score]);}ranked.sort((a,b)=>b[1]-a[1]||a[0].title.localeCompare(b[0].title)||a[0].id.localeCompare(b[0].id));return ranked.slice(0,limit).map(x=>x[0]);}
function mount(doc,win){
 const $=id=>doc.getElementById(id),dialog=$('atlas-command'),launch=$('atlas-command-launch');if(!dialog||!launch||!win.ATLAS_V7_DATA)return;
 const items=index(win.ATLAS_V7_DATA),input=$('atlas-command-input'),results=$('atlas-command-results'),meta=$('atlas-command-count');let rows=[],active=0;
 const el=(t,cls,text)=>{let x=doc.createElement(t);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;};
 function choose(r){if(!r)return;dialog.close();if(r.type==='Workspace'){if(r.id==='connect'){doc.getElementById('open-connect')?.click();return;}doc.querySelector('.top-nav .nav-tab[data-view="'+r.id+'"]')?.click();}else win.ATLAS_NEURAL?.selectNode?.(r.id);}
 function highlight(scroll=false){for(const [i,b] of [...results.querySelectorAll('button')].entries()){b.classList.toggle('command-active',i===active);b.setAttribute('aria-current',i===active?'true':'false');if(i===active&&scroll)b.scrollIntoView({block:'nearest'});}}
 function render(){rows=search(items,input.value);active=0;results.replaceChildren();meta.textContent=input.value.trim()?rows.length+' matching results (up to 14)':'Quick access / '+rows.length+' workspaces';for(const r of rows){const b=el('button','command-row');b.type='button';const text=el('span','command-text');text.append(el('b','',r.title),el('small','',r.description));b.append(el('span','command-type',r.type),text);b.addEventListener('click',()=>choose(r));results.append(b);}if(!rows.length)results.append(el('p','command-empty','No matches. Try a company name or shorter phrase.'));highlight();}
 function open(){if(dialog.open)return;input.value='';render();dialog.showModal();input.focus();}
 launch.onclick=open;$('atlas-command-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>launch.focus());input.addEventListener('input',render);
 input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(rows.length){active=(active+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;highlight(true);}}else if(e.key==='Enter'){e.preventDefault();choose(rows[active]);}});
 doc.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='k'){e.preventDefault();open();}});
}
return{norm,index,search,mount};
});
