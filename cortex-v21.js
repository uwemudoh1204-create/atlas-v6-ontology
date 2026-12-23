/* ATLAS CORTEX — independent scientific point-cloud renderer. Each large point is an
   ontology record. Fine samples are visual density, not additional records. */
(()=>{'use strict';
const data=window.ATLAS_V7_DATA, nodes=data.nodes, edges=data.edges, by=new Map(nodes.map((n,i)=>[n.id,i]));
const N=nodes.length, kinds=['Sector','Employer','Programme','Evidence','Office','Project'], counts=Object.fromEntries(kinds.map(k=>[k,nodes.filter(n=>n.type===k).length]));
const palettes={ember:['#ffe0aa','#e98261','#c2b3e4','#b2c7c9','#8bcbb8','#f9d98b'],verdant:['#d1f8a1','#6bba8a','#c2db99','#9bcbc0','#8dd3d5','#dceba9'],spectrum:['#e0ac70','#91a8da','#d29cba','#91c6bb','#c7db9b','#f7c9a3'],ice:['#d8f3ff','#86b4d6','#c3b5e2','#a3cad2','#b2e0dd','#f2e2c0']};
const sectorColors=['#ffbc59','#f47586','#c999fa','#67d9ad','#f1d584','#81b8ff','#ff8e68','#b8a2ff','#60d9e8','#e4ab61','#e6eaa0','#9ed2ca'];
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
const scColors=['#ffc471','#ff997f','#f8d17b','#c6b3ff','#83e5a8','#86d6ff','#bca8fa','#e1e89c','#ffa8c5','#a0e6e7','#ffdfaa','#a1dbe2','#91a6b9','#a2bfb8','#bfcfd7','#b3a28b'];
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
const axisTransform=p=>[p[0]*.72*(1-clamp((p[1]-.55)/.92,0,1)),p[1]*.72-.90,p[2]*.72];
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
// V14 / Dynamic morphology: one source graph, independent viewport state.
// The scaffold, long structural threads and travelling signals are visual encodings;
// they are not facts, new relationships, or live agent activity.
const get=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fmt=n=>n.toLocaleString('en-GB'), kindIndex=nodes.map(n=>kinds.indexOf(n.type));
const members=sectors.map((_,j)=>cluster.reduce((n,c)=>n+(c===j?1:0),0));
const employerCounts=sectors.map((_,j)=>cluster.reduce((n,c,i)=>n+(c===j&&nodes[i].type==='Employer'?1:0),0));
const indexedEdges=edges.map(e=>({a:by.get(e.from),b:by.get(e.to),type:e.type,phase:hash(e.id)})).filter(e=>e.a!==undefined&&e.b!==undefined);
const ranks=sectors.map((id,i)=>({id,i,n:members[i]})).sort((a,b)=>b.n-a.n);
const centers=new Array(sectors.length);
// A spatial catalogue, not a map: larger clusters get more radial separation.
ranks.forEach(({i},j)=>{const a=j*2.3999632297,rad=.45+2.05*Math.sqrt((j+.5)/ranks.length);centers[i]=[Math.cos(a)*rad*1.28,Math.sin(a)*rad*.83,.46*Math.sin(a*1.7)]});
locs.orbit=new Array(N);locs.flow=new Array(N);locs.clusters=new Array(N);
const ordered=nodes.map((n,i)=>i).sort((a,b)=>(cluster[a]-cluster[b])||nodes[a].label.localeCompare(nodes[b].label));
const laneIndex=new Array(N),laneCounts=new Array(kinds.length).fill(0);for(const i of ordered)laneIndex[i]=laneCounts[kindIndex[i]]++;
for(let i=0;i<N;i++){
 const k=kindIndex[i],j=cluster[i],b=centers[j]||[0,0,.4],seed=hash(nodes[i].id),a=seed*tau,rad=nodes[i].type==='Sector'?0:.09+Math.sqrt(hash(nodes[i].id+'radius'))*(.17+.020*Math.sqrt(members[j]||1));
 const z=(hash(nodes[i].id+'depth')-.5)*rad*1.6;
 locs.clusters[i]=[b[0]+Math.cos(a)*rad,b[1]+Math.sin(a)*rad*.78,b[2]+z];
 const ring=k===0?.82:k===1?1.65:k===2?2.22:k===3?2.84:3.1;
 const theta=((j<0?0:j)/sectors.length)*tau+(seed-.5)*.23;
 locs.orbit[i]=[Math.cos(theta)*ring,Math.sin(theta)*ring*.7,z];
 const u=(laneIndex[i]+.5)/Math.max(1,laneCounts[k]),x=(u-.5)*5.6;
 locs.flow[i]=[x,(k-2.5)*.65+.105*Math.sin(x*1.4+k*.45),(seed-.5)*.14];
}
// Stable geometric bundles around the transparent silhouette. Each thread is explicitly
// a decorative scaffold; only indexedEdges is used for analytical relationship lines.
const bundles=[];
for(let j=0;j<340;j++){
 const a=islands[j%islands.length],b=islands[(j*7+3)%islands.length];if(a===b)continue;
 const f=hash('bundle'+j),g=hash('bend'+j),z=hash('z'+j);
 const A=a.map((x,k)=>x+(hash('a'+j+':'+k)-.5)*.28),B=b.map((x,k)=>x+(hash('b'+j+':'+k)-.5)*.30);
 const M=A.map((x,k)=>(x+B[k])*.5+(k===0?(f-.5)*.48:k===1?(g-.5)*.65:(z-.5)*1.05));
 bundles.push({a:A,b:B,m:M,k:j%12,phase:f,major:j%9===0});
}
// More open, slender neural stem with curving threads instead of an opaque cone.
for(let j=0;j<74;j++){const a=[.43+(hash('s'+j)-.5)*.40,.48+(j%4)*.048,(hash('sz'+j)-.5)*.36],b=[.25+(hash('sb'+j)-.5)*.21,1.56+(j%5)*.012,(hash('sbz'+j)-.5)*.12];bundles.push({a,b,m:[.57+(hash('sm'+j)-.5)*.27,1.07,a[2]*.55],k:j%12,phase:hash('sph'+j),major:j%7===0})}
// Long, sweeping streamlines create an open skeleton rather than a solid surface.
// The thread family shares anchor pairs and differs in phase and bend; no fake data edges.
const streamFamilies=[
 [[-1.34,-.28,.10],[-.70,-1.25,-.48],[.65,-.98,.42]],
 [[-.98,-.58,-.30],[.30,-1.52,.42],[1.39,-.24,-.30]],
 [[-1.24,.05,.32],[-.24,.63,-.56],[1.20,.04,.40]],
 [[-.72,-.94,.23],[.91,-.96,-.65],[1.16,.48,.29]],
 [[-.86,.15,-.32],[.30,.77,.58],[.61,-.83,-.32]],
 [[.85,-.61,.27],[1.54,.12,-.46],[.55,.58,.34]],
 [[-.72,-.93,-.30],[-.12,-.16,.69],[.40,.62,-.12]],
 [[.18,-1.20,.31],[-.79,-.09,-.44],[.41,.54,.10]],
 [[-.90,-.10,.30],[.38,.62,-.62],[.88,-.64,.22]],
 [[-1.34,-.38,-.10],[-.45,-.04,.78],[1.20,-.09,-.22]]
];
const streamlines=[];
for(let k=0;k<streamFamilies.length;k++)for(let j=0;j<18;j++){
 const [a,m,b]=streamFamilies[k],w=(j-8.5)/17,phase=hash('stream'+k+':'+j),offset=(q,f)=>q.map((x,i)=>x+w*f*(i===2?.92:i===1?.55:.25));
 streamlines.push({a:offset(a,.36),m:offset(m,.85),b:offset(b,.42),k:k%12,phase,major:j%6===0});
}
// V15: weave a portion of the 85k scaffold into tract-shaped strands. The
// rest stays volumetric, preserving depth and an open, non-biological silhouette.
{
 const total=scaffoldGroups.reduce((n,g)=>n+g.length,0), saved=rng; rng=7832911;
 const tracts=[...streamlines,...bundles];let i=0;
 for(const group of scaffoldGroups)for(const item of group){if(i++%5>=2)continue;const f=tracts[Math.floor(r()*tracts.length)],t=r(),u=1-t;
  const q=f.a.map((a,k)=>u*u*a+2*t*u*f.m[k]+t*t*f.b[k]+(r()-.5)*(.055+.07*r()));
  if(envelope(...q)>-.08||q[1]>.5&&q[1]<1.62&&Math.abs(q[0]-.38)<.3){item.p=q;item.a=.30+r()*.70;item.size=.30+r()*.57}
 }
 rng=saved;
}
// A data-centred three-dimensional radial layout, rather than concentric class rings.
// Stable clusters are arranged by sector, and each record is placed by its real sector assignment.
const candidateCenters=sectors.map((_,j)=>{let z=1-2*(j+.5)/sectors.length,theta=j*2.3999632297,q=Math.sqrt(1-z*z);return [q*Math.cos(theta)*1.91,z*1.69,q*Math.sin(theta)*1.72]});
const sphericalCenters=new Array(sectors.length),chosen=[],remaining=new Set(candidateCenters.map((_,i)=>i));
for(const {i} of ranks){let best=-1,score=-1;for(const k of remaining){const v=candidateCenters[k],d=chosen.length?Math.min(...chosen.map(j=>v.reduce((sum,x,l)=>sum+(x-candidateCenters[j][l])**2,0))):1;if(d>score){score=d;best=k}}chosen.push(best);remaining.delete(best);sphericalCenters[i]=candidateCenters[best]}

for(let i=0;i<N;i++){const n=nodes[i],j=cluster[i],base=sphericalCenters[j]||[0,0,0],h=hash(n.id+'radial'),t=hash(n.id+'radial2')*tau,z=hash(n.id+'radial3')*2-1,rr=Math.sqrt(1-z*z),spread=n.type==='Sector'?0:.20+.24*h;let shrink=n.type==='Sector'?1:n.type==='Employer'?.87+.13*h:1.06+.18*h;locs.orbit[i]=[base[0]*shrink+Math.cos(t)*rr*spread,base[1]*shrink+z*spread,base[2]*shrink+Math.sin(t)*rr*spread]}
const PHASES=256,phaseIndex=x=>Math.round(x/tau*PHASES)&255;
const scaffoldPacked=scaffoldGroups.map(list=>{const out=new Float32Array(list.length*11);let o=0;for(const item of list){const p=item.p,a=axisTransform(p);out.set([p[0],p[1],p[2],a[0],a[1],a[2],item.size,item.a,phaseIndex(p[1]*3.1+p[2]*2.2),phaseIndex(p[0]*3.2-p[2]),phaseIndex(p[0]*2+p[1]*2)],o);o+=11}return out});
// Background stars are explicitly visual guides, separate from research records.
const atlasStars=Array.from({length:720},(_,i)=>({x:hash('sky-x'+i),y:hash('sky-y'+i),depth:.2+.8*hash('sky-z'+i),size:.35+hash('sky-r'+i)*.85,light:.08+hash('sky-l'+i)*.29}));
const colorCache=new Map();
const waveX=new Float32Array(PHASES),waveY=new Float32Array(PHASES),waveZ=new Float32Array(PHASES);
const prefs={form:'anatomy',palette:'spectrum',colour:'sector',density:'full',labels:'semantic',speed:1,filter:'All',shell:true,material:'hybrid',signals:true};
const fieldPrefs={form:'orbit',palette:'ice',colour:'sector',density:'full',labels:'semantic',speed:1,filter:'All',shell:false,material:'hybrid',signals:true,relation:'All',neighbours:false,linkColour:'industry'};
const relationColors={OPERATES_IN:'#e2b477',HAS_PATHWAY:'#9fc6ff',DOCUMENTED_BY:'#78dec9',SUPPORTED_BY:'#d7a5f0',LOCATED_AT:'#7add98',DELIVERS_PROJECT:'#f99e90'};
const titles={anatomy:'01 / NEURAL SILHOUETTE',axis:'02 / NEURAL AXIS',clusters:'03 / SECTOR CONSTELLATION',flow:'04 / RELATIONSHIP RIBBONS',orbit:'05 / RADIAL RELATIONSHIPS'};
const states={mind:makeState('anatomy'),field:makeState('orbit')};
const governors={mind:window.ATLAS_RENDER_BUDGET.create(),field:window.ATLAS_RENDER_BUDGET.create()};
const writeText=(id,next)=>{const el=get(id);if(el.textContent!==next)el.textContent=next};
function makeState(form){return{form,source:locs[form],blend:1,clock:0,last:null,scale:layoutScale(form),fromScale:layoutScale(form),shell:form==='anatomy'?1:0,fromShell:form==='anatomy'?1:0,axis:0,fromAxis:0,angle:form==='flow'?0:1,fromAngle:form==='flow'?0:1,lastScene:null,stats:null}}
function layoutScale(f){return f==='anatomy'?3.65:f==='axis'?4.65:f==='flow'?4.35:f==='orbit'?5.55:5.0}
function ease(t){return window.ATLAS_MOTION.ease(t)}
function changeForm(form,mode='mind'){
 const st=states[mode],p=mode==='mind'?prefs:fieldPrefs;if(!locs[form]||form===st.form)return;
 const m=ease(st.blend),target=locs[st.form];st.source=target.map((b,i)=>b.map((x,k)=>mix(st.source[i][k],x,m)));
 st.fromScale=st.scale;st.fromShell=st.shell;st.fromAxis=st.axis;st.fromAngle=st.angle;st.form=form;st.blend=0;p.form=form;
 if(mode==='mind'){window.ATLAS_NEURAL?.recenter('mind');get('cortex-mode').textContent=titles[form];get('cortex-form').value=form}
}
function rgb(hex){return [parseInt(hex.slice(1,3),16)/255,parseInt(hex.slice(3,5),16)/255,parseInt(hex.slice(5,7),16)/255]}
const rgbCache=new Map();function channels(hex){if(!rgbCache.has(hex))rgbCache.set(hex,rgb(hex));return rgbCache.get(hex)}
const tint={ember:['#ffc58a','#ef9864','#e8bc87','#bda0d3','#f3a587','#f8d6ad'],verdant:['#b0ed98','#a8dfad','#68cbb2','#a1d5a0','#d8e6a1','#7ad8c1'],ice:['#b7d9ff','#91bafa','#8fcee9','#c0c8fa','#a9e2ed','#d0e6f2']};
function colorFor(i,p){if(p.colour==='type'||cluster[i]<0)return palettes[p.palette][kindIndex[i]]||'#c2cbd0';return p.palette==='spectrum'?sectorColors[cluster[i]%sectorColors.length]:tint[p.palette][cluster[i]%6]}
function scaffoldColor(i,p){return p.palette==='spectrum'?scColors[i]:tint[p.palette][i%6]}
// GPU optional: draw the projected point sprites in one batch, with a soft luminous kernel.
// Projection and authoritative hit targets are shared with the Canvas renderer. No GPU-only data.
let gpu=null,gpuTried=false;
function initGPU(){if(gpuTried)return gpu;gpuTried=true;try{
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return null;
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,`attribute vec2 aPos; attribute float aSize; attribute vec4 aColor; uniform vec2 uView; uniform float uDpr; varying vec4 vColor; void main(){gl_Position=vec4(aPos.x/uView.x*2.0-1.0,1.0-aPos.y/uView.y*2.0,0.,1.);gl_PointSize=max(1.,aSize*uDpr);vColor=aColor;}`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float; varying vec4 vColor; void main(){float d=length(gl_PointCoord-.5)*2.;float g=exp(-d*d*7.5)*smoothstep(1.,.68,d);float a=vColor.a*g;gl_FragColor=vec4(vColor.rgb*a,a);}`.replace('smoothstep(1.,.68,d)','(1.0-smoothstep(.68,1.0,d))')));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [name,n,off] of [['aPos',2,0],['aSize',1,8],['aColor',4,12]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,28,off)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gpu={canvas,gl,program,buffer,view:gl.getUniformLocation(program,'uView'),dpr:gl.getUniformLocation(program,'uDpr')};canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu=null});return gpu;
 }catch(e){gpu=null;return null}}
const packed=new Float32Array((shell.length+axisPoints.length+samples.length+N+4096)*7);let packedN=0;
function gpuPoint(x,y,size,col,alpha){if(packedN+7>packed.length)return;const [r,g,b]=channels(col);packed[packedN++]=x;packed[packedN++]=y;packed[packedN++]=size;packed[packedN++]=r;packed[packedN++]=g;packed[packedN++]=b;packed[packedN++]=alpha}
function flushGPU(c,w,h,g){const ratio=c.canvas.width/w,W=c.canvas.width,H=c.canvas.height;if(g.canvas.width!==W||g.canvas.height!==H){g.canvas.width=W;g.canvas.height=H}const gl=g.gl;gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(g.program);gl.uniform2f(g.view,w,h);gl.uniform1f(g.dpr,ratio);gl.bindBuffer(gl.ARRAY_BUFFER,g.buffer);gl.bufferData(gl.ARRAY_BUFFER,packed.subarray(0,packedN),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,packedN/7);c.save();c.globalAlpha=1;c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=false;c.drawImage(g.canvas,0,0,w,h);c.restore()}
// Software raster point compositor: subpixel splats into one reusable RGBA layer.
// A single upload replaces tens of thousands of Canvas path segments.
let raster=null;
function prepareCPU(w,h,c){const ratio=c.canvas.width/w,W=c.canvas.width,H=c.canvas.height;if(!raster||raster.W!==W||raster.H!==H){const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d',{alpha:true}),img=ctx.createImageData(W,H);raster={canvas,ctx,img,buf:img.data,W,H,ratio,ratioY:H/h}}else {raster.ratio=ratio;raster.ratioY=H/h;raster.buf.fill(0)}}
function splat(buf,i,r,g,b,f){if(f<=.003)return;buf[i]+=r*f;buf[i+1]+=g*f;buf[i+2]+=b*f;buf[i+3]=255}
function cpuPoint(x,y,size,col,alpha){const {W,H,ratio,buf}=raster;let X=x*ratio,Y=y*raster.ratioY,ix=Math.floor(X),iy=Math.floor(Y);if(ix<0||iy<0||ix>=W-1||iy>=H-1)return;const dx=X-ix,dy=Y-iy,s=size*ratio;let [r,g,b]=channels(col);const energy=Math.min(2.2,s*s*1.12)*alpha*255;r*=energy;g*=energy;b*=energy;const i=(iy*W+ix)*4;const u=1-dx,v=1-dy;splat(buf,i,r,g,b,u*v);splat(buf,i+4,r,g,b,dx*v);splat(buf,i+W*4,r,g,b,u*dy);splat(buf,i+W*4+4,r,g,b,dx*dy)}
function flushCPU(c,w,h){raster.ctx.putImageData(raster.img,0,0);c.save();c.globalAlpha=1;c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=false;c.drawImage(raster.canvas,0,0,w,h);c.restore()}
// Bloom uses a small cached offscreen layer, avoiding a full-resolution filter on 100k points.
let bloomCanvas=null,bloomContext=null,bloomBlur=null,bloomBlurContext=null;
function opticalBloom(c,w,h,gain){if(!bloomCanvas){bloomCanvas=document.createElement('canvas');bloomContext=bloomCanvas.getContext('2d');bloomBlur=document.createElement('canvas');bloomBlurContext=bloomBlur.getContext('2d')}const W=Math.max(1,Math.ceil(w/3)),H=Math.max(1,Math.ceil(h/3));if(bloomCanvas.width!==W||bloomCanvas.height!==H){bloomCanvas.width=bloomBlur.width=W;bloomCanvas.height=bloomBlur.height=H}bloomContext.clearRect(0,0,W,H);bloomContext.drawImage(c.canvas,0,0,W,H);bloomBlurContext.clearRect(0,0,W,H);bloomBlurContext.filter='blur(.65px)';bloomBlurContext.drawImage(bloomCanvas,0,0);c.save();c.globalCompositeOperation='screen';c.globalAlpha=gain;c.drawImage(bloomBlur,0,0,w,h);c.restore()}


const paths=new Map();function strokeBatch(c,col,alpha,width,curve){alpha=Math.round(alpha*200)/200;if(alpha<=0)return;const key=col+':'+alpha+':'+width;let list=paths.get(key);if(!list){list={col,alpha,width,curves:[]};paths.set(key,list)}list.curves.push(curve)}
function flushPaths(c){c.save();c.globalCompositeOperation='lighter';for(const b of paths.values()){c.strokeStyle=b.col;c.globalAlpha=b.alpha;c.lineWidth=b.width;c.beginPath();for(const q of b.curves){c.moveTo(q[0],q[1]);if(q.length===6)c.quadraticCurveTo(q[2],q[3],q[4],q[5]);else c.bezierCurveTo(q[2],q[3],q[4],q[5],q[6],q[7])}c.stroke()}c.restore();paths.clear()}
function curvePoint(q,u){const t=1-u;if(q.length===6)return [t*t*q[0]+2*t*u*q[2]+u*u*q[4],t*t*q[1]+2*t*u*q[3]+u*u*q[5]];return[t*t*t*q[0]+3*t*t*u*q[2]+3*t*u*u*q[4]+u*u*u*q[6],t*t*t*q[1]+3*t*t*u*q[3]+3*t*u*u*q[5]+u*u*u*q[7]]}
function signal(c,q,u,col,bright,px){const a=curvePoint(q,u);c.strokeStyle=col;c.lineWidth=px*.95;for(let k=0;k<3;k++){const t0=Math.max(0,u-(3-k)*.024),t1=Math.max(0,u-(2-k)*.024),A=curvePoint(q,t0),B=curvePoint(q,t1);c.globalAlpha=bright*(.12+.20*k);c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.stroke()}c.fillStyle=col;c.globalAlpha=bright*.24;c.beginPath();c.arc(a[0],a[1],2.3*px,0,tau);c.fill();c.fillStyle='#fff8e8';c.globalAlpha=bright;c.beginPath();c.arc(a[0],a[1],.82*px,0,tau);c.fill()}
function halo(c,x,y,col,r,alpha){const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col+'d0');grad.addColorStop(.21,col+'50');grad.addColorStop(1,col+'00');c.globalAlpha=alpha;c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)}
function draw(s,c,w,h,t,activeAgent,exporting=false){
 const mode=s.mode==='field'?'field':'mind',st=states[mode],p=mode==='field'?fieldPrefs:prefs,start=performance.now();
 if(mode==='field'&&!exporting){const f=s.layout==='orbit'?'orbit':s.layout==='flow'?'flow':'clusters';if(f!==st.form)changeForm(f,'field');p.filter=s.filter}
 const dt=exporting?0:st.last===null?0:Math.min(250,Math.max(0,t-st.last));if(!exporting)st.last=t;
 if(s.rotate&&!exporting)st.clock+=dt*p.speed;const tm=st.clock;
 if(!exporting)st.blend=Math.min(1,st.blend+(reduced.matches&&!s.rotate&&!s.camera?.userMotion?1:dt/1000));const m=ease(st.blend);
 st.scale=mix(st.fromScale,layoutScale(st.form),m);st.shell=mix(st.fromShell,['anatomy','axis'].includes(st.form)?1:0,m);st.axis=mix(st.fromAxis,st.form==='axis'?1:0,m);st.angle=mix(st.fromAngle,st.form==='flow'?0:1,m);
 const px=Math.max(.80,Math.min(3.5,h/660));
 // The usable stage excludes the actual inspector width. A fixed left gutter keeps the legend clear.
 const panel=mode==='mind'?get('cortex-controls'):get('field-controls');
 const reserved=!exporting&&w>740&&!panel.hidden?panel.offsetWidth+24:0,leftGutter=!exporting&&w>850?150:0;
 const usable=Math.max(200,w-reserved-leftGutter),originX=leftGutter+usable*.5,originY=h*.49;let cx=originX+s.panX,cy=originY+s.panY;
 const scale=Math.min(usable/(st.form==='anatomy'?3.94:st.form==='axis'?4.7:st.form==='orbit'?5.2:6.9),h/st.scale)*s.zoom;
 const orbital=st.form==='orbit';const yaw=(orbital?Math.sin(s.yaw)*.34:s.yaw)*st.angle,pitch=(s.pitch+(orbital?.23:Math.sin(s.yaw*.8)*.11))*st.angle,cosY=Math.cos(yaw),sinY=Math.sin(yaw),cosP=Math.cos(pitch),sinP=Math.sin(pitch);
 // Radial ontology turns around the central nucleus like the Universe. Neural shapes
 // use a restrained axial roll to keep the silhouette readable. Ribbons remain planar.
 const roll=orbital?s.yaw:Math.sin(s.yaw)*.10*st.angle,cosR=Math.cos(roll),sinR=Math.sin(roll);
 function proj(q){let x=q[0],y=q[1],z=q[2],rx=cosY*x-sinY*z,rz=sinY*x+cosY*z,ry=cosP*y-sinP*rz;rz=sinP*y+cosP*rz;let depth=7/(7+rz*.48);return{x:cx+(rx*cosR-ry*sinR)*scale*depth,y:cy+(rx*sinR+ry*cosR)*scale*depth,depth,z:rz}}
 // A coherent travelling wave moves the scaffold, not its semantic hit targets.
 const waveTime=tm*.00088;
 const projectShell=q=>{let v=q;if(st.axis>.001){const a=axisTransform(q);v=[mix(q[0],a[0],st.axis),mix(q[1],a[1],st.axis),mix(q[2],a[2],st.axis)]}const x=v[0],y=v[1],z=v[2];const amp=.043*(1-.65*st.axis);return proj([x+amp*Math.sin(y*3.1+z*2.2+waveTime),y+amp*.65*Math.sin(x*3.2-z+waveTime*.87),z+amp*.9*Math.cos(x*2+y*2-waveTime*.71)])};
 const g=!exporting?initGPU():null;packedN=0;if(!g)prepareCPU(w,h,c);paths.clear();
 const add=(x,y,size,col,a)=>{if(x<0||x>w||y<0||y>h||a<=.025)return;if(g)gpuPoint(x,y,size*2.0,col,Math.min(1,a));else cpuPoint(x,y,size,col,Math.min(1,a))};
 c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);c.fillStyle='#020405';c.fillRect(0,0,w,h);
 const bg=c.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.58);bg.addColorStop(0,mode==='field'?'#0c131b':'#080e15');bg.addColorStop(.52,'#05080c');bg.addColorStop(1,'#020304');c.fillStyle=bg;c.fillRect(0,0,w,h);
 // Star parallax follows camera motion at several depths, without creating ontology objects.
 c.fillStyle='#b9cbdc';for(const a of atlasStars){const x=((a.x*w+s.panX*.075*a.depth+s.yaw*w*.025*a.depth)%w+w)%w,y=((a.y*h+s.panY*.075*a.depth)%h+h)%h;c.globalAlpha=a.light*(.83+.17*Math.sin(tm*.0006+a.x*15));c.fillRect(x,y,a.size,a.size)}c.globalAlpha=1;
 // Faint registration marks, no decorative chart metrics.
 c.strokeStyle='#26313a55';c.lineWidth=.6;c.beginPath();for(let j=1;j<8;j++){const x=w*j/8;c.moveTo(x,12);c.lineTo(x,17);c.moveTo(x,h-12);c.lineTo(x,h-17)}c.stroke();
 const colorKey=p.palette+':'+p.colour;if(!colorCache.has(colorKey))colorCache.set(colorKey,nodes.map((_,i)=>colorFor(i,p)));const cols=colorCache.get(colorKey),pp=new Array(N),world=new Array(N),visible=new Uint8Array(N),sel=by.get(s.selected),near=new Set(sel===undefined?[]:adjacent[sel]);let shown=0,actual=0;
 const morphTarget=locs[st.form];
 if(!exporting&&s.camera?.focus&&!s.camera.flight&&!s.camera.pending){const i=by.get(s.camera.focus);if(i!==undefined){const a=st.source[i],b=morphTarget[i],q=[mix(a[0],b[0],m),mix(a[1],b[1],m),mix(a[2],b[2],m)],P=proj(q);s.panX=-(P.x-cx);s.panY=-(P.y-cy);s.camera.target.panX=s.panX;s.camera.target.panY=s.panY;cx=originX+s.panX;cy=originY+s.panY}}
 for(let i=0;i<N;i++){const a=st.source[i],b=morphTarget[i],q=[mix(a[0],b[0],m),mix(a[1],b[1],m),mix(a[2],b[2],m)];world[i]=q;pp[i]=proj(q);if((p.filter==='All'||nodes[i].type===p.filter)&&(!p.neighbours||sel===undefined||i===sel||near.has(i))){visible[i]=1;shown++}}
 // Resolve focus from authoritative projected record, including offscreen records.
 if(!exporting&&s.camera){
  const cam=s.camera;s.cameraOrigin={x:cx-s.panX,y:cy-s.panY};
  if(cam.pending){const i=by.get(cam.pending);if(i!==undefined&&visible[i]){const P=pp[i],zoom=Math.min(4.5,Math.max(s.zoom, nodes[i].type==='Sector'?1.9:2.65)),ratio=zoom/s.zoom;
   const target={zoom,panX:-(P.x-cx)*ratio,panY:-(P.y-cy)*ratio};cam.focus=cam.pending;window.ATLAS_MOTION.fly(s,target,t,720);if(reduced.matches&&!s.rotate&&!cam.userMotion)window.ATLAS_MOTION.step(s,t,0,true);
  }cam.pending=null;}
 }
 const densitySteps=window.ATLAS_RENDER_BUDGET.steps(p.density,governors[mode],exporting);
 const shellAlpha=p.shell?st.shell*(sel===undefined?1:.65):0;
 const signals=[];let scaffoldDrawn=0,linkedDrawn=0;
 // Coordinate rings are illustrative, not graph edges. Keep them subdued behind the data.
 if(st.form==='orbit'&&p.shell===false){c.save();c.strokeStyle='#71889d';c.lineWidth=.55;for(const radius of [1.0,1.6,2.2]){c.globalAlpha=.09;c.beginPath();for(let j=0;j<=80;j++){const a=j*tau/80,Q=proj([Math.cos(a)*radius,Math.sin(a)*radius*.76,0]);j?c.lineTo(Q.x,Q.y):c.moveTo(Q.x,Q.y)}c.stroke()}c.restore();}
 if(st.form==='orbit'&&p.shell===false){c.save();c.globalCompositeOperation='lighter';for(let j=0;j<5;j++){let a=tm*.00008*(j%2?-1:1)+j*1.7,rad=2.0+j*.14,prev=null;for(let k=0;k<=48;k++){let u=k/48,q=proj([Math.cos(a+u*1.3)*rad,Math.sin(a+u*1.3)*rad*.77,Math.sin(a+u*1.3+j)*.6]);if(prev){c.strokeStyle='#c4dce9';c.globalAlpha=.028+u*u*.23;c.lineWidth=.55*px;c.beginPath();c.moveTo(prev.x,prev.y);c.lineTo(q.x,q.y);c.stroke()}prev=q}halo(c,prev.x,prev.y,'#d8eefc',8*px,.63);c.fillStyle='#eaf6fc';c.globalAlpha=.9;c.fillRect(prev.x-.7*px,prev.y-.7*px,1.4*px,1.4*px)}c.restore()}

 // The Mind's orbital guides are visual motion cues, not ontology edges.
 if(mode==='mind'&&st.shell>.1&&s.rotate){c.save();c.globalCompositeOperation='lighter';const orbitAngle=tm*.00019;for(let j=0;j<3;j++){const rad=1.78+j*.16,tilt=.34+j*.16,phase=orbitAngle*(1+j*.23)+j*2.1,col=['#a6cfe0','#c6b38f','#98bcb8'][j];let last=null;c.strokeStyle=col;c.lineWidth=.48*px;c.globalAlpha=.075;c.beginPath();for(let k=0;k<=96;k++){const a=k*tau/96,P=proj([Math.cos(a)*rad,Math.sin(a)*rad*tilt-.15,Math.sin(a)*rad*.62]);k?c.lineTo(P.x,P.y):c.moveTo(P.x,P.y)}c.stroke();for(let k=0;k<4;k++){const a=phase+k*1.35,P=proj([Math.cos(a)*rad,Math.sin(a)*rad*tilt-.15,Math.sin(a)*rad*.62]);if(P.x<0||P.x>w||P.y<0||P.y>h)continue;halo(c,P.x,P.y,col,6*px,.45);c.globalAlpha=.65;c.fillStyle=col;c.fillRect(P.x-.65*px,P.y-.65*px,1.3*px,1.3*px)}}c.restore()}
 if(shellAlpha>.01){const step=densitySteps.scaffold;
  if(p.material!=='particles'){
   for(const f of streamlines){const A=projectShell(f.a),M=projectShell(f.m),B=projectShell(f.b),col=scaffoldColor(f.k,p),q=[A.x,A.y,M.x,M.y,B.x,B.y];strokeBatch(c,col,shellAlpha*(f.major?.39:.095)*(.80+.20*Math.cos(tm*.0014+f.phase*tau)),px*(f.major?.85:.42),q);if(p.signals&&f.major)signals.push({q,col,u:(tm*.00021+f.phase)%1,a:shellAlpha*.62,visual:true})}
   for(const f of bundles){const A=projectShell(f.a),M=projectShell(f.m),B=projectShell(f.b),col=scaffoldColor(f.k,p),q=[A.x,A.y,M.x,M.y,B.x,B.y];strokeBatch(c,col,shellAlpha*(f.major?.26:.065),px*(f.major?.8:.38),q);if(p.signals&&f.major)signals.push({q,col,u:(tm*.00016+f.phase)%1,a:shellAlpha*.42,visual:true})}
   for(const path of axisFibers){if(st.axis<.02)break;const col=scaffoldColor(12,p);let prev=proj(path[0]);for(let k=1;k<path.length;k+=2){const b=proj(path[k]),mid=proj(path[Math.max(0,k-1)]);strokeBatch(c,col,st.axis*shellAlpha*.12,px*.5,[prev.x,prev.y,mid.x,mid.y,b.x,b.y]);prev=b}}
  }
  if(p.material!=='surface'){
   const amp=.043*(1-.65*st.axis);for(let j=0;j<PHASES;j++){const a=j*tau/PHASES;waveX[j]=amp*Math.sin(a+waveTime);waveY[j]=amp*.65*Math.sin(a+waveTime*.87);waveZ[j]=amp*.9*Math.cos(a-waveTime*.71)}
   for(let k=0;k<scaffoldPacked.length;k++){const list=scaffoldPacked[k],col=scaffoldColor(k,p),wave=.85+.15*Math.sin(tm*.0012+k*.61),axis=st.axis;for(let j=0;j<list.length;j+=step*11){const x=mix(list[j],list[j+3],axis)+waveX[list[j+8]],y=mix(list[j+1],list[j+4],axis)+waveY[list[j+9]],z=mix(list[j+2],list[j+5],axis)+waveZ[list[j+10]];const rx=cosY*x-sinY*z,rz=sinY*x+cosY*z,ry=cosP*y-sinP*rz,depth=7/(7+(sinP*y+cosP*rz)*.48),bright=list[j+7]>.94,size=px*list[j+6]*depth*(bright?1.44:.93),intensity=shellAlpha*(bright?.96:.49)*wave;add(cx+(rx*cosR-ry*sinR)*scale*depth,cy+(rx*sinR+ry*cosR)*scale*depth,size,col,intensity);scaffoldDrawn++}}
   if(st.axis>.02)for(let j=0;j<axisPoints.length;j+=step){const P=proj(axisPoints[j]);add(P.x,P.y,.55*px,scaffoldColor(j%12,p),shellAlpha*st.axis*.62)}
  }
 }
 // Curves from the actual graph. No inferred or decorative edge can enter this loop.
 const hovered=by.get(s.hover);
 if(s.edges){for(const e of indexedEdges){if(!visible[e.a]||!visible[e.b]||p.relation&&p.relation!=='All'&&e.type!==p.relation)continue;actual++;const A=pp[e.a],B=pp[e.b],focus=e.a===sel||e.b===sel,hot=focus||e.a===hovered||e.b===hovered,col=focus?'#ffdfaa':p.linkColour==='type'?relationColors[e.type]||'#a5b8c5':cols[e.a];let q;
  if(st.form==='flow'){const dy=(B.y-A.y)*.48;q=[A.x,A.y,A.x+(B.x-A.x)*.13,A.y+dy,B.x-(B.x-A.x)*.13,B.y-dy,B.x,B.y]}
  else{const bend=(e.phase-.5)*Math.min(scale*.38,90);q=[A.x,A.y,(A.x+B.x)*.5+bend,(A.y+B.y)*.5-bend*.75,B.x,B.y]}
  const alpha=hot?.60:sel!==undefined?.030:st.form==='flow'?.13:mode==='field'?(st.form==='orbit'?.16:.115):.10;
  strokeBatch(c,col,alpha,px*(hot?1.05:.48),q);
  if(p.signals&&(hot||e.phase<.052&&sel===undefined))signals.push({q,col,u:(tm*(hot?.00029:.00016)+e.phase)%1,a:hot?.96:.44,visual:false});
 }}
 flushPaths(c);
 // Data clouds move with their parent objects through every layout. Fine motion is purely visual.
 if(p.material!=='surface'){
 const gain=st.form==='flow'?.19:st.form==='clusters'?.75:1,sz=px*clamp(s.zoom,.65,1.8);let last=-1,breath=1,lum=1,Q;
 for(let j=0,step=densitySteps.linked;j<samples.length;j+=step){const a=samples[j],i=a.i;if(!visible[i])continue;if(i!==last){last=i;Q=world[i];breath=gain*(1+.11*Math.sin(tm*.0015+i*.073));lum=(sel===undefined?1.38:i===sel||near.has(i)?1.8:.23)*(.82+.18*Math.sin(tm*.0014+i*.11))}const P=proj([Q[0]+a.off[0]*breath,Q[1]+a.off[1]*breath,Q[2]+a.off[2]*breath]);add(P.x,P.y,a.s*sz*P.depth,cols[i],a.a*lum);linkedDrawn++}}
 if(g)flushGPU(c,w,h,g);else flushCPU(c,w,h);if(p.bloom!==false)opticalBloom(c,w,h,mode==='field'?.11:.16);
 c.save();c.globalCompositeOperation='lighter';
 if(mode==='field'&&st.form==='orbit'&&sel===undefined){const origin=proj([0,0,0]);halo(c,origin.x,origin.y,'#c9e1f2',Math.min(h*.16,100)*px,.32);halo(c,origin.x,origin.y,'#e6f3ff',18*px,.80);c.globalAlpha=.95;c.fillStyle='#f3f9ff';c.beginPath();c.arc(origin.x,origin.y,2.7*px,0,tau);c.fill()}
 const projected=[],sectorsVisible=[];for(let i=0;i<N;i++){if(!visible[i])continue;const P=pp[i],n=nodes[i];if(P.x<-8||P.x>w+8||P.y<-8||P.y>h+8)continue;const hot=i===sel||s.hover===n.id,related=near.has(i),sector=n.type==='Sector',col=cols[i],brightness=hot?1:sel!==undefined&&!related?.34:sector?.95:.79;
  const radius=px*(sector?2.2:n.type==='Employer'?.95:1.10)*clamp(s.zoom,.75,1.6)*P.depth;
  if(sector||hot)halo(c,P.x,P.y,col,px*(hot?19:9+Math.min(12,Math.sqrt(members[cluster[i]]||1))),brightness*.48);
  c.globalAlpha=brightness;c.fillStyle=hot?'#fff5e1':col;c.beginPath();c.arc(P.x,P.y,hot?3.2*px:radius,0,tau);c.fill();
  if(sector){c.strokeStyle=col;c.globalAlpha=brightness*.48;c.lineWidth=.65*px;c.beginPath();c.arc(P.x,P.y,radius+3.4*px,0,tau);c.stroke();sectorsVisible.push({p:P,i})}
  if(hot){c.strokeStyle='#e9f5f6';c.globalAlpha=.88;c.lineWidth=.7*px;c.strokeRect(P.x-6*px,P.y-6*px,12*px,12*px)}
  projected.push({...P,node:n});
 }
 for(const e of signals)signal(c,e.q,e.u,e.col,e.a,px);c.restore();c.globalAlpha=1;
 // Labels are collision-checked; semantic labels show actual employer counts per sector.
 c.font=`500 ${Math.max(11,Math.round(11*px))}px "IBM Plex Mono",Consolas,monospace`;c.textBaseline='middle';c.textAlign='left';
 let labels=projected.filter(P=>P.node.id===s.selected||P.node.id===s.hover);if(p.labels==='semantic'||p.labels==='sectors'){let budget=w<650?3:mode==='field'?7:5;for(const {i} of ranks.slice(0,p.labels==='sectors'?60:st.form==='flow'?Math.min(6,budget):budget)){const n=nodes[sectors[i]],q=projected.find(P=>P.node.id===n.id);if(q&&!labels.includes(q))labels.push(q)}}
 // Semantic zoom changes label detail, not the underlying stored graph or counts.
 if(p.labels==='semantic'&&s.zoom>1.35){const relevant=projected.filter(P=>P.node.type!=='Sector'&&(s.zoom>=2.15||P.node.type==='Employer')).sort((a,b)=>{const ai=by.get(a.node.id),bi=by.get(b.node.id);return (near.has(bi)?1:0)-(near.has(ai)?1:0)||Math.hypot(a.x-w*.5,a.y-h*.49)-Math.hypot(b.x-w*.5,b.y-h*.49)});for(const P of relevant.slice(0,w<700?5:s.zoom>2.15?18:10))if(!labels.includes(P))labels.push(P);}
 const rects=[],labelHits=[],right=w-reserved-12;for(const P of labels){const n=P.node,i=by.get(n.id),focus=n.id===s.selected||n.id===s.hover,isSector=n.type==='Sector',col=cols[i],txt=n.label.length>30?n.label.slice(0,29)+'…':n.label,sub=isSector?fmt(employerCounts[cluster[i]]||0)+' employers':n.type.toUpperCase();const width=Math.max(c.measureText(txt).width,c.measureText(sub).width)+18*px,height=(focus||p.labels==='semantic')?Math.max(34,34*px):Math.max(20,20*px);let placed=null;
  const left=leftGutter?leftGutter:8;let candidates=[[13,-18],[-width-13,-18],[13,15],[-width-13,15],[4,-height-24],[4,26]];
  if(mode==='mind'&&['anatomy','axis'].includes(st.form)&&!focus&&w>1050){const side=P.x<cx?-1:1,anchor=side<0?cx-scale*1.84-width:cx+scale*1.82;const dx=anchor-P.x;candidates=[[dx,-height/2],[dx,-height-18],[dx,18],[dx,-height*2-22],[dx,height+22],...candidates]}
  for(const [dx,dy] of candidates){let x=clamp(P.x+dx,left,Math.max(left,right-width)),y=clamp(P.y+dy,w>850?52:35,h-height-32);if(rects.some(r=>x<r.x+r.w+4&&x+width+4>r.x&&y<r.y+r.h+3&&y+height+3>r.y))continue;placed={x,y,w:width,h:height};break}if(!placed)continue;rects.push(placed);labelHits.push({...placed,node:n});let{x,y}=placed;const rr=c.canvas.width/w;x=Math.round(x*rr)/rr;y=Math.round(y*rr)/rr;
  c.strokeStyle=col+'80';c.lineWidth=.55*px;c.beginPath();c.moveTo(P.x,P.y);c.lineTo(x>P.x?x:x+width,y+height/2);c.stroke();c.fillStyle='#080c12fa';c.fillRect(x,y,width,height);c.strokeStyle=col+'78';c.strokeRect(x,y,width,height);c.fillStyle=col;c.fillRect(x,y,2*px,height);c.fillStyle='#e3eaf0';c.fillText(txt,x+8*px,y+Math.max(10,11*px));if(height>20*px){c.font=`${Math.max(9,Math.round(9*px))}px Consolas,monospace`;c.fillStyle='#b0c1cd';c.fillText(sub,x+8*px,y+Math.max(24,25*px));c.font=`500 ${Math.max(11,Math.round(11*px))}px "IBM Plex Mono",Consolas,monospace`}
 }
 if(st.form==='flow'){c.font=`${Math.round(9*px)}px Consolas,monospace`;c.fillStyle='#9baab5';for(let k=0;k<kinds.length;k++){const P=proj([-2.94,(k-2.5)*.65,0]);c.textAlign='right';c.fillText(kinds[k].toUpperCase(),Math.max(72,P.x-5),P.y-9)}c.textAlign='left'}
 if(exporting)return;
 s.projections=projected;s.labelProjections=labelHits;s.agentProjections=[];st.lastScene={...s};st.stats={form:st.form,objects:shown,edges:actual,samples:samples.length,shell:shell.length,scaffoldDrawn,linkedDrawn,triangles:0,renderer:g?'WebGL point sprites + Canvas graph':'Canvas raster point field',frameMs:performance.now()-start,renderWidth:c.canvas.width,renderHeight:c.canvas.height,quality:window.ATLAS_CLARITY.mode,density:p.density,scaffoldStride:densitySteps.scaffold,linkedStride:densitySteps.linked,clock:tm,transition:st.blend,projections:projected.length,signals:signals.filter(x=>!x.visual).length,scaffoldSignals:signals.filter(x=>x.visual).length};
 if(p.density==='adaptive')governors[mode].sample(st.stats.frameMs);
 if(mode==='mind'){writeText('cam-readout',s.zoom.toFixed(2)+'×');writeText('cortex-metrics',fmt(shown)+' records / '+fmt(actual)+' enabled links');writeText('cortex-renderer',st.stats.renderer.toUpperCase()+' / '+st.stats.renderWidth+' × '+st.stats.renderHeight+' / '+Math.round(st.stats.frameMs)+' MS'+(p.density==='adaptive'?' / ADAPTIVE ×'+densitySteps.scaffold:''));}
 else{writeText('field-nodes',fmt(shown));writeText('field-link-count',fmt(actual));writeText('field-renderer',st.stats.renderer.toUpperCase()+' / '+st.stats.renderWidth+' × '+st.stats.renderHeight+' / '+Math.round(st.stats.frameMs)+' MS');}
}
function capture(mode='mind'){const st=states[mode],p=mode==='field'?fieldPrefs:prefs;if(!st.lastScene)return;const out=document.createElement('canvas');out.width=3840;out.height=2160;const c=out.getContext('2d');draw({...st.lastScene,panX:0,panY:0},c,3840,2160,st.last||0,'',true);c.fillStyle='#d4e1e7';c.font='26px monospace';c.fillText('ATLAS / V21  •  '+titles[st.form],70,68);c.fillStyle='#9badb8';c.font='20px monospace';c.fillText(fmt(st.stats.objects)+' OBJECTS / '+fmt(st.stats.edges)+' STORED LINKS  •  '+(p.shell?'VISUAL SCAFFOLD + SOURCE GRAPH':'SOURCE GRAPH'),70,108);out.toBlob(blob=>{if(!blob)return;const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='ATLAS_V21_'+mode+'_4K.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)},'image/png')}
function configure(){
 if(innerWidth<700){get('cortex-controls').hidden=true;get('cortex-settings').setAttribute('aria-expanded','false')}
 get('cortex-export').onclick=()=>capture();get('field-export').onclick=()=>capture('field');get('cortex-form').onchange=e=>changeForm(e.target.value);
 for(const [id,key] of [['cortex-palette','palette'],['cortex-colour','colour'],['cortex-density','density'],['cortex-labels','labels'],['cortex-filter','filter'],['cortex-material','material']])get(id).onchange=e=>{prefs[key]=e.target.value;if(key==='density')governors.mind.reset();updateLegend()};
 get('cortex-speed').oninput=e=>{prefs.speed=+e.target.value;get('cortex-speed-label').textContent=prefs.speed.toFixed(1)+'×'};
 get('cortex-bloom').onchange=e=>prefs.bloom=e.target.checked;get('field-bloom').onchange=e=>fieldPrefs.bloom=e.target.checked;get('cortex-shell').onchange=e=>prefs.shell=e.target.checked;get('cortex-signals').onchange=e=>prefs.signals=e.target.checked;
 get('cortex-settings').onclick=()=>{const a=get('cortex-controls');a.hidden=!a.hidden;get('cortex-settings').setAttribute('aria-expanded',String(!a.hidden))};
 function search(id,result){get(id).addEventListener('keydown',e=>{if(e.key!=='Enter')return;const n=window.ATLAS_NEURAL.find(e.target.value,1)[0];if(n){if(id==='field-search'){get('type-filter').value='All';window.ATLAS_NEURAL.setFilter('All')}else{prefs.filter='All';get('cortex-filter').value='All'}window.ATLAS_NEURAL.selectNode(n)}get(result).textContent=n?'Selected / '+n.label:'No matching object'})}
 search('cortex-search','cortex-search-result');search('field-search','field-search-result');
 get('cortex-clear').onclick=()=>{prefs.filter='All';get('cortex-filter').value='All';window.ATLAS_NEURAL.clearMindSelection();get('cortex-search-result').textContent='Selection cleared'};
 get('field-clear').onclick=()=>{window.ATLAS_NEURAL.clearFieldSelection();get('field-search-result').textContent='Selection cleared'};
 get('field-relations').onchange=e=>fieldPrefs.relation=e.target.value;get('field-labels').onchange=e=>fieldPrefs.labels=e.target.value;get('field-neighbours').onchange=e=>{fieldPrefs.neighbours=e.target.checked;if(e.target.checked&&!window.ATLAS_NEURAL.getSelected())get('field-search-result').textContent='Select an object to isolate its direct links'};get('field-signals').onchange=e=>fieldPrefs.signals=e.target.checked;
 get('field-palette').onchange=e=>fieldPrefs.palette=e.target.value;get('field-link-colour').onchange=e=>fieldPrefs.linkColour=e.target.value;get('field-speed').oninput=e=>{fieldPrefs.speed=+e.target.value;get('field-speed-label').textContent=fieldPrefs.speed.toFixed(1)+'×'};for(const o of get('field-relations').options){const value=o.value;o.value=value;const n=value==='All'?indexedEdges.length:indexedEdges.filter(e=>e.type===value).length;o.textContent=value.replaceAll('_',' ')+' · '+fmt(n)}
 const box=get('cortex-legend');for(const k of kinds){const row=document.createElement('div');row.className='cx-key';const sw=document.createElement('i'),name=document.createElement('span'),count=document.createElement('b');sw.dataset.kind=k;name.textContent=k;count.textContent=fmt(counts[k]);row.append(sw,name,count);box.append(row)}updateLegend();
 const list=get('field-breakdown');for(const k of kinds){const row=document.createElement('div');row.className='cx-key';const sw=document.createElement('i'),name=document.createElement('span'),count=document.createElement('b');sw.style.background=palettes.spectrum[kinds.indexOf(k)];name.textContent=k;count.textContent=fmt(counts[k]);row.append(sw,name,count);list.append(row)}
}
function updateLegend(){document.querySelectorAll('#cortex-legend i').forEach(x=>x.style.background=prefs.colour==='sector'?'#a3b0b6':palettes[prefs.palette][kinds.indexOf(x.dataset.kind)])}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',configure);else configure();
window.ATLAS_CORTEX={draw,preferences:prefs,fieldPreferences:fieldPrefs,stats:(mode='mind')=>states[mode].stats,form:changeForm,capture};
})();
