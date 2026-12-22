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
// Original procedural cortical sculpture. Not an MRI or anatomical atlas.
// Surface samples carry normals, crease depth and material; graph positions are separate.
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{let m=Math.hypot(...a)||1;return a.map(x=>x/m)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function cortical(d,side){
 const [u,v,w]=d;
 // Warped, intersecting sulcal patterns. The medial wall is flattened rather than spherical.
 const A=8.1*u+4.6*v-7.8*w+1.4*Math.sin(5.1*v+3.8*w)+.72*Math.sin(9*w-2*u);
 const B=3.1*u-9.2*v+5.2*w+1.7*Math.sin(4.7*u-3.9*w)+.64*Math.sin(10*v+2*w);
 const C=6.5*u+6.2*v+2.3*w+1.3*Math.sin(5.9*w+3*v);
 const f1=Math.pow(Math.abs(Math.sin(A)),9),f2=Math.pow(Math.abs(Math.sin(B)),12),f3=Math.pow(Math.abs(Math.sin(C)),13);
 const crease=Math.max(f1*.94,f2*(.38+.52*(.5+.5*Math.sin(5*u+4*w))),f3*.34);
 const outer=(1+u)*.5;
 const radial=1-.172*crease+.020*Math.sin(A*1.5+B)*Math.sin(C);
 const x=side*(.055+Math.max(0,.61+u*.69)*radial);
 const lobe=1+.12*Math.sin(2.8*w-.6)-.14*Math.max(0,w);
 const y=-.28+v*.92*radial*lobe+.16*Math.max(0,v)*Math.exp(-Math.pow((w+.17)*2.1,2))*outer;
 const z=w*1.49*radial+.06*(1-v)-.09*outer;
 return {p:[x,y,z],crease};
}
function cerebellum(d,side){const [u,v,w]=d,fold=.025*Math.sin(v*47+Math.sin(w*7)*2);return {p:[side*(.36+u*.48),.52+v*(.39+fold),.84+w*(.55+fold)],crease:.35+.3*Math.sin(v*47+Math.sin(w*7)*2)};}
function stem(d){return {p:[d[0]*.18,.77+d[1]*.38,.44+d[2]*.22],crease:.08};}
function surfaceSample(fn,d,side){const a=fn(d,side),t=norm(cross(d,Math.abs(d[1])>.88?[1,0,0]:[0,1,0])),b=norm(cross(d,t)),eps=.0015;
 const f=fn(norm(d.map((x,j)=>x+eps*t[j])),side).p,g=fn(norm(d.map((x,j)=>x+eps*b[j])),side).p;
 let normal=norm(cross(f.map((x,j)=>x-a.p[j]),g.map((x,j)=>x-a.p[j])));
 const center=fn([0,0,0],side).p;if(dot3(normal,a.p.map((x,j)=>x-center[j]))<0)normal=normal.map(x=>-x);
 return {p:a.p,n:normal,g:a.crease};}
function unit(){const y=2*r()-1,a=tau*r(),q=Math.sqrt(1-y*y);return [q*Math.cos(a),y,q*Math.sin(a)]}
const shell=[];const SC=144000;
for(let j=0;j<SC;j++){const side=j%2?1:-1,d=unit(),fn=j<126000?cortical:j<141000?cerebellum:stem;const a=surfaceSample(fn,d,side);shell.push({p:a.p,n:a.n,g:a.g,a:.65+.35*r(),k:1,size:.65+.55*r()})}
// Connected surface tessellation, independent of the graph. Each vertex has a normal.
const sculptureMeshes=[],previewMeshes=[];
function buildMesh(fn,side,rows,cols,target=sculptureMeshes){const vertices=[],tri=[];
 for(let i=0;i<=rows;i++){const t=.0001+(Math.PI-.0002)*i/rows;for(let j=0;j<=cols;j++){const a=tau*j/cols;vertices.push(surfaceSample(fn,[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)],side));}}
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;tri.push(a,b,a+1,a+1,b,b+1)}target.push({vertices,tri:new Uint32Array(tri)});
}
for(const side of [-1,1]){buildMesh(cortical,side,98,152);buildMesh(cerebellum,side,48,76)}buildMesh(stem,1,32,48);
for(const side of [-1,1]){buildMesh(cortical,side,58,90,previewMeshes);buildMesh(cerebellum,side,26,46,previewMeshes)}buildMesh(stem,1,20,32,previewMeshes);
const cCenters=sectors.map((_,j)=>{let y=1-2*(j+.5)/sectors.length,a=j*2.399963,q=Math.sqrt(1-y*y);return [q*Math.cos(a)*2.35,y*1.85,q*Math.sin(a)*1.65]});
// Industry anchors sit on the sculpture; no biological meaning is implied.
const hCenters=sectors.map((_,j)=>{let y=1-2*(j+.5)/sectors.length,a=j*2.399963,q=Math.sqrt(1-y*y);return cortical([q*Math.cos(a),y,q*Math.sin(a)],j%2?1:-1).p});
const indexKinds=Object.fromEntries(kinds.map(k=>[k,0]));
const layoutGroups=kinds.map((k,i)=>({k,x:-2.35+i*.94}));
for(let i=0;i<N;i++){
 const n=nodes[i],k=kinds.indexOf(n.type),s=cluster[i],center=hCenters[s]||[0,0,0],cc=cCenters[s]||[0,0,0],u=sphere(),f=indexKinds[n.type]++,p=(f+.5)/(counts[n.type]||1);
 const offset=n.type==='Sector'?0:n.type==='Employer'?.115:.17;
 locs.anatomy[i]=center.map((x,j)=>x+u[j]*offset);
 const spread=n.type==='Sector'?0:.13+(k>1?.33:.23);locs.clusters[i]=[cc[0]+u[0]*spread,cc[1]+u[1]*spread,cc[2]+u[2]*spread];
 locs.flow[i]=[layoutGroups[k]?.x??0,-2.22+4.44*p,(hash(n.id+'z')-.5)*.12];
}
// Record-linked micro clouds: one visual cloud per source record, not invented records.
const samples=[];for(let i=0;i<N;i++){const k=kinds.indexOf(nodes[i].type),num=k===0?28:k===1?12:7;for(let j=0;j<num;j++){const u=sphere(),radius=k===0?.19:k===1?.12:.10;samples.push({i,off:u.map(x=>x*radius),a:.08+r()*.31,s:.35+r()*.70})}}
let prefs={form:'anatomy',palette:'ember',colour:'type',density:'full',labels:'focus',speed:1,filter:'All',shell:true,material:'hybrid'};let old='anatomy',next='anatomy',transition=1,last=0,clock=0,lastStats=null,fromPositions=null,fromShell=1,fromAngle=1,fromScale=3.2,currentAngle=1,currentScale=3.2,currentShell=1;
const get=id=>document.getElementById(id);const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n};
function changeForm(form){if(!locs[form]||form===next)return;const m=transition*transition*(3-2*transition);fromPositions=locs[next].map((b,i)=>{const a=fromPositions?.[i]||locs[old][i];return a.map((x,k)=>mix(x,b[k],m))});fromShell=currentShell;fromAngle=currentAngle;fromScale=currentScale;old=next;next=form;transition=0;prefs.form=form;const d=get('cortex-mode');if(d)d.textContent=({anatomy:'01 / CORTICAL FIELD',clusters:'02 / SECTOR CONSTELLATION',flow:'03 / RELATIONSHIP FLOW'})[form]}
function configure(){get('cortex-export')?.addEventListener('click',capture);const form=get('cortex-form');if(!form)return;if(innerWidth<600){get('cortex-controls').hidden=true;get('cortex-settings').setAttribute('aria-expanded','false')}form.onchange=()=>changeForm(form.value);for(const [id,key] of [['cortex-palette','palette'],['cortex-colour','colour'],['cortex-density','density'],['cortex-labels','labels'],['cortex-filter','filter'],['cortex-material','material']])get(id).onchange=e=>prefs[key]=e.target.value;get('cortex-speed').oninput=e=>{prefs.speed=+e.target.value;get('cortex-speed-label').textContent=prefs.speed.toFixed(1)+'×'};get('cortex-shell').onchange=e=>prefs.shell=e.target.checked;get('cortex-settings').onclick=()=>{const p=get('cortex-controls');p.hidden=!p.hidden;get('cortex-settings').setAttribute('aria-expanded',String(!p.hidden))};get('cortex-search').addEventListener('keydown',e=>{if(e.key==='Enter'){const n=window.ATLAS_NEURAL.find(e.target.value,1)[0];if(n)window.ATLAS_NEURAL.selectNode(n);get('cortex-search-result').textContent=n?'Selected / '+n.label:'No matching object'}});get('cortex-clear').onclick=()=>{prefs.filter='All';get('cortex-filter').value='All';window.ATLAS_NEURAL.clearMindSelection();get('cortex-search-result').textContent='Selection cleared'};const box=get('cortex-legend');for(let k of kinds){let row=el('div',null,'cx-key');let sw=el('i');sw.dataset.kind=k;row.append(sw,el('span',k),el('b',String(counts[k])));box.append(row)}updateLegend();get('cortex-palette').addEventListener('change',updateLegend);get('cortex-colour').addEventListener('change',updateLegend)}
function updateLegend(){document.querySelectorAll('#cortex-legend i').forEach(x=>x.style.background=prefs.colour==='sector'?'#829099':palettes[prefs.palette][kinds.indexOf(x.dataset.kind)])}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',configure);else configure();
// Depth-tested point splats. Each point is shaded from its 3D surface normal, not painted as a flat dot.
const raster=document.createElement('canvas'), rc=raster.getContext('2d',{alpha:true});let depthBuffer=null,frameImage=null;
const materials={ember:[[19,11,11],[173,85,55],[255,229,187]],verdant:[[9,23,19],[75,152,107],[213,251,196]],ice:[[11,20,32],[86,151,199],[230,249,255]],spectrum:[[19,13,27],[148,112,173],[248,218,201]]};
// Optional native WebGL rendering of the same original geometry. No external library or asset.
let gpu=null,gpuAttempted=false,rendererName='Software 3D',lastRasterKey='';
function initGpu(){if(gpuAttempted)return gpu;gpuAttempted=true;try{
 const cv=document.createElement('canvas'),gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)return null;
 const vertex=`attribute vec3 aPos;attribute vec3 aNormal;attribute float aGroove;attribute float aSize;uniform vec4 uRot;uniform vec4 uView;uniform vec2 uCenter;uniform vec3 uDark,uMid,uHigh;uniform float uAlpha,uMode,uPixel;varying vec4 vColor;varying float vMode;
 void main(){float cy=uRot.x,sy=uRot.y,cp=uRot.z,sp=uRot.w;float x=cy*aPos.x-sy*aPos.z,z=sy*aPos.x+cy*aPos.z,y=cp*aPos.y-sp*z;z=sp*aPos.y+cp*z;float depth=8.0/(8.0+z*.45);vec2 q=uCenter+vec2(x,y)*uView.z*depth;gl_Position=vec4(q.x/uView.x*2.0-1.0,1.0-q.y/uView.y*2.0,z*.20-(uMode>.5?.002:0.0),1.0);gl_PointSize=clamp(aSize*uPixel*depth*1.2,1.0,7.0);
 float nx=cy*aNormal.x-sy*aNormal.z,nz=sy*aNormal.x+cy*aNormal.z,ny=cp*aNormal.y-sp*nz;nz=sp*aNormal.y+cp*nz;vec3 n=vec3(nx,ny,nz);float face=clamp(-nz,0.0,1.0);float diff=max(0.0,dot(n,normalize(vec3(-.52,-.69,-.64))));float fill=max(0.0,dot(n,vec3(.70,.08,-.58)));float rim=pow(1.0-face,2.8)*clamp(nx*.55-ny*.45-nz*.1+.35,0.0,1.0);float spec=pow(max(0.0,dot(n,vec3(-.26,-.38,-.89))),22.0);float lum=clamp((.11+.67*diff+.15*fill+.26*rim+.20*spec)*(1.0-.63*clamp(aGroove,0.0,1.0)),0.0,1.0);vec3 rgb=mix(mix(uDark,uMid,min(1.0,lum*1.4)),uHigh,pow(lum,2.0));float gain=uMode>.5?1.25:uView.w;vColor=vec4(min(rgb*gain,vec3(1.0)),uAlpha*(uMode>.5?(.45+.48*face):1.0));vMode=uMode;}`;
 const fragment=`precision mediump float;varying vec4 vColor;varying float vMode;void main(){if(vMode>.5){float d=length(gl_PointCoord-.5)*2.0;if(d>1.0)discard;gl_FragColor=vec4(vColor.rgb,vColor.a*(1.0-.65*d*d));}else gl_FragColor=vColor;}`;
 function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
 const pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const attributes=['aPos','aNormal','aGroove','aSize'].map(n=>gl.getAttribLocation(pr,n));const uniforms=Object.fromEntries(['uRot','uView','uCenter','uDark','uMid','uHigh','uAlpha','uMode','uPixel'].map(n=>[n,gl.getUniformLocation(pr,n)]));
 function upload(vs,indices){const floats=new Float32Array(vs.length*8);vs.forEach((a,i)=>floats.set([...a.p,...a.n,a.g,a.size||1],i*8));let buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,floats,gl.STATIC_DRAW);let ib=null;if(indices){ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)}return {buffer,ib,count:indices?indices.length:vs.length}}
 const meshes=sculptureMeshes.map(m=>upload(m.vertices,m.tri)),fine=upload(shell),reduced=upload(shell.filter((_,i)=>i%3===0));
 function bind(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);[3,3,1,1].forEach((n,i)=>{const a=attributes[i];if(a>=0){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,32,[0,12,24,28][i])}});if(m.ib)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib)}
 gpu={cv,gl,pr,uniforms,meshes,fine,reduced,bind};cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu=null;rendererName='Software 3D'});return gpu;
 }catch(e){gpu=null;return null}}
function renderHardware(c,w,h,R,alpha,palette,density){const g=initGpu();if(!g)return false;try{const {cv,gl,pr,uniforms:u}=g;const dpr=Math.min(2,c.getTransform().a||1),W=Math.round(w*dpr),H=Math.round(h*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);gl.useProgram(pr);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.uniform4f(u.uRot,R.cy,R.sy,R.cp,R.sp);gl.uniform4f(u.uView,w,h,R.scale,prefs.material==='surface'?1.12:.73);gl.uniform2f(u.uCenter,R.centerX,R.centerY);const mat=materials[palette]||materials.ember;[u.uDark,u.uMid,u.uHigh].forEach((x,i)=>gl.uniform3fv(x,mat[i].map(v=>v/255)));gl.uniform1f(u.uPixel,dpr*Math.max(.85,Math.min(3.5,h/720)));
 gl.depthMask(true);if(prefs.material!=='particles'){gl.uniform1f(u.uMode,0);gl.uniform1f(u.uAlpha,alpha*(prefs.material==='surface'?1:.91));for(const m of g.meshes){g.bind(m);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)}}
 if(prefs.material!=='surface'){gl.uniform1f(u.uMode,1);gl.uniform1f(u.uAlpha,alpha);gl.depthMask(prefs.material==='particles');const m=density==='full'?g.fine:g.reduced;g.bind(m);gl.drawArrays(gl.POINTS,0,m.count);gl.depthMask(true)}gl.flush();if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)return false;c.save();c.globalAlpha=1;c.drawImage(cv,0,0,w,h);c.restore();rendererName='WebGL 3D';return true;
 }catch(e){gpu=null;return false}}
function renderCortex(c,w,h,proj,R,alpha,palette,density,exporting){
 if(!exporting&&renderHardware(c,w,h,R,alpha,palette,density))return;rendererName='Software 3D';
 const physical=Math.max(1,c.getTransform().a),mult=Math.min(physical,Math.max(1,2160/h));const W=Math.round(w*mult),H=Math.round(h*mult);
 if(raster.width!==W||raster.height!==H||!frameImage){raster.width=W;raster.height=H;frameImage=rc.createImageData(W,H);depthBuffer=new Float32Array(W*H);lastRasterKey=''}
 const key=[W,H,R.cy,R.sy,R.cp,R.sp,R.scale,R.centerX,R.centerY,alpha,palette,density,prefs.material].join('|');if(key===lastRasterKey){c.drawImage(raster,0,0,w,h);return}lastRasterKey=key;
 const buf=frameImage.data;buf.fill(0);depthBuffer.fill(Infinity);const mat=materials[palette]||materials.ember,light=norm([-.52,-.69,-.64]),step=density==='full'?1:3;
 const surface=prefs.material!=='particles',points=prefs.material!=='surface';
 function shade(a){let [nx,ny,nz]=a.n;let x=R.cy*nx-R.sy*nz,z=R.sy*nx+R.cy*nz,y=R.cp*ny-R.sp*z;z=R.sp*ny+R.cp*z;
 const face=clamp(-z,0,1),diff=clamp(x*light[0]+y*light[1]+z*light[2],0,1),fill=clamp(x*.70+y*.08-z*.58,0,1),rim=Math.pow(1-face,2.8)*clamp(x*.55-y*.45-z*.1+.35,0,1),spec=Math.pow(Math.max(0,x*(-.26)+y*(-.38)+z*(-.89)),22);
 const glow=clamp((.11+.67*diff+.15*fill+.26*rim+.20*spec)*(1-.63*clamp(a.g,0,1)),0,1),hi=Math.pow(glow,2.0),lo=Math.min(1,glow*1.40);
 return [mix(mix(mat[0][0],mat[1][0],lo),mat[2][0],hi),mix(mix(mat[0][1],mat[1][1],lo),mat[2][1],hi),mix(mix(mat[0][2],mat[1][2],lo),mat[2][2],hi),face];}
 if(surface){
 for(const mesh of (density==='full'?sculptureMeshes:previewMeshes)){const vs=mesh.vertices.map(v=>{const p=proj(v.p),rgb=shade(v);return {x:p.x*mult,y:p.y*mult,z:p.z,r:rgb[0],g:rgb[1],b:rgb[2]}}),tr=mesh.tri;
 for(let t=0;t<tr.length;t+=3){const a=vs[tr[t]],b=vs[tr[t+1]],d=vs[tr[t+2]],den=(b.y-d.y)*(a.x-d.x)+(d.x-b.x)*(a.y-d.y);if(Math.abs(den)<.05)continue;
 const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,d.x))),x1=Math.min(W-1,Math.ceil(Math.max(a.x,b.x,d.x))),y0=Math.max(0,Math.floor(Math.min(a.y,b.y,d.y))),y1=Math.min(H-1,Math.ceil(Math.max(a.y,b.y,d.y)));if(x0>x1||y0>y1)continue;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((b.y-d.y)*(x+.5-d.x)+(d.x-b.x)*(y+.5-d.y))/den,v=((d.y-a.y)*(x+.5-d.x)+(a.x-d.x)*(y+.5-d.y))/den,q=1-u-v;if(u<-.001||v<-.001||q<-.001)continue;const i=y*W+x,z=a.z*u+b.z*v+d.z*q;if(z>=depthBuffer[i])continue;depthBuffer[i]=z;const k=i*4,gain=prefs.material==='surface'?1.12:.73;buf[k]=(a.r*u+b.r*v+d.r*q)*gain;buf[k+1]=(a.g*u+b.g*v+d.g*q)*gain;buf[k+2]=(a.b*u+b.b*v+d.b*q)*gain;buf[k+3]=Math.round(255*alpha*(prefs.material==='surface'?1:.91));}
 }}
 }
 if(points){const scalePoint=Math.max(.75,Math.min(3.5,h/720))*mult;
 for(let i=0;i<shell.length;i+=step){const a=shell[i],p=proj(a.p);const X=Math.round(p.x*mult),Y=Math.round(p.y*mult);if(X<4||X>=W-4||Y<4||Y>=H-4)continue;const rgb=shade(a),face=rgb[3];
 const rad=Math.min(3,Math.max(1,Math.round(a.size*scalePoint*p.depth*.53))),opacity=clamp((.45+.48*face)*a.a*alpha,0,1),gain=surface?1.25:1.14;
 for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){let q=(dx*dx+dy*dy)/(rad*rad+.3);if(q>1.1)continue;const ix=(Y+dy)*W+X+dx;if(p.z>depthBuffer[ix]+(surface?.026:.012))continue;const k=ix*4,a0=opacity*(1-.65*q);if(surface){const blend=a0*.58;buf[k]=mix(buf[k],Math.min(255,rgb[0]*gain),blend);buf[k+1]=mix(buf[k+1],Math.min(255,rgb[1]*gain),blend);buf[k+2]=mix(buf[k+2],Math.min(255,rgb[2]*gain),blend);buf[k+3]=Math.max(buf[k+3],Math.round(a0*255));}else if(p.z<depthBuffer[ix]-.012||buf[k+3]<a0*255){depthBuffer[ix]=Math.min(depthBuffer[ix],p.z);buf[k]=rgb[0]*gain;buf[k+1]=rgb[1]*gain;buf[k+2]=rgb[2]*gain;buf[k+3]=Math.round(a0*255)}}
 }}
 rc.putImageData(frameImage,0,0);c.save();c.globalAlpha=1;c.drawImage(raster,0,0,w,h);c.restore();
}
function draw(s,c,w,h,t,activeAgent,exporting=false){
 const started=performance.now();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,dt=exporting?0:last?Math.min(100,Math.max(0,t-last)):0;if(!exporting)last=t;if(s.rotate&&!reduced)clock+=dt*prefs.speed;transition=Math.min(1,transition+(reduced||!s.rotate?1:dt/850));const morph=transition*transition*(3-2*transition);const frameClock=clock;
 c.clearRect(0,0,w,h);c.fillStyle='#020304';c.fillRect(0,0,w,h);
 const gl=c.createRadialGradient(w*.50,h*.45,0,w*.50,h*.45,Math.max(w,h)*.51);gl.addColorStop(0,'#090c0d');gl.addColorStop(.46,'#030505');gl.addColorStop(1,'#020304');c.fillStyle=gl;c.fillRect(0,0,w,h);
 currentAngle=mix(fromAngle,next==='flow'?0:1,morph);currentScale=mix(fromScale,next==='anatomy'?3.2:5.35,morph);const scale=Math.min(w/mix(6.7,4.4,currentShell),h/currentScale)*s.zoom,cy=Math.cos(s.yaw*currentAngle),sy=Math.sin(s.yaw*currentAngle),cp=Math.cos(s.pitch*currentAngle),sp=Math.sin(s.pitch*currentAngle),centerX=w*.50+s.panX,centerY=h*.52+s.panY;
 function proj(p){let x=p[0],y=p[1],z=p[2];{let rx=cy*x-sy*z,rz=sy*x+cy*z;x=rx;y=cp*y-sp*rz;z=sp*p[1]+cp*rz}let depth=8/(8+z*.45);return{x:centerX+x*scale*depth,y:centerY+y*scale*depth,depth,z}}
 const palette=palettes[prefs.palette],cols=nodes.map((n,i)=>prefs.colour==='sector'&&cluster[i]>=0?sectorColors[cluster[i]%sectorColors.length]:palette[kinds.indexOf(n.type)]||'#c2cbd0');
 const pp=new Array(N),visible=new Uint8Array(N),world=new Array(N),sel=by.get(s.selected),near=new Set(sel===undefined?[]:adjacent[sel]);let shown=0,actual=0;for(let i=0;i<N;i++){const a=fromPositions?.[i]||locs[old][i],b=locs[next][i],p=[mix(a[0],b[0],morph),mix(a[1],b[1],morph),mix(a[2],b[2],morph)];world[i]=p;pp[i]=proj(p);if(prefs.filter==='All'||nodes[i].type===prefs.filter||i===sel){visible[i]=1;shown++}}
 currentShell=mix(fromShell,next==='anatomy'?1:0,morph);const shellAlpha=prefs.shell?currentShell:0;
 if(shellAlpha>.01)renderCortex(c,w,h,proj,{cy,sy,cp,sp,scale,centerX,centerY},shellAlpha*(sel===undefined?1:.68),prefs.palette,prefs.density,exporting);
 // Real source relationships. Context fades around a selected record.
 if(s.edges){for(const e of edges){const a=by.get(e.from),b=by.get(e.to);if(a===undefined||b===undefined||!visible[a]||!visible[b])continue;actual++;let A=pp[a],B=pp[b],focus=a===sel||b===sel;c.strokeStyle=focus?'#f3d3a7':cols[a];c.globalAlpha=focus?.63:sel!==undefined?.022:next==='flow'?.12:next==='anatomy'?.018:.063;c.lineWidth=focus?1.1:.55;c.beginPath();c.moveTo(A.x,A.y);if(next==='flow'){let m=(A.x+B.x)/2;c.bezierCurveTo(m,A.y,m,B.y,B.x,B.y)}else{let bend=(hash(e.id)-.5)*scale*.22;c.quadraticCurveTo((A.x+B.x)*.5+bend,(A.y+B.y)*.5+bend,B.x,B.y)}c.stroke();if(focus){const u=(frameClock*.00024+hash(e.id))%1;c.fillStyle='#fff1d7';c.globalAlpha=.9;let x=mix(A.x,B.x,u),y=mix(A.y,B.y,u);if(next==='flow'){const m=(A.x+B.x)/2,q=1-u;x=q*q*q*A.x+3*q*q*u*m+3*q*u*u*m+u*u*u*B.x;y=q*q*q*A.y+3*q*q*u*A.y+3*q*u*u*B.y+u*u*u*B.y}c.fillRect(x-1,y-1,2,2)}}}
 // These samples follow their parent record during layout morphs.
 const step=next==='anatomy'?5:prefs.density==='full'?1:4;for(let j=0;j<samples.length;j+=step){const a=samples[j],i=a.i;if(!visible[i])continue;const P=world[i],gain=next==='flow'?.23:1,p=proj([P[0]+a.off[0]*gain,P[1]+a.off[1]*gain,P[2]+a.off[2]*gain]);if(p.x<0||p.x>w||p.y<0||p.y>h)continue;c.fillStyle=cols[i];c.globalAlpha=a.a*(next==='anatomy'?.48:1)*(sel===undefined?1:i===sel||near.has(i)?1.4:.28);const size=a.s*clamp(s.zoom,.8,1.8)*p.depth;c.fillRect(p.x,p.y,size,size)}
 const projected=[];for(let i=0;i<N;i++){if(!visible[i])continue;const p=pp[i],n=nodes[i];if(p.x<-10||p.x>w+10||p.y<-10||p.y>h+10)continue;const hot=i===sel||s.hover===n.id,related=near.has(i),rad=(n.type==='Sector'?1.65:n.type==='Employer'?.87:1.0)*clamp(s.zoom,.8,1.8)*p.depth;c.globalAlpha=hot?1:sel!==undefined&&!related?.26:next==='anatomy'?.52:.80;c.fillStyle=cols[i];c.beginPath();c.arc(p.x,p.y,hot?3.5:rad,0,tau);c.fill();if(hot){c.strokeStyle='#f0f1e6';c.lineWidth=.7;c.beginPath();c.arc(p.x,p.y,8,0,tau);c.stroke()}projected.push({...p,node:n})}
 c.globalAlpha=1;if(!exporting){s.projections=projected;s.agentProjections=[];}
 // Clear, tiny labels are drawn only when requested or focused.
 c.font='10px Consolas, monospace';c.textBaseline='middle';c.textAlign='left';let labels=projected.filter(p=>p.node.id===s.selected||p.node.id===s.hover||(prefs.labels==='sectors'&&p.node.type==='Sector'));labels.sort((a,b)=>Number(b.node.id===s.selected)-Number(a.node.id===s.selected));let rect=[];for(const p of labels){let text=p.node.label.length>32?p.node.label.slice(0,30)+'…':p.node.label;let x=clamp(p.x+12,3,w-c.measureText(text).width-18),y=clamp(p.y-12,12,h-12),width=c.measureText(text).width+12;if(rect.some(q=>Math.abs(q.y-y)<14&&x<q.x+q.w&&x+width>q.x))continue;rect.push({x,y,w:width});c.fillStyle='#050708e8';c.fillRect(x-4,y-9,width,18);c.strokeStyle='#6b77864f';c.strokeRect(x-4,y-9,width,18);c.fillStyle='#e0e7e9';c.fillText(text,x+1,y)}
 if(next==='flow'){c.textAlign='center';c.font='10px Consolas, monospace';c.fillStyle='#9da7ae';for(const g of layoutGroups){const p=proj([g.x,-2.42,0]);c.fillText(g.k.toUpperCase(),p.x,p.y)}c.textAlign='left'}
 if(exporting)return;lastScene={...s};const rd=get('cortex-renderer');if(rd)rd.textContent=rendererName.toUpperCase()+' / '+Math.round(performance.now()-started)+' MS FRAME';get('cam-readout').textContent=s.zoom.toFixed(2)+'×';const metric=get('cortex-metrics');if(metric)metric.textContent=shown.toLocaleString()+' records / '+actual.toLocaleString()+' enabled links';lastStats={form:next,objects:shown,edges:actual,samples:samples.length,shell:shell.length,triangles:sculptureMeshes.reduce((a,m)=>a+m.tri.length/3,0),material:prefs.material,renderer:rendererName,frameMs:performance.now()-started,clock:frameClock,transition,projections:projected.length};
}
let lastScene=null;
function capture(){if(!lastScene)return;const out=document.createElement('canvas');out.width=3840;out.height=2160;const c=out.getContext('2d');const scene={...lastScene,panX:0,panY:0};const priorDensity=prefs.density;try{prefs.density='full';draw(scene,c,3840,2160,last,'',true)}finally{prefs.density=priorDensity}c.fillStyle='#aab8bc';c.font='24px monospace';c.fillText('ATLAS / CORTEX  •  '+prefs.form.toUpperCase(),60,68);c.font='19px monospace';c.fillStyle='#85939c';c.fillText((lastStats?.objects??N).toLocaleString()+' OBJECTS / '+(lastStats?.edges??edges.length).toLocaleString()+' LINKS  •  PROCEDURAL SCAFFOLD',60,108);out.toBlob(blob=>{if(!blob)return;const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='ATLAS_Cortex_4K.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)},'image/png')}
window.ATLAS_CORTEX={draw,preferences:prefs,stats:()=>lastStats,form:changeForm,capture};
})();
