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
const locs={anatomy:new Array(N),clusters:new Array(N),flow:new Array(N)};
const hCenters=sectors.map((_,j)=>{let y=1-2*(j+.5)/sectors.length,a=j*2.399963,q=Math.sqrt(1-y*y);return [q*Math.cos(a)*.83,-1.75+y*.83,q*Math.sin(a)*.76]});
const cCenters=sectors.map((_,j)=>{let y=1-2*(j+.5)/sectors.length,a=j*2.399963,q=Math.sqrt(1-y*y);return [q*Math.cos(a)*2.35,y*1.85,q*Math.sin(a)*1.65]});
const indexKinds=Object.fromEntries(kinds.map(k=>[k,0]));
const layoutGroups=kinds.map((k,i)=>({k,x:-2.35+i*.94}));
for(let i=0;i<N;i++){
 const n=nodes[i],k=kinds.indexOf(n.type),s=cluster[i],center=hCenters[s]||[0,-1.6,0],cc=cCenters[s]||[0,0,0],u=sphere(),f=indexKinds[n.type]++,p=(f+.5)/(counts[n.type]||1),a=f*2.399963;
 if(n.type==='Sector')locs.anatomy[i]=center;
 else if(n.type==='Employer')locs.anatomy[i]=[center[0]+u[0]*.32,center[1]+u[1]*.29,center[2]+u[2]*.31];
 else if(n.type==='Programme'){let side=f%2?1:-1,t=p;locs.anatomy[i]=[side*(.66+.70*t)+u[0]*.26,-.12+t*2.3+u[1]*.22,u[2]*.38]}
 else if(n.type==='Evidence'){let y=-.68+p*3.55,w=y<.5?.39+(y+.68)*.49:1.0-(y-.5)*.19;locs.anatomy[i]=[Math.cos(a)*w*Math.sqrt(r()),y,Math.sin(a)*(.31+r()*.24)]}
 else if(n.type==='Office')locs.anatomy[i]=[u[0]*.64,.50+p*1.7,u[2]*.42];
 else locs.anatomy[i]=[u[0]*.36,-.55+p*.78,u[2]*.38];
 const spread=n.type==='Sector'?0:.13+(k>1?.33:.23);locs.clusters[i]=[cc[0]+u[0]*spread,cc[1]+u[1]*spread,cc[2]+u[2]*spread];
 // Flow lanes are actual object types; connections are only stored ontology edges.
 const fy=-2.22+4.44*p;locs.flow[i]=[layoutGroups[k]?.x??0,fy,(hash(n.id+'z')-.5)*.12];
}
// Deterministic anatomical shell, with a folded cortex, tapering neck and filament body.
// The shell is explicitly decorative; its samples are never selectable ontology objects.
const shell=[];for(let i=0;i<25500;i++){
 let a=tau*r(),u=2*r()-1,q=Math.sqrt(1-u*u),k=.82+.18*r(),x,y,z,opacity,kind;
 if(i<18400){let fold=1+.085*Math.sin(a*12+u*17)+.05*Math.sin(a*23-u*28);let taper=u>.22?1-.28*(u-.22):1;x=Math.cos(a)*q*k*1.19*fold*taper;y=-1.79+u*k*1.15;z=Math.sin(a)*q*k*.98*fold;opacity=(.20+.43*r())*(.7+.3*(1-u)/2);kind=1}
 else if(i<19700){let t=r();x=Math.cos(a)*(.23+.13*t)*k;y=-.73+.77*t;z=Math.sin(a)*(.23+.12*t)*k;opacity=.10+.20*r();kind=3}
 else if(i<23600){let t=r(),width=t<.18?.28+4.9*t:1.14-.48*(t-.18);x=Math.cos(a)*width*k;y=-.06+t*2.81;z=Math.sin(a)*(.46-.14*t)*k;opacity=(.08+.23*r())*(1-.45*t);kind=3}
 else {let t=r(),side=i%2?1:-1;x=side*(.88+.57*t)+Math.cos(a)*(.19-.06*t);y=.38+t*2.49;z=Math.sin(a)*.23;opacity=(.09+.2*r())*(1-.5*t);kind=2}
 shell.push({p:[x,y,z],a:opacity,k:kind,size:.48+r()*.75});
}
// Record-linked micro clouds: one visual cloud per source record, not invented records.
const samples=[];for(let i=0;i<N;i++){const k=kinds.indexOf(nodes[i].type),num=k===0?28:k===1?12:7;for(let j=0;j<num;j++){const u=sphere(),radius=k===0?.19:k===1?.12:.10;samples.push({i,off:u.map(x=>x*radius),a:.08+r()*.31,s:.35+r()*.70})}}
let prefs={form:'anatomy',palette:'ember',colour:'type',density:'full',labels:'focus',speed:1,filter:'All',shell:true};let old='anatomy',next='anatomy',transition=1,last=0,clock=0,lastStats=null,fromPositions=null,fromShell=1,fromAngle=1,fromScale=6.45,currentAngle=1,currentScale=6.45,currentShell=1;
const get=id=>document.getElementById(id);const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n};
function changeForm(form){if(!locs[form]||form===next)return;const m=transition*transition*(3-2*transition);fromPositions=locs[next].map((b,i)=>{const a=fromPositions?.[i]||locs[old][i];return a.map((x,k)=>mix(x,b[k],m))});fromShell=currentShell;fromAngle=currentAngle;fromScale=currentScale;old=next;next=form;transition=0;prefs.form=form;const d=get('cortex-mode');if(d)d.textContent=({anatomy:'01 / ANATOMICAL FIELD',clusters:'02 / SECTOR CONSTELLATION',flow:'03 / RELATIONSHIP FLOW'})[form]}
function configure(){const form=get('cortex-form');if(!form)return;if(innerWidth<600){get('cortex-controls').hidden=true;get('cortex-settings').setAttribute('aria-expanded','false')}form.onchange=()=>changeForm(form.value);for(const [id,key] of [['cortex-palette','palette'],['cortex-colour','colour'],['cortex-density','density'],['cortex-labels','labels'],['cortex-filter','filter']])get(id).onchange=e=>prefs[key]=e.target.value;get('cortex-speed').oninput=e=>{prefs.speed=+e.target.value;get('cortex-speed-label').textContent=prefs.speed.toFixed(1)+'×'};get('cortex-shell').onchange=e=>prefs.shell=e.target.checked;get('cortex-settings').onclick=()=>{const p=get('cortex-controls');p.hidden=!p.hidden;get('cortex-settings').setAttribute('aria-expanded',String(!p.hidden))};get('cortex-search').addEventListener('keydown',e=>{if(e.key==='Enter'){const n=window.ATLAS_NEURAL.find(e.target.value,1)[0];if(n)window.ATLAS_NEURAL.selectNode(n);get('cortex-search-result').textContent=n?'Selected / '+n.label:'No matching object'}});get('cortex-clear').onclick=()=>{prefs.filter='All';get('cortex-filter').value='All';window.ATLAS_NEURAL.clearMindSelection();get('cortex-search-result').textContent='Selection cleared'};const box=get('cortex-legend');for(let k of kinds){let row=el('div',null,'cx-key');let sw=el('i');sw.dataset.kind=k;row.append(sw,el('span',k),el('b',String(counts[k])));box.append(row)}updateLegend();get('cortex-palette').addEventListener('change',updateLegend);get('cortex-colour').addEventListener('change',updateLegend)}
function updateLegend(){document.querySelectorAll('#cortex-legend i').forEach(x=>x.style.background=prefs.colour==='sector'?'#829099':palettes[prefs.palette][kinds.indexOf(x.dataset.kind)])}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',configure);else configure();
function draw(s,c,w,h,t,activeAgent){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,dt=last?Math.min(45,Math.max(0,t-last)):0;last=t;if(s.rotate&&!reduced)clock+=dt*prefs.speed;transition=Math.min(1,transition+(reduced||!s.rotate?1:dt/850));const morph=transition*transition*(3-2*transition);const frameClock=clock;
 c.clearRect(0,0,w,h);c.fillStyle='#020304';c.fillRect(0,0,w,h);
 const gl=c.createRadialGradient(w*.50,h*.45,0,w*.50,h*.45,Math.max(w,h)*.51);gl.addColorStop(0,'#090c0d');gl.addColorStop(.46,'#030505');gl.addColorStop(1,'#020304');c.fillStyle=gl;c.fillRect(0,0,w,h);
 currentAngle=mix(fromAngle,next==='flow'?0:1,morph);currentScale=mix(fromScale,next==='anatomy'?6.45:5.35,morph);const scale=Math.min(w/6.7,h/currentScale)*s.zoom,cy=Math.cos(s.yaw*currentAngle),sy=Math.sin(s.yaw*currentAngle),cp=Math.cos(s.pitch*currentAngle),sp=Math.sin(s.pitch*currentAngle),centerX=w*.50+s.panX,centerY=h*.49+s.panY;
 function proj(p){let x=p[0],y=p[1],z=p[2];{let rx=cy*x-sy*z,rz=sy*x+cy*z;x=rx;y=cp*y-sp*rz;z=sp*p[1]+cp*rz}let depth=8/(8+z*.45);return{x:centerX+x*scale*depth,y:centerY+y*scale*depth,depth,z}}
 const palette=palettes[prefs.palette],cols=nodes.map((n,i)=>prefs.colour==='sector'&&cluster[i]>=0?sectorColors[cluster[i]%sectorColors.length]:palette[kinds.indexOf(n.type)]||'#c2cbd0');
 const pp=new Array(N),visible=new Uint8Array(N),world=new Array(N),sel=by.get(s.selected),near=new Set(sel===undefined?[]:adjacent[sel]);let shown=0,actual=0;for(let i=0;i<N;i++){const a=fromPositions?.[i]||locs[old][i],b=locs[next][i],p=[mix(a[0],b[0],morph),mix(a[1],b[1],morph),mix(a[2],b[2],morph)];world[i]=p;pp[i]=proj(p);if(prefs.filter==='All'||nodes[i].type===prefs.filter||i===sel){visible[i]=1;shown++}}
 // Real source relationships. Context fades around a selected record.
 if(s.edges){for(const e of edges){const a=by.get(e.from),b=by.get(e.to);if(a===undefined||b===undefined||!visible[a]||!visible[b])continue;actual++;let A=pp[a],B=pp[b],focus=a===sel||b===sel;c.strokeStyle=focus?'#f3d3a7':cols[a];c.globalAlpha=focus?.63:sel!==undefined?.022:next==='flow'?.12:.063;c.lineWidth=focus?1.1:.55;c.beginPath();c.moveTo(A.x,A.y);if(next==='flow'){let m=(A.x+B.x)/2;c.bezierCurveTo(m,A.y,m,B.y,B.x,B.y)}else{let bend=(hash(e.id)-.5)*scale*.22;c.quadraticCurveTo((A.x+B.x)*.5+bend,(A.y+B.y)*.5+bend,B.x,B.y)}c.stroke();if(focus){const u=(frameClock*.00024+hash(e.id))%1;c.fillStyle='#fff1d7';c.globalAlpha=.9;let x=mix(A.x,B.x,u),y=mix(A.y,B.y,u);if(next==='flow'){const m=(A.x+B.x)/2,q=1-u;x=q*q*q*A.x+3*q*q*u*m+3*q*u*u*m+u*u*u*B.x;y=q*q*q*A.y+3*q*q*u*A.y+3*q*u*u*B.y+u*u*u*B.y}c.fillRect(x-1,y-1,2,2)}}}
 // Shell fades in/out with anatomical mode, separate from the data layer.
 currentShell=mix(fromShell,next==='anatomy'?1:0,morph);const shellAlpha=prefs.shell?currentShell:0;
 if(shellAlpha>.01){const step=prefs.density==='full'?1:3;for(let j=0;j<shell.length;j+=step){const a=shell[j],p=proj(a.p);if(p.x<0||p.x>w||p.y<0||p.y>h)continue;c.globalAlpha=a.a*shellAlpha*(p.z<0?1:.63)*(sel===undefined?1:.60)*(s.rotate&&!reduced?.89+.11*Math.sin(frameClock*.0016+j*.27):1);c.fillStyle=palette[a.k];const r=a.size*clamp(s.zoom,.7,1.8)*p.depth;c.fillRect(p.x,p.y,r,r)}}
 // These samples follow their parent record during layout morphs.
 const step=prefs.density==='full'?1:4;for(let j=0;j<samples.length;j+=step){const a=samples[j],i=a.i;if(!visible[i])continue;const P=world[i],gain=next==='flow'?.23:1,p=proj([P[0]+a.off[0]*gain,P[1]+a.off[1]*gain,P[2]+a.off[2]*gain]);if(p.x<0||p.x>w||p.y<0||p.y>h)continue;c.fillStyle=cols[i];c.globalAlpha=a.a*(sel===undefined?1:i===sel||near.has(i)?1.4:.28);const size=a.s*clamp(s.zoom,.8,1.8)*p.depth;c.fillRect(p.x,p.y,size,size)}
 const projected=[];for(let i=0;i<N;i++){if(!visible[i])continue;const p=pp[i],n=nodes[i];if(p.x<-10||p.x>w+10||p.y<-10||p.y>h+10)continue;const hot=i===sel||s.hover===n.id,related=near.has(i),rad=(n.type==='Sector'?1.65:n.type==='Employer'?.87:1.0)*clamp(s.zoom,.8,1.8)*p.depth;c.globalAlpha=hot?1:sel!==undefined&&!related?.26:.80;c.fillStyle=cols[i];c.beginPath();c.arc(p.x,p.y,hot?3.5:rad,0,tau);c.fill();if(hot){c.strokeStyle='#f0f1e6';c.lineWidth=.7;c.beginPath();c.arc(p.x,p.y,8,0,tau);c.stroke()}projected.push({...p,node:n})}
 c.globalAlpha=1;s.projections=projected;s.agentProjections=[];
 // Clear, tiny labels are drawn only when requested or focused.
 c.font='10px Consolas, monospace';c.textBaseline='middle';c.textAlign='left';let labels=projected.filter(p=>p.node.id===s.selected||p.node.id===s.hover||(prefs.labels==='sectors'&&p.node.type==='Sector'));labels.sort((a,b)=>Number(b.node.id===s.selected)-Number(a.node.id===s.selected));let rect=[];for(const p of labels){let text=p.node.label.length>32?p.node.label.slice(0,30)+'…':p.node.label;let x=clamp(p.x+12,3,w-c.measureText(text).width-18),y=clamp(p.y-12,12,h-12),width=c.measureText(text).width+12;if(rect.some(q=>Math.abs(q.y-y)<14&&x<q.x+q.w&&x+width>q.x))continue;rect.push({x,y,w:width});c.fillStyle='#050708e8';c.fillRect(x-4,y-9,width,18);c.strokeStyle='#6b77864f';c.strokeRect(x-4,y-9,width,18);c.fillStyle='#e0e7e9';c.fillText(text,x+1,y)}
 if(next==='flow'){c.textAlign='center';c.font='10px Consolas, monospace';c.fillStyle='#9da7ae';for(const g of layoutGroups){const p=proj([g.x,-2.42,0]);c.fillText(g.k.toUpperCase(),p.x,p.y)}c.textAlign='left'}
 get('cam-readout').textContent=s.zoom.toFixed(2)+'×';const metric=get('cortex-metrics');if(metric)metric.textContent=shown.toLocaleString()+' records / '+actual.toLocaleString()+' enabled links';lastStats={form:next,objects:shown,edges:actual,samples:samples.length,shell:shell.length,clock:frameClock,transition,projections:projected.length};
}
window.ATLAS_CORTEX={draw,preferences:prefs,stats:()=>lastStats,form:changeForm};
})();
