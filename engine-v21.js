/* ATLAS V12 Mind Core — deterministic, source-linked canvas neural field.
   Particle ambience is visual only; nodes and relationships reflect ontology data. */
(()=>{'use strict';
const data=window.ATLAS_V7_DATA||{nodes:[],edges:[]};
const nodes=data.nodes||[],edges=data.edges||[],byId=new Map(nodes.map(n=>[n.id,n]));
const searchIndex=nodes.map(n=>({n,label:n.label.toLowerCase(),attrs:JSON.stringify(n.attrs||{}).toLowerCase()}));
const links=new Map();for(const e of edges){if(!links.has(e.from))links.set(e.from,[]);if(!links.has(e.to))links.set(e.to,[]);links.get(e.from).push({node:e.to,edge:e});links.get(e.to).push({node:e.from,edge:e});}
let seed=719743;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
function noise(x){let k=0;for(let i=0;i<x.length;i++)k=(k*31+x.charCodeAt(i))>>>0;return k/4294967296}
const types={Employer:'#b4a59c',Sector:'#deb69a',Programme:'#a1a6cb',Evidence:'#91bac1',Office:'#80c6bc',Project:'#dc987e'};
const sectors=nodes.filter(n=>n.type==='Sector');const assignments=new Map(),sectorCenters=new Map();
const centers=[[-2.6,1.05,.12],[-1.66,1.88,.35],[-.43,2.13,-.25],[1.08,1.91,-.4],[2.45,1.12,.12],[2.75,-.25,.37],[1.8,-1.56,-.28],[.46,-2,.32],[-.98,-1.9,-.3],[-2.32,-1.1,.4],[.08,.0,-.95]];
sectors.forEach((s,i)=>{let band=i%3,slots=Math.ceil((sectors.length-band)/3),a=2*Math.PI*Math.floor(i/3)/slots+band*.32,r=1.45+band*.70;sectorCenters.set(s.id,[r*Math.cos(a),r*.79*Math.sin(a),.55*Math.sin(a*2+band)])});
for(const e of edges){if(e.type==='OPERATES_IN'&&(!assignments.has(e.from)||byId.get(e.to)?.label===byId.get(e.from)?.attrs?.sector))assignments.set(e.from,e.to)}
let pmap=new Map(),indexById=new Map();nodes.forEach((n,i)=>{indexById.set(n.id,i);let p;if(n.type==='Sector')p=sectorCenters.get(n.id);else if(n.type==='Employer'){let base=sectorCenters.get(assignments.get(n.id))||[0,0,0],a=noise(n.id+'a')*6.283,b=noise(n.id+'b')*6.283,r=.10+Math.sqrt(noise(n.id+'r'))*.49;p=[base[0]+Math.cos(a)*r,base[1]+Math.sin(a)*r*.8,base[2]+Math.sin(b)*r*.95]}else if(n.type==='Programme'){let relation=edges.find(e=>e.from===n.id||e.to===n.id),owner=relation?.from===n.id?relation.to:relation?.from,p0=pmap.get(owner)||[0,0,0];p=[p0[0]+(.14+rnd()*.23),p0[1]-.19-rnd()*.2,p0[2]+.13]}else{let a=noise(n.id+'1')*6.28;let r=2.2+noise(n.id+'2')*.8;p=[Math.cos(a)*r,-1.45+Math.sin(a*3)*.65,Math.sin(a)*1.1]};pmap.set(n.id,p)});
// Position source-linked records beside their actual graph owners; no invented sector attribution.
const anchored=new Set(nodes.filter(n=>n.type==='Sector'||n.type==='Employer').map(n=>n.id));for(let pass=0;pass<4;pass++){for(const n of nodes){if(anchored.has(n.id))continue;const owners=(links.get(n.id)||[]).filter(l=>anchored.has(l.node));if(!owners.length)continue;const ps=owners.map(l=>pmap.get(l.node)),base=[0,1,2].map(i=>ps.reduce((a,p)=>a+p[i],0)/ps.length),a=noise(n.id+'orbit')*Math.PI*2,r=.11+noise(n.id+'distance')*.26;pmap.set(n.id,[base[0]+Math.cos(a)*r,base[1]+Math.sin(a)*r,base[2]+(noise(n.id+'depth')-.5)*.45]);anchored.add(n.id)}}
const agentNames=[['RESEARCH','01'],['IDENTITY','02'],['EXTRACT','03'],['GEOSPATIAL','04'],['EVIDENCE','05'],['SYNTHESIS','06']];
const agentCoords=[[-3.55,-.1,0],[-2.0,-2.65,.2],[0,-2.85,0],[2.3,-2.5,.1],[3.55,-.05,0],[.3,2.85,.2]];
const scene={mind:{canvas:document.getElementById('mind-canvas'),mode:'mind',yaw:.16,pitch:-.07,zoom:1,panX:0,panY:0,selected:null,hover:null,rotate:!matchMedia('(prefers-reduced-motion: reduce)').matches,edges:true,filter:'All',layout:'constellation',projections:[],last:0,drag:null},field:{canvas:document.getElementById('field-canvas'),mode:'field',yaw:.12,pitch:-.1,zoom:1,panX:0,panY:0,selected:null,hover:null,rotate:!matchMedia('(prefers-reduced-motion: reduce)').matches,edges:true,filter:'All',layout:'orbit',projections:[],last:0,drag:null}};
let active='mind',gpuFrame=null,hoverHandler=()=>{},selectHandler=()=>{},agentHandler=()=>{},activeAgent='SYNTHESIS',particlePulse=0;
const colors=['#91bdda','#91a6d2','#cfaa85','#9bc9b5','#bd9bd1','#85b5bc','#c4bc8c','#bd9ca9','#8bbac7','#d1b299','#a4b3ca'];const sectorIndex=new Map(sectors.map((n,i)=>[n.id,i]));
const stars=Array.from({length:1100},()=>({x:rnd(),y:rnd(),s:.25+rnd()*1.1,a:.035+rnd()*.19,z:rnd()}));
const mesh=[];for(let j=0;j<6500;j++){let l=j%2===0?-1:1,theta=rnd()*6.283,v=Math.asin(2*rnd()-1),r=.46+.54*Math.cbrt(rnd()),ridge=.18*Math.sin(theta*7+v*8);let x=l*(.86+r*Math.cos(v)*Math.cos(theta)*1.03),y=Math.sin(v)*r*.99+.12*Math.sin(theta*5),z=r*Math.cos(v)*Math.sin(theta)*1.0;x+=Math.sin(v*3+theta)*ridge;if(j>5200){x*=1.65;y*=1.75;z*=1.3}mesh.push({x:x*.92,y:y*.92,z:z*.86,a:.22+rnd()*.53,s:.5+rnd()*.85,band:l})}
const signals=[];for(let j=0;j<5400;j++){let i=j%sectors.length,c=sectorCenters.get(sectors[i].id),a=rnd()*6.283,v=(rnd()-.5)*2.0,r=Math.pow(rnd(),.62)*(.24+rnd()*.66);signals.push({p:[c[0]+Math.cos(a)*r*Math.cos(v),c[1]+Math.sin(a)*r*.75,c[2]+Math.sin(v)*r*.9],s:.5+rnd()*.85,a:.16+rnd()*.42,sector:i})}
const dendrites=[];for(let i=0;i<220;i++){let s=i%sectors.length,c=sectorCenters.get(sectors[s].id),start=[c[0],c[1],c[2]],a=rnd()*6.28,b=rnd()*6.28,len=.25+rnd()*.72;dendrites.push({a:start,b:[start[0]+len*Math.cos(a),start[1]+len*Math.sin(a),start[2]+Math.cos(b)*len*.5],sector:s})}
function size(s){let b=s.canvas.getBoundingClientRect(),w=Math.max(1,b.width),h=Math.max(1,b.height),r=window.ATLAS_CLARITY.resize(s.canvas,w,h);let ctx=s.canvas.getContext('2d',{alpha:true});ctx.setTransform(r.x,0,0,r.y,0,0);ctx.imageSmoothingQuality='high';return {ctx,w,h}}
function project(p,s,w,h){let [x,y,z]=p;let cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch),rx=cy*x-sy*z,rz=sy*x+cy*z,ry=cp*y-sp*rz;rz=sp*y+cp*rz;let depth=8/(8+rz*.4);let scale=Math.min(w/8.2,h/(s.mode==='mind'?7.2:7.0))*s.zoom*depth;let spread=s.mode==='mind'?Math.max(1,Math.min(1.6,w/(h*1.24))):Math.max(1,Math.min(1.38,w/(h*1.35)));return {x:w*.5+rx*scale*spread+s.panX,y:h*.5+ry*scale+s.panY,depth,z:rz}}
function line(c,a,b,col,width=1){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
function dot(c,x,y,r,color,alpha=1){if(r<=0)return;if(gpuFrame){window.ATLAS_SPECTRAL.point(gpuFrame,x,y,r,color,alpha,4.5);return;}if(r>=1.6)window.ATLAS_SPECTRAL?.fallbackPoint(c,x,y,r,color,alpha*.8,4.5);c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(.32,r*.48),0,Math.PI*2);c.fill();c.globalAlpha=1}
function circle(c,x,y,r,fill,stroke){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}}
function backdrop(c,w,h,t){c.fillStyle='#030508';c.fillRect(0,0,w,h);let grd=c.createRadialGradient(w*.52,h*.52,10,w*.52,h*.52,Math.max(w,h)*.55);grd.addColorStop(0,'#0b131b');grd.addColorStop(.58,'#05080d');grd.addColorStop(1,'#020305');c.fillStyle=grd;c.fillRect(0,0,w,h);
 c.lineWidth=.5;c.strokeStyle='#23303a1b';let step=48;for(let x=0;x<w;x+=step){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=0;y<h;y+=step){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
 for(const p of stars){let x=p.x*w+.1*Math.sin(t*.00014+p.z),y=p.y*h;dot(c,x,y,p.s,'#94b9d1',p.a*(.8+.2*Math.sin(t*.0008+p.z*14)))} }
function draw(s,t){const {ctx:c,w,h}=size(s);if(w<20||h<20)return;if(window.ATLAS_CORTEX){window.ATLAS_CORTEX.draw(s,c,w,h,t,activeAgent);return}const time=s.rotate?t:(s.freezeTime??t);if(s.rotate)s.freezeTime=t;t=time;gpuFrame=window.ATLAS_SPECTRAL?.begin(s.canvas,w,h,t,s.yaw,s.pitch,s.mode==='mind');c.clearRect(0,0,w,h);if(!gpuFrame){if(!window.ATLAS_SPECTRAL?.paintFallback(c,w,h,t,s.panX,s.panY)&&window.ATLAS_SPECTRAL?.prefs.atmosphere!==false)backdrop(c,w,h,t)}let maxLabel=s.mode==='mind'?11:21;
 const typeColor=n=>n.type==='Employer'?colors[(sectorIndex.get(assignments.get(n.id))||0)%colors.length]:types[n.type]||'#a2b6c4';const glowAlpha=s.mode==='mind'?.46:.3;
 // Ambient particle body: atmospheric foreground around the real ontology, not fictitious data.
 for(let i=0;i<(s.mode==='mind'?mesh.length:0);i++){let p=mesh[i],rot=project([p.x*1.82,p.y*1.75,p.z*1.16],s,w,h);if(rot.x<10||rot.x>w-10||rot.y<10||rot.y>h-10)continue;let col=p.band>0?'#759da9':'#7e92ac';dot(c,rot.x,rot.y,p.s*rot.depth,col,p.a*(s.mode==='mind'?.86:.24))}
 for(const sig of (s.mode==='mind'?signals:[])){let pp=project(sig.p,s,w,h);if(pp.x<2||pp.x>w-2||pp.y<2||pp.y>h-2)continue;dot(c,pp.x,pp.y,sig.s*pp.depth,colors[sig.sector%colors.length],sig.a*(s.mode==='mind'?.82:.5))}
 for(const d of []){let a=project(d.a,s,w,h),b=project(d.b,s,w,h);line(c,a,b,colors[d.sector%colors.length]+'28',.65)}
 const points=new Map(),projections=[];
 for(const n of nodes){if(s.filter!=='All'&&n.type!==s.filter)continue;let p=pmap.get(n.id);if(!p)continue;if(s.layout==='orbit'&&s.mode==='field'){let i=indexById.get(n.id),a=i*.618,r=n.type==='Employer'?2.3:n.type==='Sector'?1:n.type==='Evidence'?3.25:2.85;p=[Math.cos(a)*r,Math.sin(a)*r*.8,Math.sin(i*.2)*1.3]}let pt=project(p,s,w,h);if(pt.x<-20||pt.x>w+20||pt.y<-20||pt.y>h+20)continue;points.set(n.id,pt);projections.push({...pt,node:n})}
 s.projections=projections;
 // Every edge here is from the public ontology. Selection highlights real one/two-hop neighbours.
 const selected=s.selected,selectedLinks=new Set((links.get(selected)||[]).map(x=>x.node));
 if(s.edges){for(const edge of edges){let a=points.get(edge.from),b=points.get(edge.to);if(!a||!b)continue;let highlight=selected&&(edge.from===selected||edge.to===selected),base=highlight?'#a7d9e5':'#58748b';line(c,a,b,base+(highlight?(s.mode==='mind'?'66':'bd'):s.mode==='mind'?'17':'39'),highlight?.85:.47);
 if(highlight&&(s.mode!=='mind'||s.hover===selected)){let progress=(t*.00022+noise(edge.from))%1;circle(c,a.x+(b.x-a.x)*progress,a.y+(b.y-a.y)*progress,1.7,'#c2e0e7')}}}
 // Deliberately non-source-backed signal filaments do not create graph edges.
 // Decorative cross-sector links removed; analytical edge lines only come from stored relationships.
 let labels=[],rects=[];
 for(const o of projections){let n=o.node,sector=sectors.findIndex(x=>x.id===n.id),highlight=n.id===selected,near=selectedLinks.has(n.id),hover=n.id===s.hover;let rad=n.type==='Sector'?4.7:n.type==='Employer'?2.0:2.6;if(highlight)rad*=2.2;let color=typeColor(n);if(highlight||hover){c.globalAlpha=.2;circle(c,o.x,o.y,rad+10,color);c.globalAlpha=1;circle(c,o.x,o.y,rad+5,null,'#b5cbd0aa')}
 dot(c,o.x,o.y,rad*o.depth,sector>=0?colors[sector%colors.length]:color,highlight?1.4:near?1.15:.82);
 let named=highlight||hover||(n.type==='Sector'&&(links.get(n.id)||[]).length>=25)||(s.mode==='field'&&n.type==='Employer'&&noise(n.id+'label')>.997);if(named)labels.push({o,highlight,hover})}
 // Agent action topology is interactive, but agent dots represent workflow modules, not graph records.
 if(s.mode==='mind'){const agents=[];agentNames.forEach((agent,i)=>{let p=project(agentCoords[i],s,w,h),core=project([0,0,0],s,w,h);let active=agent[0]===activeAgent;
 c.strokeStyle=active?'#81afbf99':'#6a84904f';c.lineWidth=active?1:.65;c.beginPath();c.moveTo(core.x,core.y);c.quadraticCurveTo((p.x+core.x)*.5,(p.y+core.y)*.5-35,p.x,p.y);c.stroke();let v=(t*.00015+i*.13)%1;circle(c,p.x+(core.x-p.x)*v,p.y+(core.y-p.y)*v,1.4,active?'#cde9ed':'#7ea8ba');circle(c,p.x,p.y,active?13:10,'#0c151b',active?'#abc5d0':'#536b78');circle(c,p.x,p.y,active?4:3,active?'#9ecad5':'#618b9e');c.textAlign='center';c.font='10px "IBM Plex Mono",monospace';c.fillStyle=active?'#d6e6e9':'#96aeba';c.fillText(agent[0],p.x,p.y+27);c.font='8px "IBM Plex Mono",monospace';c.fillStyle='#566f7e';c.fillText('AGENT '+agent[1],p.x,p.y+41);c.textAlign='left';agents.push({...p,agent:agent[0]})});s.agentProjections=agents;
 // Central active nucleus and subtle concentric resonant rings.
 let core=project([0,0,0],s,w,h);const cg=c.createRadialGradient(core.x,core.y,0,core.x,core.y,76);cg.addColorStop(0,'#b2e2eb26');cg.addColorStop(.5,'#527b9d16');cg.addColorStop(1,'#09141c00');c.fillStyle=cg;c.fillRect(core.x-76,core.y-76,152,152);for(let r=0;r<3;r++){let rr=22+r*19+Math.sin(t*.0006+r)*1.5;circle(c,core.x,core.y,rr,null,'#6b8b9c'+['35','24','17'][r])}circle(c,core.x,core.y,13,'#18252b','#b3d5df');circle(c,core.x,core.y,3.2,'#d0ebee');c.textAlign='center';c.fillStyle='#e1edf0';c.font='11px "IBM Plex Mono",monospace';c.fillText('ULTRON / CORE',core.x,core.y+85);c.textAlign='left'; }
 c.textBaseline='middle';c.font='10px "IBM Plex Mono",monospace';labels.sort((a,b)=>(a.highlight||a.hover?0:1)-(b.highlight||b.hover?0:1));for(const {o,highlight,hover} of labels){let txt=o.node.label;if(txt.length>27)txt=txt.slice(0,26)+'…';let wd=txt.length*6.1,x=Math.max(6,Math.min(w-wd-8,o.x+9)),y=Math.max(10,Math.min(h-10,o.y-8));if(!highlight&&!hover&&rects.some(r=>Math.abs(r.y-y)<13&&Math.abs(r.x-x)<Math.max(r.w,wd)*.82))continue;rects.push({x,y,w:wd});c.fillStyle=highlight?'#f0e4cf':hover?'#f0f5f5':o.node.type==='Sector'?'#b5c7ce':'#8e9fab';c.fillText(txt,x,y);if(rects.length>maxLabel)break}
 if(gpuFrame)window.ATLAS_SPECTRAL.flush(gpuFrame);gpuFrame=null;
 if(s.mode==='mind'){const el=document.getElementById('cam-readout');if(el)el.textContent=s.zoom.toFixed(2)+'×'}else{let e=document.getElementById('field-nodes');if(e)e.textContent=projections.length}
 }
function point(s,e){let r=s.canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function nearest(s,p,threshold=18){const hit=(s.labelProjections||[]).find(q=>p.x>=q.x&&p.x<=q.x+q.w&&p.y>=q.y&&p.y<=q.y+q.h);if(hit)return hit.node;let best={dist:threshold,item:null};for(const o of s.projections){const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<best.dist){best={dist:d,item:o.node}}}return best.item}
const M=window.ATLAS_MOTION,reduce=matchMedia('(prefers-reduced-motion: reduce)');
for(const s of Object.values(scene))s.camera=M.create(s);
const defaultCamera=s=>({yaw:s.mode==='mind'?.16:.12,pitch:s.mode==='mind'?-.07:-.10,zoom:1,panX:0,panY:0});
const present=s=>s.canvas.closest('.screen')?.classList.contains('active');
function interrupt(s){let c=s.camera;c.flight=null;c.pending=null;c.focus=null;c.target=M.snapshot(s);c.lastInput=performance.now()}
function fly(s,target){s.camera.lastInput=performance.now();M.fly(s,target,s.camera.lastInput);if(reduce.matches&&!s.rotate&&!s.camera.userMotion)M.step(s,s.camera.lastInput,0,true)}
function recenter(s){interrupt(s);s.camera.stack=[];fly(s,defaultCamera(s));}
function focus(s,n){if(!n||!present(s))return;s.camera.stack.push({pose:M.snapshot(s),selected:s.selected});if(s.camera.stack.length>24)s.camera.stack.shift();interrupt(s);s.camera.pending=n.id;}
function back(s){const entry=s.camera.stack.pop();interrupt(s);if(entry){s.hover=null;s.selected=entry.selected||null;fly(s,entry.pose)}else{recenter(s)}}
function zoomAt(s,f,p){let c=s.camera;if(c.flight||c.focus||c.pending)interrupt(s);c.lastInput=performance.now();let rect=s.canvas.getBoundingClientRect(),o=s.cameraOrigin||{x:rect.width*.5,y:rect.height*.49};p=p||o;let old=c.target.zoom,next=M.clamp(old*f,.48,5),ratio=next/old;c.target.panX=M.anchor(c.target.panX,o.x,p.x,ratio);c.target.panY=M.anchor(c.target.panY,o.y,p.y,ratio);c.target.zoom=next;if(reduce.matches&&!s.rotate&&!c.userMotion)M.step(s,performance.now(),0,true)}
function choose(s,n){focus(s,n);s.selected=n.id;selectHandler(n)}
for(const s of Object.values(scene)){
 const canvas=s.canvas;
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;const p=point(s,e);interrupt(s);s.drag={x:p.x,y:p.y,...M.snapshot(s),moved:false,pan:e.shiftKey||e.pointerType==='touch',id:e.pointerId};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{let p=point(s,e);if(s.drag){if(s.drag.id!==e.pointerId)return;let dx=p.x-s.drag.x,dy=p.y-s.drag.y,t=s.camera.target;if(Math.hypot(dx,dy)>4)s.drag.moved=true;if(s.drag.moved){if(s.drag.pan){t.panX=s.drag.panX+dx;t.panY=s.drag.panY+dy}else{t.yaw=s.drag.yaw+dx*.006;t.pitch=M.clamp(s.drag.pitch+dy*.005,-1.05,1.05)}s.camera.lastInput=performance.now()}return}let n=nearest(s,p);s.hover=n?.id||null;canvas.style.cursor=n?'pointer':'grab';hoverHandler(n?.label||'SELECT A CLUSTER TO INSPECT ITS STRUCTURE')});
 canvas.addEventListener('pointerleave',()=>{if(!s.drag)s.hover=null});
 canvas.addEventListener('pointerup',e=>{if(!s.drag||s.drag.id!==e.pointerId)return;let moved=s.drag.moved;s.drag=null;if(moved)return;let n=nearest(s,point(s,e));if(n)choose(s,n)});
 canvas.addEventListener('pointercancel',()=>{s.drag=null});
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoomAt(s,Math.exp(-M.clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1),-450,450)*.00165),point(s,e))},{passive:false});
 canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','0','Escape'].includes(e.key))return;e.preventDefault();if(e.key==='0'){recenter(s);return}if(e.key==='Escape'){back(s);return}if(e.key==='+'||e.key==='='){zoomAt(s,1.25);return}if(e.key==='-'){zoomAt(s,.8);return}interrupt(s);const t=s.camera.target;if(e.key==='ArrowLeft')t.yaw-=.13;if(e.key==='ArrowRight')t.yaw+=.13;if(e.key==='ArrowUp')t.pitch=M.clamp(t.pitch-.10,-1.05,1.05);if(e.key==='ArrowDown')t.pitch=M.clamp(t.pitch+.10,-1.05,1.05)});
 canvas.addEventListener('dblclick',e=>{e.preventDefault();recenter(s)});
 const id=s.mode==='mind'?'mind':'field';
 document.getElementById(id+'-zoom-in').onclick=()=>zoomAt(s,1.35);
 document.getElementById(id+'-zoom-out').onclick=()=>zoomAt(s,1/1.35);
 document.getElementById(id+'-back-camera').onclick=()=>back(s);
 document.getElementById(id+'-focus-camera').onclick=()=>focus(s,byId.get(s.selected));
 document.getElementById(id+'-cruise').onclick=e=>{let c=s.camera;c.cruise=!c.cruise;if(!c.cruise&&!c.flight)c.target.yaw=s.yaw;c.lastInput=0;e.currentTarget.setAttribute('aria-pressed',String(c.cruise));e.currentTarget.textContent=c.cruise?'ORBIT ON':'ORBIT OFF'};
}
let last=0,lastMode=null;
function tick(t){
 requestAnimationFrame(tick);
 const s=scene[active];
 if(!s||!present(s)||document.hidden||s.canvas.getBoundingClientRect().width<20){last=0;lastMode=null;return;}
 if(lastMode!==active){last=0;lastMode=active;}
 if(last&&t-last<(s.rotate||s.camera.flight||s.camera.pending||s.drag?12:55))return; // paused view avoids needless full-rate redraws
 const delta=last?Math.min(250,t-last):16;last=t;
 const pref=s.mode==='mind'?window.ATLAS_CORTEX?.preferences:window.ATLAS_CORTEX?.fieldPreferences;
 M.step(s,t,delta,reduce.matches,pref?.speed??1);
 draw(s,t);
 const cam=s.camera,el=document.getElementById(s.mode+'-camera-state');
 if(el){const msg=cam.flight||cam.pending?'TRAVELLING':cam.focus?'FOCUS':s.zoom>=2.15?'DETAIL':s.zoom>=1.35?'CLUSTER':'OVERVIEW';const angle=((s.yaw*180/Math.PI)%360+360)%360;const status=cam.orbiting?' · ORBIT '+angle.toFixed(1)+'°':s.rotate?' · HOLD':' · PAUSED';const label=msg+' · '+s.zoom.toFixed(2)+'×'+status;if(el.textContent!==label)el.textContent=label;}
 const ob=document.getElementById(s.mode+'-cruise');const label=!cam.cruise?'ORBIT OFF':!s.rotate?'ORBIT PAUSED':cam.flight||cam.pending||s.drag?'ORBIT HOLD':'ORBIT ON';if(ob.textContent!==label)ob.textContent=label;ob.setAttribute('aria-pressed',String(cam.cruise));
 document.getElementById(s.mode+'-back-camera').disabled=!cam.stack.length&&!cam.focus&&!cam.pending;
 document.getElementById(s.mode+'-focus-camera').disabled=!s.selected;
}
requestAnimationFrame(tick);
window.ATLAS_NEURAL={data,nodes,edges,byId,links,agentNames,selectNode(n){let node=typeof n==='string'?byId.get(n):n;if(!node)return false;focus(scene[active],node);for(const s of Object.values(scene))s.selected=node.id;selectHandler(node);return true},setActive(v){if(scene[v]){active=v;last=0;lastMode=null}},setFilter(type){scene.field.filter=type},setLayout(type){scene.field.layout=type;recenter(scene.field)},setAgent(agent){activeAgent=agent},setHandlers(handlers={}){hoverHandler=handlers.hover||hoverHandler;selectHandler=handlers.select||selectHandler;agentHandler=handlers.agent||agentHandler},clearMindSelection(){scene.mind.selected=null;scene.mind.hover=null;recenter(scene.mind)},clearFieldSelection(){scene.field.selected=null;scene.field.hover=null;recenter(scene.field)},getSelected(){return byId.get(scene[active].selected)},reset(){recenter(scene[active])},recenter(mode=active){recenter(scene[mode])},camera(mode=active){const s=scene[mode];return {...M.snapshot(s),focus:s.camera.focus,pending:s.camera.pending,flight:!!s.camera.flight,cruise:s.camera.cruise,orbiting:!!s.camera.orbiting,motion:s.rotate,targetZoom:s.camera.target.zoom,frames:s.camera.frames,clock:s.camera.clock,depth:s.camera.stack.length,visible:s.projections.map(p=>({id:p.node.id,x:p.x,y:p.y}))}},motion(toggle,mode=active){const s=scene[mode];s.rotate=!!toggle;s.camera.userMotion=true;if(!s.rotate&&!s.camera.flight)s.camera.target.yaw=s.yaw;return s.rotate},isMotion(mode=active){return !!scene[mode]?.rotate},edges(toggle,mode=active){scene[mode].edges=toggle;return toggle},stats(){return{nodes:nodes.length,edges:edges.length,employers:nodes.filter(n=>n.type==='Employer').length}},find(q,limit=15){const query=String(q||'').trim().toLowerCase();if(!query)return[];return searchIndex.map(({n,label,attrs})=>({n,score:label===query?100:label.startsWith(query)?75:label.includes(query)?45:attrs.includes(query)?5:0})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.n)},related(id,limit=30){return(links.get(id)||[]).slice(0,limit).map(x=>({...x,n:byId.get(x.node)}))}};
})();
