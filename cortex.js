/* ATLAS CORTEX — independent scientific point-cloud renderer. Each large point is an
   ontology record. Fine samples are visual density, not additional records. */
(()=>{'use strict';
const data=window.ATLAS_V7_DATA, nodes=data.nodes, edges=data.edges, by=new Map(nodes.map((n,i)=>[n.id,i]));
const N=nodes.length, kinds=['Sector','Employer','Programme','Evidence','Office','Project'], counts=Object.fromEntries(kinds.map(k=>[k,nodes.filter(n=>n.type===k).length]));
const palettes={ember:['#ffe0aa','#e98261','#c2b3e4','#b2c7c9','#8bcbb8','#f9d98b'],verdant:['#d1f8a1','#6bba8a','#c2db99','#9bcbc0','#8dd3d5','#dceba9'],spectrum:['#e0ac70','#91a8da','#d29cba','#91c6bb','#c7db9b','#f7c9a3'],ice:['#d8f3ff','#86b4d6','#c3b5e2','#a3cad2','#b2e0dd','#f2e2c0']};
const sectorColors=['#f1a473','#dc7466','#c7999f','#a3c9b0','#f2c391','#92a7d2','#de9074','#baa7cb','#8fc5be','#e2b295','#d9bf85','#c4d4cc'];
let rng=81731;const r=()=>((rng=(1664525*rng+1013904223)>>>0)/4294967296);const mix=(a,b,t)=>a+(b-a)*t;const tau=Math.PI*2;const v=(x,y,z)=>[x,y,z];const clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
function sphere(){const y=2*r()-1,a=tau*r(),q=Math.sqrt(1-y*y),k=Math.cbrt(r());return [Math.cos(a)*q*k,y*k,Math.sin(a)*q*k]}
function hash(s){let a=2166136261;for(let i=0;i<s.length;i++)a=Math.imul(a^s.charCodeAt(i),16777619);return(a>>>0)/4294967296}
const adjacent=Array.from({length:N},()=>[]), parent=new Map();for(const e of edges){const a=by.get(e.from),b=by.get(e.to);if(a===undefined||b===undefined)continue;adjacent[a].push(b);adjacent[b].push(a);if(e.type==='OPERATES_IN'&&!parent.has(a))parent.set(a,b)}
const sectors=nodes.map((n,i)=>n.type==='Sector'?i:-1).filter(i=>i>=0), groups=new Map(sectors.map((i,j)=>[i,j]));
const cluster=nodes.map((n,i)=>groups.get(i)??groups.get(parent.get(i))??-1);
for(let p=0;p<4;p++)for(let i=0;i<N;i++)if(cluster[i]===-1){const q=adjacent[i].find(j=>cluster[j]>=0);if(q!==undefined)cluster[i]=cluster[q]}
const locs={anatomy:new Array(N),axis:new Array(N),clusters:new Array(N),flow:new Array(N)};
// Original translucent brain-inspired volume, not a medical surface.
const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>1-((x-cx)/rx)**2-((y-cy)/ry)**2-((z-cz)/rz)**2;
function envelope(x,y,z){return Math.max(ell(x,y,z,-.63,-.39,0,1.04,.91,.74),ell(x,y,z,.13,-.53,0,1.25,.95,.87),ell(x,y,z,.83,-.14,0,.90,.78,.72),ell(x,y,z,.81,.45,0,.57,.47,.53));}
function volumePoint(){for(let k=0;k<400;k++){const x=(r()*2-1)*1.82,y=-1.53+r()*2.52,z=(r()*2-1)*.96;if(envelope(x,y,z)>0)return [x,y,z];}return [0,0,0]}
const scaffoldGroups=Array.from({length:16},()=>[]), fibers=[];
const islands=[[-1.13,-.36,-.32],[-.65,-.91,.22],[-.11,-.46,-.55],[.47,-1.03,.08],[1.1,-.33,.04],[.51,.13,-.4],[-.7,.13,.26],[.91,.49,.28],[-.12,-.85,-.31],[.29,-.14,.5],[-1.25,-.22,.22],[.28,-.65,.45]];
const scColors=['#e5c287','#e4a08a','#e8c16c','#bbb9ee','#9bdc9e','#91c7e5','#b7a4ec','#d7d78f','#e6a4b4','#b6d8dd','#e3d4ba','#9ec9d0','#9ca9a8','#b1bdb4','#d3d9d1','#c8b8a7'];
function zone(p){let min=Infinity,ix=0;for(let j=0;j<islands.length;j++){const q=islands[j],d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<min){min=d;ix=j}}return min<.32?ix:12+Math.floor(r()*4)}
for(let j=0;j<72000;j++){let p;if(j<63000){p=volumePoint();if(Math.abs(p[2])<.045&&r()<.82)continue;const fissure=p[1]-.19*Math.sin(p[0]*4.3+p[2]*2)-.06;if(Math.abs(fissure)<.044&&p[0]<.7&&r()<.73)continue;}else{const u=r(),a=r()*tau,rad=(.19*(1-u)+.025)*Math.sqrt(r());p=[.43-.12*u+.13*Math.sin(u*3.1)+Math.cos(a)*rad,.59+u*.99,Math.sin(a)*rad*.8]}const z=zone(p);scaffoldGroups[z].push({p,a:r(),size:.42+r()*.55});}
// HD: preserve original seeded graph coordinates; count accepted samples.
const HD_SCAFFOLD_TARGET=85000;
{
 const savedRng=rng; rng=23978143;
 let total=scaffoldGroups.reduce((n,g)=>n+g.length,0);
 while(total<HD_SCAFFOLD_TARGET){
  let p;
  if(r()<.865){
   p=volumePoint();
   if(Math.abs(p[2])<.045&&r()<.82)continue;
   const fissure=p[1]-.19*Math.sin(p[0]*4.3+p[2]*2)-.06;
   if(Math.abs(fissure)<.044&&p[0]<.7&&r()<.73)continue;
  }else{
   const u=r(),a=r()*tau,rad=(.19*(1-u)+.025)*Math.sqrt(r());
   p=[.43-.12*u+.13*Math.sin(u*3.1)+Math.cos(a)*rad,.59+u*.99,Math.sin(a)*rad*.8];
  }
  const z=zone(p);scaffoldGroups[z].push({p,a:r(),size:.34+r()*.48});total++;
 }
 rng=savedRng;
}
// Decorative structural fibers; not ontology edges.
for(let i=0;i<1250;i++){const a=volumePoint(),d=sphere(),len=.12+r()*.36,b=a.map((v,j)=>v+d[j]*len);if(envelope(...b)<0)continue;const m=a.map((v,j)=>(v+b[j])/2+(r()-.5)*.11);fibers.push([a,m,b,zone(a)]);}
for(let i=0;i<82;i++){const u=r(),off=(r()-.5)*.22,a=[.46+off,.52+u*.21,(r()-.5)*.23],b=[.31+off*.37,1.47+r()*.10,(r()-.5)*.09];fibers.push([a,[.56+off*.65,1.06,a[2]*.65],b,12]);}
const shell=scaffoldGroups.flat(),sculptureMeshes=[];
// Optional abstract neural axis. Branches are scaffold, not source relationships.
const axisFibers=[],axisPoints=[];
const axisTransform=p=>[p[0]*.63*(1-clamp((p[1]-.55)/.92,0,1)),p[1]*.63-.83,p[2]*.63];
for(let k=0;k<90;k++){const side=k%2?1:-1,base=.03+r()*.75,depth=(r()-.5)*.32,tip=base+.35+r()*.54,width=.35+r()*.86;let path=[];for(let t=0;t<=24;t++){let u=t/24;path.push([side*width*u**1.7+.035*Math.sin(u*11+k),base+(tip-base)*u,depth*Math.sin(u*Math.PI)+.07*Math.sin(k+u*5)]);}axisFibers.push(path);for(let j=0;j<100;j++){let f=r()*24,i=Math.floor(f),u=f-i,a=path[i],b=path[Math.min(24,i+1)];axisPoints.push([mix(a[0],b[0],u)+(r()-.5)*.065,mix(a[1],b[1],u)+(r()-.5)*.05,mix(a[2],b[2],u)+(r()-.5)*.06]);}}
for(let k=0;k<4600;k++){let y=-.22+r()*2.03,rad=.045+.038*Math.sin(y*18)**2,a=r()*tau;axisPoints.push([rad*Math.cos(a)+.035*Math.sin(y*4),y,rad*Math.sin(a)])}

const cCenters=sectors.map((_,j)=>{let y=1-2*(j+.5)/sectors.length,a=j*2.399963,q=Math.sqrt(1-y*y);return [q*Math.cos(a)*2.35,y*1.85,q*Math.sin(a)*1.65]});
// Industry anchors sit on the sculpture; no biological meaning is implied.
const hCenters=sectors.map((_,j)=>{const q=islands[j%islands.length],a=j*2.399963,t=.18+.12*(j%3);return [q[0]+Math.cos(a)*t,q[1]+Math.sin(a)*t,q[2]+Math.sin(a*1.7)*.24]});
const indexKinds=Object.fromEntries(kinds.map(k=>[k,0]));
const layoutGroups=kinds.map((k,i)=>({k,x:-2.35+i*.94}));
for(let i=0;i<N;i++){
 const n=nodes[i],k=kinds.indexOf(n.type),s=cluster[i],center=hCenters[s]||[0,0,0],cc=cCenters[s]||[0,0,0],u=sphere(),f=indexKinds[n.type]++,p=(f+.5)/(counts[n.type]||1);
 const offset=n.type==='Sector'?0:n.type==='Employer'?.23:.29;
 locs.anatomy[i]=center.map((x,j)=>x+u[j]*offset);
 locs.axis[i]=k<=1?axisTransform(locs.anatomy[i]):axisPoints[Math.floor(hash(n.id)*axisPoints.length)];
 const spread=n.type==='Sector'?0:.13+(k>1?.33:.23);locs.clusters[i]=[cc[0]+u[0]*spread,cc[1]+u[1]*spread,cc[2]+u[2]*spread];
 locs.flow[i]=[layoutGroups[k]?.x??0,-2.22+4.44*p,(hash(n.id+'z')-.5)*.12];
}
// Record-linked micro clouds: one visual cloud per source record, not invented records.
const samples=[];for(let i=0;i<N;i++){const k=kinds.indexOf(nodes[i].type),num=k===0?28:k===1?12:7;for(let j=0;j<num;j++){const u=sphere(),radius=k===0?.19:k===1?.12:.10;samples.push({i,off:u.map(x=>x*radius),a:.08+r()*.31,s:.35+r()*.70})}}
let prefs={form:'anatomy',palette:'spectrum',colour:'sector',density:'full',labels:'focus',speed:1,filter:'All',shell:true,material:'hybrid'};let old='anatomy',next='anatomy',transition=1,last=0,clock=0,lastStats=null,fromPositions=null,fromShell=1,fromAngle=1,fromScale=3.65,currentAngle=1,currentScale=3.65,currentShell=1;
const get=id=>document.getElementById(id);const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n};
function changeForm(form){if(!locs[form]||form===next)return;const m=transition*transition*(3-2*transition);fromPositions=locs[next].map((b,i)=>{const a=fromPositions?.[i]||locs[old][i];return a.map((x,k)=>mix(x,b[k],m))});fromShell=currentShell;fromAngle=currentAngle;fromScale=currentScale;old=next;next=form;transition=0;prefs.form=form;const d=get('cortex-mode');if(d)d.textContent=({anatomy:'01 / NEURAL SILHOUETTE',axis:'02 / NEURAL AXIS',clusters:'03 / SECTOR CONSTELLATION',flow:'04 / RELATIONSHIP FLOW'})[form]}
function configure(){get('cortex-export')?.addEventListener('click',capture);const form=get('cortex-form');if(!form)return;if(innerWidth<600){get('cortex-controls').hidden=true;get('cortex-settings').setAttribute('aria-expanded','false')}form.onchange=()=>changeForm(form.value);for(const [id,key] of [['cortex-palette','palette'],['cortex-colour','colour'],['cortex-density','density'],['cortex-labels','labels'],['cortex-filter','filter'],['cortex-material','material']])get(id).onchange=e=>prefs[key]=e.target.value;get('cortex-speed').oninput=e=>{prefs.speed=+e.target.value;get('cortex-speed-label').textContent=prefs.speed.toFixed(1)+'×'};get('cortex-shell').onchange=e=>prefs.shell=e.target.checked;get('cortex-settings').onclick=()=>{const p=get('cortex-controls');p.hidden=!p.hidden;get('cortex-settings').setAttribute('aria-expanded',String(!p.hidden))};get('cortex-search').addEventListener('keydown',e=>{if(e.key==='Enter'){const n=window.ATLAS_NEURAL.find(e.target.value,1)[0];if(n)window.ATLAS_NEURAL.selectNode(n);get('cortex-search-result').textContent=n?'Selected / '+n.label:'No matching object'}});get('cortex-clear').onclick=()=>{prefs.filter='All';get('cortex-filter').value='All';window.ATLAS_NEURAL.clearMindSelection();get('cortex-search-result').textContent='Selection cleared'};const box=get('cortex-legend');for(let k of kinds){let row=el('div',null,'cx-key');let sw=el('i');sw.dataset.kind=k;row.append(sw,el('span',k),el('b',String(counts[k])));box.append(row)}updateLegend();get('cortex-palette').addEventListener('change',updateLegend);get('cortex-colour').addEventListener('change',updateLegend)}
function updateLegend(){document.querySelectorAll('#cortex-legend i').forEach(x=>x.style.background=prefs.colour==='sector'?'#829099':palettes[prefs.palette][kinds.indexOf(x.dataset.kind)])}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',configure);else configure();
// Fine, transparent, batched point rendering. No opaque geometry.
let rendererName='Canvas / volumetric';
const tint={ember:['#b5a18b','#d6ab87','#e7b18d','#b7a5b5','#c1b59e','#bdaea1'],verdant:['#9fb5a0','#b5cfa2','#86b4a2','#c0d1b2','#9aaea6','#c1d5ae'],ice:['#abc4d2','#8eaccc','#aec4df','#bad3dc','#9abac0','#cfdee7']};
function renderCortex(c,w,h,proj,R,alpha,palette,density,exporting){
 const step=density==='full'?1:3,px=Math.max(.75,Math.min(3.5,h/590)),mode=prefs.material;
 const isAxis=next==='axis';const project=isAxis?p=>proj(axisTransform(p)):proj;
 const colors=palette==='spectrum'?scColors:scColors.map((_,i)=>tint[palette][i%6]);
 c.save();c.globalCompositeOperation='source-over';
 if(mode!=='particles'){c.lineWidth=.40*px;c.globalAlpha=alpha*(mode==='surface'?.46:.18);for(let j=0;j<fibers.length;j++){let [a,m,b,k]=fibers[j],A=project(a),M=project(m),B=project(b);c.strokeStyle=colors[k];c.beginPath();c.moveTo(A.x,A.y);c.quadraticCurveTo(M.x,M.y,B.x,B.y);c.stroke();}}
 if(mode!=='surface')for(let k=0;k<scaffoldGroups.length;k++){c.fillStyle=colors[k];const list=scaffoldGroups[k];for(let tier=0;tier<2;tier++){c.globalAlpha=alpha*(tier?.84:.43);c.beginPath();for(let j=0;j<list.length;j+=step){const a=list[j];if((a.a>.87)!==Boolean(tier))continue;const p=project(a.p);if(p.x<0||p.x>w||p.y<0||p.y>h)continue;const size=px*a.size*p.depth*(tier?1.13:.80);c.rect(p.x,p.y,size,size)}c.fill();}}
 if(isAxis){c.strokeStyle='#c5d3ce';c.globalAlpha=alpha*.24;c.lineWidth=.42*px;for(const path of axisFibers){c.beginPath();path.forEach((v,i)=>{const p=proj(v);i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)});c.stroke()}if(mode!=='surface'){c.globalAlpha=alpha*.58;c.fillStyle='#c0c8bb';c.beginPath();for(let j=0;j<axisPoints.length;j+=step){const p=proj(axisPoints[j]);c.rect(p.x,p.y,.64*px,.64*px)}c.fill()}}
 c.restore();
}
function draw(s,c,w,h,t,activeAgent,exporting=false){
 const started=performance.now();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,dt=exporting?0:last?Math.min(100,Math.max(0,t-last)):0;if(!exporting)last=t;if(s.rotate&&!reduced)clock+=dt*prefs.speed;transition=Math.min(1,transition+(reduced||!s.rotate?1:dt/850));const morph=transition*transition*(3-2*transition);const frameClock=clock;
 c.clearRect(0,0,w,h);c.fillStyle='#020304';c.fillRect(0,0,w,h);
 const gl=c.createRadialGradient(w*.50,h*.45,0,w*.50,h*.45,Math.max(w,h)*.51);gl.addColorStop(0,'#090c0d');gl.addColorStop(.46,'#030505');gl.addColorStop(1,'#020304');c.fillStyle=gl;c.fillRect(0,0,w,h);
 currentAngle=mix(fromAngle,next==='flow'?0:1,morph);currentScale=mix(fromScale,next==='anatomy'?3.65:next==='axis'?4.25:5.35,morph);const scale=Math.min(w/mix(6.7,4.5,currentShell),h/currentScale)*s.zoom,cy=Math.cos(s.yaw*currentAngle),sy=Math.sin(s.yaw*currentAngle),cp=Math.cos(s.pitch*currentAngle),sp=Math.sin(s.pitch*currentAngle),centerX=w*.50+s.panX,centerY=h*.50+s.panY;
 function proj(p){let x=p[0],y=p[1],z=p[2];{let rx=cy*x-sy*z,rz=sy*x+cy*z;x=rx;y=cp*y-sp*rz;z=sp*p[1]+cp*rz}let depth=8/(8+z*.45);return{x:centerX+x*scale*depth,y:centerY+y*scale*depth,depth,z}}
 const palette=palettes[prefs.palette],cols=nodes.map((n,i)=>prefs.colour==='sector'&&cluster[i]>=0?sectorColors[cluster[i]%sectorColors.length]:palette[kinds.indexOf(n.type)]||'#c2cbd0');
 const pp=new Array(N),visible=new Uint8Array(N),world=new Array(N),sel=by.get(s.selected),near=new Set(sel===undefined?[]:adjacent[sel]);let shown=0,actual=0;for(let i=0;i<N;i++){const a=fromPositions?.[i]||locs[old][i],b=locs[next][i],p=[mix(a[0],b[0],morph),mix(a[1],b[1],morph),mix(a[2],b[2],morph)];world[i]=p;pp[i]=proj(p);if(prefs.filter==='All'||nodes[i].type===prefs.filter||i===sel){visible[i]=1;shown++}}
 currentShell=mix(fromShell,(next==='anatomy'||next==='axis')?1:0,morph);const shellAlpha=prefs.shell?currentShell*((old==='axis'&&next==='anatomy'||old==='anatomy'&&next==='axis')?morph:1):0;
 if(shellAlpha>.01)renderCortex(c,w,h,proj,{cy,sy,cp,sp,scale,centerX,centerY},shellAlpha*(sel===undefined?1:.40),prefs.palette,prefs.density,exporting);
 // Real source relationships. Context fades around a selected record.
 if(s.edges){for(const e of edges){const a=by.get(e.from),b=by.get(e.to);if(a===undefined||b===undefined||!visible[a]||!visible[b])continue;actual++;let A=pp[a],B=pp[b],focus=a===sel||b===sel;c.strokeStyle=focus?'#f3d3a7':cols[a];c.globalAlpha=focus?.63:sel!==undefined?.022:next==='flow'?.12:(next==='anatomy'||next==='axis')?.045:.063;c.lineWidth=focus?1.1:.55;c.beginPath();c.moveTo(A.x,A.y);if(next==='flow'){let m=(A.x+B.x)/2;c.bezierCurveTo(m,A.y,m,B.y,B.x,B.y)}else{let bend=(hash(e.id)-.5)*scale*.22;c.quadraticCurveTo((A.x+B.x)*.5+bend,(A.y+B.y)*.5+bend,B.x,B.y)}c.stroke();if(focus){const u=(frameClock*.00024+hash(e.id))%1;c.fillStyle='#fff1d7';c.globalAlpha=.9;let x=mix(A.x,B.x,u),y=mix(A.y,B.y,u);if(next==='flow'){const m=(A.x+B.x)/2,q=1-u;x=q*q*q*A.x+3*q*q*u*m+3*q*u*u*m+u*u*u*B.x;y=q*q*q*A.y+3*q*q*u*A.y+3*q*u*u*B.y+u*u*u*B.y}c.fillRect(x-1,y-1,2,2)}}}
 // These samples follow their parent record during layout morphs.
 const step=prefs.density==='full'?1:4;for(let j=0;j<samples.length;j+=step){const a=samples[j],i=a.i;if(!visible[i])continue;const P=world[i],gain=next==='flow'?.23:1,p=proj([P[0]+a.off[0]*gain,P[1]+a.off[1]*gain,P[2]+a.off[2]*gain]);if(p.x<0||p.x>w||p.y<0||p.y>h)continue;c.fillStyle=cols[i];c.globalAlpha=a.a*((next==='anatomy'||next==='axis')?.95:1)*(sel===undefined?1:i===sel||near.has(i)?1.4:.28);const size=a.s*clamp(s.zoom,.8,1.8)*p.depth*Math.max(.8,h/760);c.fillRect(p.x,p.y,size,size)}
 const projected=[];for(let i=0;i<N;i++){if(!visible[i])continue;const p=pp[i],n=nodes[i];if(p.x<-10||p.x>w+10||p.y<-10||p.y>h+10)continue;const hot=i===sel||s.hover===n.id,related=near.has(i),rad=(n.type==='Sector'?1.65:n.type==='Employer'?.87:1.0)*clamp(s.zoom,.8,1.8)*p.depth;c.globalAlpha=hot?1:sel!==undefined&&!related?.26:(next==='anatomy'||next==='axis')?.75:.80;c.fillStyle=cols[i];c.beginPath();c.arc(p.x,p.y,hot?3.5:rad,0,tau);c.fill();if(hot){c.strokeStyle='#f0f1e6';c.lineWidth=.7;c.beginPath();c.arc(p.x,p.y,8,0,tau);c.stroke()}projected.push({...p,node:n})}
 c.globalAlpha=1;if(!exporting){s.projections=projected;s.agentProjections=[];}
 // Clear, tiny labels are drawn only when requested or focused.
 c.font='10px Consolas, monospace';c.textBaseline='middle';c.textAlign='left';let labels=projected.filter(p=>p.node.id===s.selected||p.node.id===s.hover||(prefs.labels==='sectors'&&p.node.type==='Sector'));labels.sort((a,b)=>Number(b.node.id===s.selected)-Number(a.node.id===s.selected));let rect=[];for(const p of labels){let text=p.node.label.length>32?p.node.label.slice(0,30)+'…':p.node.label;let x=clamp(p.x+12,3,w-c.measureText(text).width-18),y=clamp(p.y-12,12,h-12),width=c.measureText(text).width+12;if(rect.some(q=>Math.abs(q.y-y)<14&&x<q.x+q.w&&x+width>q.x))continue;rect.push({x,y,w:width});c.fillStyle='#050708e8';c.fillRect(x-4,y-9,width,18);c.strokeStyle='#6b77864f';c.strokeRect(x-4,y-9,width,18);c.fillStyle='#e0e7e9';c.fillText(text,x+1,y)}
 if(next==='flow'){c.textAlign='center';c.font='10px Consolas, monospace';c.fillStyle='#9da7ae';for(const g of layoutGroups){const p=proj([g.x,-2.42,0]);c.fillText(g.k.toUpperCase(),p.x,p.y)}c.textAlign='left'}
 if(exporting)return;lastScene={...s};const rd=get('cortex-renderer');if(rd)rd.textContent=rendererName.toUpperCase()+' / '+Math.round(performance.now()-started)+' MS FRAME';get('cam-readout').textContent=s.zoom.toFixed(2)+'×';const metric=get('cortex-metrics');if(metric)metric.textContent=shown.toLocaleString()+' records / '+actual.toLocaleString()+' enabled links';lastStats={form:next,objects:shown,edges:actual,samples:samples.length,shell:shell.length,triangles:sculptureMeshes.reduce((a,m)=>a+m.tri.length/3,0),material:prefs.material,renderer:rendererName,frameMs:performance.now()-started,clock:frameClock,transition,projections:projected.length};
}
let lastScene=null;
function capture(){if(!lastScene)return;const out=document.createElement('canvas');out.width=3840;out.height=2160;const c=out.getContext('2d');const scene={...lastScene,panX:0,panY:0};const priorDensity=prefs.density;try{prefs.density='full';draw(scene,c,3840,2160,last,'',true)}finally{prefs.density=priorDensity}c.fillStyle='#aab8bc';c.font='24px monospace';c.fillText('ATLAS / NEURAL LATTICE  •  '+prefs.form.toUpperCase(),60,68);c.font='19px monospace';c.fillStyle='#85939c';c.fillText((lastStats?.objects??N).toLocaleString()+' OBJECTS / '+(lastStats?.edges??edges.length).toLocaleString()+' LINKS  •  PROCEDURAL SCAFFOLD',60,108);out.toBlob(blob=>{if(!blob)return;const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='ATLAS_Neural_Lattice_4K.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)},'image/png')}
window.ATLAS_CORTEX={draw,preferences:prefs,stats:()=>lastStats,form:changeForm,capture};
})();
