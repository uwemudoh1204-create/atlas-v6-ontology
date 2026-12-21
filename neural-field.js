/* ATLAS V9 Neural Field / Chronology Observatory.
   A browser-native original renderer; no external graphics dependencies, no simulated web facts.
   Uses the actual V4/V8 public ontology + specifically reviewed office augmentation. */
'use strict';
(() => {
 const sectorColors=['#ff685c','#ffc86b','#aff85b','#6eece8','#7bafff','#bb93ff','#f88dcb','#f9a24f','#5cd6a6','#f0e77b','#a2b7ff'];
 const F={view:null,group:'All sectors',search:'',style:'universe',time:2,showEdges:true,motion:!matchMedia('(prefers-reduced-motion:reduce)').matches,density:100,focus:null,hover:null,lastQuery:'',screen:[],nodes:[],nodeById:new Map(),links:[],sectors:[],lastTimelineText:'',activeId:null};
 const stamp=n=>String(n.attrs?.sourceChecked||n.attrs?.sourceSnapshot||n.attrs?.checked||n.attrs?.snapshot||n.attrs?.checkedAt||'');
 const month=n=>{const d=stamp(n);return d.startsWith('2026-11')?0:d.startsWith('2026-12')?1:2};
 const esc=s=>h(String(s??''));
 const SECTORS=()=>app.sectors.map(n=>n.label);
 const sectorName=n=>n.type==='Sector'?n.label:n.attrs?.sector||((app.map.get(outgoing(n.id,'OPERATES_IN')[0]?.to))?.label)||'Other';
 const nfColor=n=>n.type==='Programme'?'#ffe79a':n.type==='Evidence'?'#c4ffe1':n.type==='Office'?'#fca4ca':n.type==='Region'?'#b5c0ff':sectorColors[Math.max(0,SECTORS().indexOf(sectorName(n)))%sectorColors.length];
 const nfHead=()=>`<div class="nf-heading"><div><div class="nf-kicker">⎔ ATLAS / DEEP KNOWLEDGE SYSTEMS / OBSERVATORY 09</div><h1>Neural Field <span style="color:#6de5ee;font-weight:400">/ Ontology Cosmos</span></h1><p>Real entity relationships projected as a navigable three-dimensional field. Select any object to trace its source lineage, linked objects and available evidence.</p></div><span class="nf-badge"><i></i> LOCAL GRAPH ENGINE · ${fmt(app.d.nodes.length)} OBJECTS</span></div>`;
 function nfPage(){
  const sectorOpts=['All sectors',...SECTORS()].map(s=>`<option value="${esc(s)}" ${s===F.group?'selected':''}>${esc(s)}</option>`).join('');
  const legend=SECTORS().map((name,i)=>`<button class="nf-sector-item" data-nf-sector="${esc(name)}" title="Focus on ${esc(name)}"><i style="background:${sectorColors[i%sectorColors.length]};color:${sectorColors[i%sectorColors.length]}"></i><span>${esc(name)}</span><b>${employersForSector(name).length}</b></button>`).join('');
  return `<div class="nf-shell">${nfHead()}<div class="nf-layout">
   <aside class="nf-panel nf-left" aria-label="Neural field controls">
     <div class="nf-layer">PERCEPTION CONTROLS</div>
     <div class="nf-field"><label for="nf-find">Search the ontology</label><input type="text" id="nf-find" placeholder="Firm, entity, sector, evidence…" maxlength="90" value="${esc(F.search)}"></div>
     <div class="nf-field"><label for="nf-sector">Active sector constellation</label><select id="nf-sector">${sectorOpts}</select></div>
     <div class="nf-layer">DISPLAY MODES</div>
     <div class="nf-preset-grid"><button data-nf-view="universe" class="nf-chip ${F.style==='universe'?'active':''}">◈ COSMOS</button><button data-nf-view="trace" class="nf-chip ${F.style==='trace'?'active':''}">⌁ TRACE</button><button data-nf-view="chronicle" class="nf-chip ${F.style==='chronicle'?'active':''}">◷ TIME</button></div>
     <div class="nf-field"><label for="nf-density">Object sampling <span id="nf-density-label">${F.density}%</span></label><input id="nf-density" type="range" min="10" max="100" step="10" value="${F.density}"></div>
     <div class="nf-field"><label style="display:flex;align-items:center;gap:7px"><input id="nf-link-toggle" type="checkbox" ${F.showEdges?'checked':''}> Draw source relationships</label><label style="display:flex;align-items:center;gap:7px"><input id="nf-motion-toggle" type="checkbox" ${F.motion?'checked':''}> Ambient rotation</label></div>
     <div class="nf-layer">DISCOVER CONSTELLATIONS</div><div class="nf-sector-list">${legend}</div>
     <button id="nf-reset" class="nf-action secondary">⟲ RESET CAMERA & FILTERS</button>
     <button id="nf-query-open" class="nf-action">⎔ OPEN ULTRON COPILOT</button>
     <div class="nf-crosshair-notice">ROTATE: DRAG<br>ZOOM: SCROLL / CONTROLS<br>PAN: SHIFT + DRAG<br>SELECT: CLICK AN OBJECT<br>SPACE: PAUSE MOTION</div>
   </aside>
   <section class="nf-universe" aria-label="Interactive ontology 3D projection">
    <canvas id="nf-canvas" role="img" aria-label="Rotatable and zoomable graphical ontology of company, sector, office, programme and evidence nodes"></canvas>
    <div class="nf-center-cross" aria-hidden="true"></div>
    <div class="nf-viewport-hud"><div class="nf-hud-label"><strong id="nf-mode-label">THE NEURAL FIELD</strong><span id="nf-object-count">INDEXING ${fmt(app.d.nodes.length)} OBJECTS</span><br><em id="nf-hover-label">ELEVEN SECTOR CLUSTERS · SOURCE GRAPH</em></div><div class="nf-viewport-actions"><button id="nf-zoom-in" title="Zoom in">+</button><button id="nf-zoom-out" title="Zoom out">−</button><button id="nf-fit" title="Reset camera">⌖</button><button id="nf-play" title="Toggle animation">${F.motion?'Ⅱ':'▶'}</button></div></div>
    <div class="nf-bottom-hud"><div class="nf-legend"><span><b id="nf-visible-count">${fmt(app.d.nodes.length)}</b> NODES DISPLAYED</span><span>● SECTOR ANCHORS &nbsp;·&nbsp; <span style="color:#6fe8e8">●</span> EMPLOYERS &nbsp;·&nbsp; <span style="color:#f6d28b">●</span> PROGRAMMES &nbsp;·&nbsp; <span style="color:#88f0ba">●</span> EVIDENCE</span><span>PROJECTION / 3D</span></div>
    <div class="nf-temporal"><div class="nf-time-head"><span>◷ AS-OF SOURCE DATE FILTER <span style="color:#688ba6">(NOT AN EVENT HISTORY)</span></span><b id="nf-time-status">${['NOVEMBER 2026 SOURCES','THROUGH DECEMBER 2026','ALL DATED + UNDATED RECORDS'][F.time]}</b></div><input id="nf-time" aria-label="Filter graph by available source-check dates" type="range" min="0" max="2" step="1" value="${F.time}"><div class="nf-marks"><span>07 NOV / SNAPSHOT</span><span>20 DEC / OFFICE SOURCES</span><span>ALL RECORDS</span></div></div></div>
   </section>
   <aside class="nf-panel nf-right" aria-label="Object investigation and intelligence">
      <div class="nf-agent"><div class="nf-entity-face" aria-hidden="true"><div class="helmet"></div><div class="helm-line"></div><div class="eye l"></div><div class="eye r"></div><div class="core"></div></div><div><b>ULTRON / SENTINEL</b><small id="nf-agent-message">PERCEIVING GRAPH<br>LOCAL RULE ENGINE ACTIVE</small><div class="nf-status-row"><span>GRAPH</span><span id="nf-agent-state">OBSERVE</span></div></div></div>
      <div class="nf-layer">OBJECT INTELLIGENCE</div><div id="nf-inspector" class="nf-profile"><div class="nf-sublabel">SELECT A SIGNAL</div><h3 class="nf-inspector-title">Everything is connected.</h3><p>Click a luminous node to inspect the exact object, its properties and relationships in the research snapshot. ULTRON will follow that selected context.</p></div>
      <div class="nf-layer">INTERROGATE KNOWLEDGE</div><div class="nf-field"><label for="nf-query">Ask the local evidence engine</label><input type="text" id="nf-query" placeholder="e.g. quantity surveying firms…" maxlength="500"></div><button class="nf-action" id="nf-ask">⌁ RUN GRAPH QUESTION</button><div class="nf-query-result" id="nf-query-result">Query results are grounded in the loaded ontology. No external AI model is silently being called.</div>
      <div class="nf-layer">EVIDENCE & OPERATIONS</div><button class="nf-action secondary" id="nf-export">⇩ EXPORT CURRENT SUBGRAPH</button><button class="nf-action secondary" id="nf-extraction">⇲ OPEN EXTRACTION LAB</button>
      <div class="nf-small">SOURCE DATE ≠ EVENT DATE<br>FIT INDEX ≠ ADMISSION PROBABILITY<br>AI STATUS: <span id="nf-ai-state">${app.health?.ai_connected?'PRIVATE MODEL CONNECTED':'LOCAL RULES ONLY'}</span></div>
   </aside>
  </div></div>`;
 }
 function seed(n){let v=2166136261;for(let i=0;i<n.length;i++){v^=n.charCodeAt(i);v=Math.imul(v,16777619)}return (v>>>0)/4294967296}
 function hashInt(s,a=1){return seed(s+'|'+a)}
 function makeScene(){
  const sectors=SECTORS();const anchor=new Map();sectors.forEach((s,i)=>{let t=i*2.399963+0.1;let rr=260+38*Math.sin(i*4.5);anchor.set(s,{x:Math.cos(t)*rr,y:Math.sin(t)*rr*.67,z:(i-5)*32})});
  F.nodes=app.d.nodes.map(n=>{const sect=sectorName(n);const a=anchor.get(sect)||{x:0,y:0,z:0};let x,y,z;const u=hashInt(n.id,1),v=hashInt(n.id,2),w=hashInt(n.id,3),phi=2*Math.PI*u,cosT=2*v-1,rad=Math.pow(w,.43)*105;
   if(n.type==='Sector'){x=a.x;y=a.y;z=a.z}
   else if(n.type==='Employer'){x=a.x+Math.cos(phi)*Math.sqrt(1-cosT*cosT)*rad;y=a.y+Math.sin(phi)*Math.sqrt(1-cosT*cosT)*rad;z=a.z+cosT*rad}
   else{let owner=incoming(n.id,'HAS_PATHWAY')[0]?.from||incoming(n.id,'SUPPORTED_BY')[0]?.from||incoming(n.id,'HAS_OFFICE')[0]?.from||incoming(n.id,'OPERATES_IN')[0]?.from||incoming(n.id)[0]?.from;
     if(n.type==='Evidence')owner=incoming(n.id,'SUPPORTED_BY')[0]?.from||owner;
     const found=app.map.get(owner);const ac=anchor.get(found?sectorName(found):sect)||a;x=ac.x+Math.cos(phi)*(115+50*w);y=ac.y+Math.sin(phi)*(85+55*v);z=ac.z+cosT*145}
   return{id:n.id,label:n.label,type:n.type,sector:sect,col:nfColor(n),x,y,z,r:n.type==='Sector'?6.6:n.type==='Employer'?2.45:n.type==='Programme'?4:n.type==='Evidence'?3.2:2.7,when:month(n),n};
  });F.nodeById=new Map(F.nodes.map(n=>[n.id,n]));F.links=app.edges.filter(e=>F.nodeById.has(e.from)&&F.nodeById.has(e.to));F.sectors=sectors;
 }
 class FieldView{
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.rotX=-.17;this.rotY=.08;this.zoom=1;this.panX=0;this.panY=0;this.frame=0;this.dead=false;this.drag=null;this.last=0;this.idle=true;this.cache=[];this.searchIds=new Set();this.focusIds=new Set();this.w=0;this.height=0;this.t=0;this.onResize=()=>this.resize();this.onDown=e=>this.pointerDown(e);this.onMove=e=>this.pointerMove(e);this.onUp=e=>this.pointerUp(e);this.onWheel=e=>{e.preventDefault();this.zoom=clamp(this.zoom*(e.deltaY<0?1.1:.9),.33,3.8)};
   canvas.addEventListener('pointerdown',this.onDown);canvas.addEventListener('pointermove',this.onMove);canvas.addEventListener('pointerup',this.onUp);canvas.addEventListener('pointercancel',this.onUp);canvas.addEventListener('wheel',this.onWheel,{passive:false});window.addEventListener('resize',this.onResize);this.resize();this.loop(0);
  }
  resize(){if(this.dead)return;const box=this.canvas.getBoundingClientRect();this.w=Math.max(10,box.width);this.height=Math.max(10,box.height);const ratio=Math.min(devicePixelRatio||1,2);this.canvas.width=this.w*ratio;this.canvas.height=this.height*ratio;this.ctx.setTransform(ratio,0,0,ratio,0,0)}
  coord(e){const b=this.canvas.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}}
  hit(x,y){let best=null,dist=Infinity;for(const n of this.cache){if(!n.visible)continue;const d=(n.sx-x)**2+(n.sy-y)**2;if(d<Math.max(50,(n.size+8)**2)&&d<dist){dist=d;best=n}}return best}
  pointerDown(e){this.canvas.setPointerCapture(e.pointerId);const p=this.coord(e);this.drag={x:p.x,y:p.y,moved:false,shift:e.shiftKey};this.idle=false;this.canvas.style.cursor='grabbing'}
  pointerMove(e){const p=this.coord(e);if(this.drag){const dx=p.x-this.drag.x,dy=p.y-this.drag.y;if(Math.abs(dx)+Math.abs(dy)>1)this.drag.moved=true;if(this.drag.shift){this.panX+=dx;this.panY+=dy}else{this.rotY+=dx*.006;this.rotX=clamp(this.rotX+dy*.004,-1.5,1.5)}this.drag.x=p.x;this.drag.y=p.y}
   else{const hit=this.hit(p.x,p.y);if(F.hover!==hit?.id){F.hover=hit?.id||null;const note=document.getElementById('nf-hover-label');if(note)note.textContent=hit?`${hit.type.toUpperCase()} / ${hit.label.slice(0,54)}`:'ELEVEN SECTOR CLUSTERS · SOURCE GRAPH';this.canvas.style.cursor=hit?'pointer':'grab'}}}
  pointerUp(e){if(!this.drag)return;const p=this.coord(e);if(!this.drag.moved){const hit=this.hit(p.x,p.y);if(hit)nfSelect(hit.id)}this.drag=null;this.idle=true;this.canvas.style.cursor='grab'}
  transform(n){const c=Math.cos(this.rotY),s=Math.sin(this.rotY),a=n.x*c+n.z*s,z=n.z*c-n.x*s;const cp=Math.cos(this.rotX),sp=Math.sin(this.rotX),y=n.y*cp-z*sp,zz=z*cp+n.y*sp;let period=0;
   if(F.style==='chronicle'){const sourceX=F.time===0?0:F.time===1?(n.when===0?-185:185):(n.when===0?-255:n.when===1?70:315);const spread=(hashInt(n.id,11)-.5)*125;const ly=F.sectors.indexOf(n.sector);period=1;const vx=(sourceX+spread)*c+zz*s;return{x:vx,y:(ly-5)*43+(hashInt(n.id,12)-.5)*55,z:zz}}
   return{x:a,y,z:zz}}
  eligible(n){if(F.group!=='All sectors'&&n.sector!==F.group&&n.type!=='Sector')return false;if(F.time===0&&n.when!==0)return false;if(F.time===1&&n.when>1)return false;if(F.density<100&&n.type==='Employer'&&hashInt(n.id,98)*100>F.density)return false;if(F.search){return n.label.toLowerCase().includes(F.search)||n.sector.toLowerCase().includes(F.search)||this.focusIds.has(n.id)}return true}
  setHighlights(){this.focusIds.clear();if(F.focus){this.focusIds.add(F.focus);for(const e of app.edges){if(e.from===F.focus)this.focusIds.add(e.to);if(e.to===F.focus)this.focusIds.add(e.from)}if(F.style==='trace'){const a=[...this.focusIds];for(const id of a){for(const e of app.edges){if(e.from===id||e.to===id)this.focusIds.add(e.from===id?e.to:e.from)}}}}}
  render(){const c=this.ctx,w=this.w,H=this.height;c.fillStyle='#030917';c.fillRect(0,0,w,H);
   // Original restrained space geometry, optical bloom and 3D depth cues.
   let g=c.createRadialGradient(w*.48,H*.44,9,w*.48,H*.5,Math.max(w,H)*.72);g.addColorStop(0,'#122747');g.addColorStop(.47,'#09142b');g.addColorStop(1,'#020711');c.fillStyle=g;c.fillRect(0,0,w,H);
   for(let i=0;i<240;i++){const k=i*71.79+Math.sin(i*40.13)*213,x=(k%w+w)%w,y=((i*167.83+Math.sin(i*12.1)*89)%H+H)%H,twinkle=.2+.18*Math.sin(this.frame*.011+i*6.1);c.fillStyle=`rgba(164,205,255,${twinkle})`;c.fillRect(x,y,i%19===0?1.8:.7,i%19===0?1.8:.7)}
   c.save();c.translate(w/2+this.panX,H/2+this.panY);
   // Celestial coordinate rings rather than fabricated data relationships.
   c.strokeStyle='#79addb0d';c.lineWidth=1;for(let radius=130;radius<=520;radius+=110){c.beginPath();c.ellipse(0,0,radius*this.zoom*.95,radius*this.zoom*.55,0,0,Math.PI*2);c.stroke()}
   this.cache=[];const index=new Map();let visible=0;const fov=1050;for(const n of F.nodes){const t=this.transform(n);const pers=fov/(fov+t.z+500),scale=this.zoom*pers*1.5;const v=this.eligible(n);const item={...n,sx:t.x*scale,sy:t.y*scale,depth:t.z,size:Math.max(.8,n.r*scale),visible:v};this.cache.push(item);index.set(n.id,item);if(v)visible++}
   if(F.style==='chronicle'){
    const positions=F.time===0?[[0,'NOV 2026 / SNAPSHOT']]:F.time===1?[[-185,'NOV 2026'],[185,'DEC 2026']]:[[-255,'NOV 2026'],[70,'DEC 2026'],[315,'UNDATED']];
    c.save();c.textAlign='center';c.font='10px DM Mono, monospace';for(const [p,label] of positions){const x=p*this.zoom; c.fillStyle='#75bad4';c.fillText(label,x,-H*.36);c.strokeStyle='#3d74962b';c.beginPath();c.moveTo(x,-H*.32);c.lineTo(x,H*.34);c.stroke()}c.restore()
   }
   const focus=F.focus,dim=focus&&F.style==='trace';
   if(F.showEdges){c.lineWidth=.85;for(const e of F.links){const a=index.get(e.from),b=index.get(e.to);if(!a?.visible||!b?.visible)continue;let linkFocus=focus&&(a.id===focus||b.id===focus),traceFocus=focus&&(this.focusIds.has(a.id)&&this.focusIds.has(b.id));let alpha=dim?(traceFocus?.42:.018):linkFocus?.52:.105;if(F.style==='chronicle')alpha*=.8;c.strokeStyle=`rgba(${e.type==='SUPPORTED_BY'?'140,240,201':e.type==='HAS_PATHWAY'?'248,189,117':'111,159,209'},${alpha})`;c.beginPath();c.moveTo(a.sx,a.sy);c.lineTo(b.sx,b.sy);c.stroke()}}
   // True node records (not procedurally invented data) with sector palettes and depth.
   const ordered=this.cache.filter(n=>n.visible).sort((a,b)=>b.depth-a.depth);for(const n of ordered){const active=F.focus===n.id,near=this.focusIds.has(n.id),hover=F.hover===n.id;let fade=dim&&!near?.15:1,rr=n.size+(active?5:hover?2:0);c.globalAlpha=fade;
     if(n.type==='Sector'||active||hover){const halo=c.createRadialGradient(n.sx,n.sy,1,n.sx,n.sy,rr*4.2);halo.addColorStop(0,n.col+'80');halo.addColorStop(.36,n.col+'23');halo.addColorStop(1,n.col+'00');c.fillStyle=halo;c.beginPath();c.arc(n.sx,n.sy,rr*4.2,0,7);c.fill()}
     if(active||hover){c.strokeStyle=n.col;c.lineWidth=1.2;c.beginPath();c.arc(n.sx,n.sy,rr+7,0,7);c.stroke()}
     c.fillStyle=n.col;c.beginPath();c.arc(n.sx,n.sy,rr,0,7);c.fill();if(n.type==='Sector'){c.strokeStyle='#edf8ffaa';c.lineWidth=.8;c.stroke()}
     if(n.type==='Sector'||active||hover){c.font=(n.type==='Sector'?'600 10px Inter':'10px Inter');c.fillStyle=active||hover?'#f2faff':'#c5d9e9';c.textAlign='left';c.fillText(n.label.slice(0,32),n.sx+rr+8,n.sy+4)}
   }c.globalAlpha=1;c.restore();const count=document.getElementById('nf-visible-count');if(count)count.textContent=fmt(visible);
   const names={universe:'THE NEURAL FIELD',trace:'EVIDENCE / RELATIONSHIP TRACER',chronicle:'SOURCE CHECK CHRONICLE'};const mode=document.getElementById('nf-mode-label');if(mode)mode.textContent=names[F.style];
  }
  loop(now){if(this.dead)return;if(now-this.last>=30){this.last=now;if(F.motion&&this.idle&&F.style!=='chronicle')this.rotY+=.00052;this.frame++;this.render()}this.raf=requestAnimationFrame(t=>this.loop(t))}
  destroy(){this.dead=true;cancelAnimationFrame(this.raf);window.removeEventListener('resize',this.onResize);this.canvas.removeEventListener('pointerdown',this.onDown);this.canvas.removeEventListener('pointermove',this.onMove);this.canvas.removeEventListener('pointerup',this.onUp);this.canvas.removeEventListener('pointercancel',this.onUp);this.canvas.removeEventListener('wheel',this.onWheel)}
  fit(){this.rotX=-.17;this.rotY=.08;this.zoom=1;this.panX=0;this.panY=0}
 }
 function nfSelect(id){let n=entity(id);if(!n)return;F.focus=id;F.activeId=id;F.view?.setHighlights();const host=document.getElementById('nf-inspector');if(!host)return;const edges=expand(id);const eSources=sourceFor(n);const nearby=edges.slice(0,8);const attr=n.attrs||{};const proofLinks=[...new Set([...eSources.map(v=>v.node).filter(Boolean),...(n.type==='Evidence'?[n]:[]),...outgoing(id,'HAS_PATHWAY').flatMap(e=>outgoing(e.to,'SUPPORTED_BY').map(t=>entity(t.to)).filter(Boolean))])];const checked=stamp(n)||app.d.metadata?.catalogueAsOf||'not recorded';const trust=n.trust||'SOURCE SNAPSHOT';
  const attrs=Object.entries(attr).filter(([k,v])=>!['sourceSnapshot','sourceChecked'].includes(k)&&v!==''&&v!==null).slice(0,9).map(([k,v])=>`<div class="nf-datum"><span>${esc(k)}</span><b>${esc(String(v).slice(0,140))}</b></div>`).join('');
  host.innerHTML=`<div class="nf-sublabel">${esc(n.type.toUpperCase())} / OBJECT ${esc(id)}</div><h3 class="nf-inspector-title">${esc(n.label)}</h3><div class="nf-status-row"><span>${edges.length} RELATIONS</span><span>${eSources.length} SOURCE LINKS</span></div>${attrs||'<p>No descriptive attributes are available in this snapshot.</p>'}<div class="nf-datum"><span>Source as-of</span><b>${esc(checked)}</b></div><div class="nf-datum"><span>Trust label</span><b>${esc(trust)}</b></div><div class="nf-layer">DIRECT CONNECTIONS</div><div class="nf-links">${nearby.map(e=>`<button class="nf-link" data-nf-select="${esc(e.node.id)}"><span style="color:#78d7eb">${esc(e.type||'RELATES_TO')}</span> · ${esc(e.node.label)}</button>`).join('')||'<p class="nf-empty">No source links exist.</p>'}</div>${proofLinks.length?`<div class="nf-layer">SOURCE PROVENANCE</div>${proofLinks.slice(0,5).map(p=>{let url=secureUrl(p.attrs?.url||p.attrs?.website);return url?`<a class="nf-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">↗ ${esc(p.label)} <span style="color:#6b9cb9">(external source)</span></a>`:`<div class="nf-evidence">${esc(p.label)} — URL unavailable</div>`}).join('')}`:''}<button class="nf-action" id="nf-profile">◈ OPEN FULL ENTITY INSPECTOR</button><button class="nf-action secondary" id="nf-context">⎔ SEND CONTEXT TO ULTRON</button>`;
  const label=document.getElementById('nf-agent-message');if(label)label.innerHTML=`OBJECT RECOGNISED<br>${esc(n.label.slice(0,24)).toUpperCase()}`;const status=document.getElementById('nf-agent-state');if(status)status.textContent='ANALYSE';
 }
 function nfQuery(){const q=document.getElementById('nf-query')?.value?.trim();if(!q)return;F.lastQuery=q;const out=reasonLocal(q);const elem=document.getElementById('nf-query-result');if(elem)elem.textContent=out.text;F.search='';document.getElementById('nf-find').value='';if(out.ids?.length)nfSelect(out.ids[0]);const status=document.getElementById('nf-agent-state');if(status)status.textContent='REASONING';}
 function nfExport(){const center=F.focus,ids=center?new Set([center,...expand(center).map(e=>e.node.id)]):new Set(F.nodes.filter(n=>F.view?.eligible(n)).map(n=>n.id));const nodes=[...ids].map(id=>entity(id)).filter(Boolean);const links=app.edges.filter(e=>ids.has(e.from)&&ids.has(e.to));downloadFile('atlas_v9_ontology_subgraph.json',JSON.stringify({notice:'Public research snapshot. Derived from original source graph; no new facts inferred by rendering.',catalogueAsOf:app.d.metadata?.catalogueAsOf,exportedAt:new Date().toISOString(),nodes,links},null,2))}
 function bind(){let root=document.querySelector('.nf-shell');if(!root)return;makeScene();const canvas=root.querySelector('#nf-canvas');F.view=new FieldView(canvas);F.view.setHighlights();if(!F.activeId){const featured=app.firms.find(n=>n.label==='Howden')||app.firms.find(n=>outgoing(n.id,'HAS_PATHWAY').length);F.activeId=featured?.id||null}if(F.activeId)nfSelect(F.activeId);
  const on=(selector,event,fn)=>root.querySelector(selector)?.addEventListener(event,fn);
  on('#nf-sector','change',e=>{F.group=e.target.value;F.focus=null;F.view.setHighlights()});on('#nf-find','input',e=>{F.search=e.target.value.trim().toLowerCase();const found=F.nodes.find(n=>n.label.toLowerCase()===F.search);if(found&&F.search)nfSelect(found.id)});
  on('#nf-density','input',e=>{F.density=+e.target.value;root.querySelector('#nf-density-label').textContent=F.density+'%'});
  on('#nf-link-toggle','change',e=>{F.showEdges=e.target.checked});on('#nf-motion-toggle','change',e=>{F.motion=e.target.checked;root.querySelector('#nf-play').textContent=F.motion?'Ⅱ':'▶'});
  on('#nf-time','input',e=>{F.time=+e.target.value;root.querySelector('#nf-time-status').textContent=['NOVEMBER 2026 SOURCES','THROUGH DECEMBER 2026','ALL DATED + UNDATED RECORDS'][F.time]});
  on('#nf-query','keydown',e=>{if(e.key==='Enter'){e.preventDefault();nfQuery()}});on('#nf-ask','click',nfQuery);
  on('#nf-play','click',()=>{F.motion=!F.motion;root.querySelector('#nf-motion-toggle').checked=F.motion;root.querySelector('#nf-play').textContent=F.motion?'Ⅱ':'▶'});
  on('#nf-zoom-in','click',()=>{F.view.zoom=clamp(F.view.zoom*1.25,.33,3.8)});on('#nf-zoom-out','click',()=>{F.view.zoom=clamp(F.view.zoom*.8,.33,3.8)});on('#nf-fit','click',()=>F.view.fit());
  on('#nf-reset','click',()=>{F.search='';F.group='All sectors';F.time=2;F.density=100;F.focus=null;F.style='universe';F.view.fit();F.view.setHighlights();root.querySelector('#nf-sector').value=F.group;root.querySelector('#nf-find').value='';root.querySelector('#nf-density').value=100;root.querySelector('#nf-density-label').textContent='100%';root.querySelector('#nf-time').value=2;root.querySelector('#nf-time-status').textContent='ALL DATED + UNDATED RECORDS';root.querySelectorAll('[data-nf-view]').forEach(b=>b.classList.toggle('active',b.dataset.nfView===F.style))});
  on('#nf-query-open','click',()=>openPanel('ultron'));on('#nf-export','click',nfExport);on('#nf-extraction','click',()=>pageGo('extraction'));
  root.addEventListener('click',e=>{const target=e.target.closest('button');if(!target)return;if(target.dataset.nfSector){F.group=target.dataset.nfSector;root.querySelector('#nf-sector').value=F.group;F.focus=null;F.view.setHighlights()}if(target.dataset.nfView){F.style=target.dataset.nfView;root.querySelectorAll('[data-nf-view]').forEach(b=>b.classList.toggle('active',b===target));F.view.setHighlights()}if(target.dataset.nfSelect){nfSelect(target.dataset.nfSelect)}if(target.id==='nf-profile'&&F.focus){showNode(F.focus)}if(target.id==='nf-context'&&F.focus){const n=entity(F.focus);document.getElementById('chat-input').value=`Tell me what the source ontology establishes about ${n?.label||F.focus}, its relationship and evidence gaps.`;openPanel('ultron')}});
 }
 function shutdown(){if(F.view){F.view.destroy();F.view=null}}
 // This page replaces only the old canvas view. Other ATLAS modules and their state are retained.
 pages.cosmos=nfPage;
 const prior=pageGo;
 pageGo=function(name){if(F.view)shutdown();document.body.classList.toggle('neural-active',name==='cosmos');prior(name);if(name==='cosmos')requestAnimationFrame(bind)};
 const priorShow=showNode;showNode=function(id){priorShow(id);if(app.page==='cosmos'&&F.view&&entity(id))nfSelect(id)};
 window.addEventListener('keydown',e=>{if(app.page==='cosmos'&&e.code==='Space'&&e.target.tagName!=='INPUT'&&e.target.tagName!=='TEXTAREA'&&e.target.tagName!=='BUTTON'){e.preventDefault();F.motion=!F.motion;const play=document.getElementById('nf-play');if(play)play.textContent=F.motion?'Ⅱ':'▶'}});
 document.title='ATLAS V9 — Neural Field / ULTRON OS';
})();
