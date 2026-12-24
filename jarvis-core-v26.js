// Original real-time JARVIS visualization. Perspective-projected particle flow,
// layered orbital rings and real response/microphone level. No film assets.
export function mountAvatar(host,readState){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{alpha:true});
 if(!c)throw Error('Canvas unavailable');
 canvas.id='jarvis-core-canvas';canvas.setAttribute('aria-label','Interactive blue JARVIS neural core');canvas.setAttribute('role','img');host.append(canvas);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let w=0,h=0,dpr=1,rotation=0,tilt=.17,targetX=0,targetY=0,drag=false,px=0,py=0,zoom=1,level=0,frame=0,last=0;
 const resize=()=>{w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;dpr=Math.min(devicePixelRatio||1,1.8);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0)};
 new ResizeObserver(resize).observe(host);resize();
 let seed=12578;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const particles=Array.from({length:2600},()=>{let u=rand()*2-1,phi=rand()*Math.PI*2,s=Math.sqrt(1-u*u),r=.65+rand()*.34;return{x:r*s*Math.cos(phi),y:r*u,z:r*s*Math.sin(phi),phase:rand()*6.28,size:.4+rand()*.9,energy:rand()}});
 const stars=Array.from({length:260},()=>({x:rand(),y:rand(),r:.24+rand()*.87,opacity:.08+rand()*.38}));
 const filaments=Array.from({length:28},(_,i)=>({a:rand()*6.28,b:rand()*6.28,tilt:(rand()-.5)*3.1,phase:rand()*6.28,amp:.09+rand()*.09,color:i%3}));
 const TAU=2*Math.PI;
 const rgba=(r,g,b,a)=>'rgba('+r+','+g+','+b+','+Math.max(0,Math.min(1,a))+')';
 const text=(t,x,y,size=10,color='#7ca6c6',align='left')=>{c.font=size+'px "IBM Plex Mono",Consolas,monospace';c.textAlign=align;c.fillStyle=color;c.fillText(t,x,y);};
 function line(x,y,x2,y2,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function arc(cx,cy,r,a,b,col,width=1){c.beginPath();c.arc(cx,cy,r,a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
 function glow(cx,cy,r,stops){const g=c.createRadialGradient(cx,cy,0,cx,cy,r);for(const [p,col] of stops)g.addColorStop(p,col);c.fillStyle=g;c.fillRect(cx-r,cy-r,r*2,r*2)}
 host.style.touchAction='none';
 host.addEventListener('pointerdown',e=>{drag=true;px=e.clientX;py=e.clientY;host.setPointerCapture(e.pointerId);host.classList.add('dragging')});
 host.addEventListener('pointermove',e=>{if(drag){targetX+=(e.clientX-px)*.008;targetY=Math.max(-.85,Math.min(.85,targetY+(e.clientY-py)*.006));px=e.clientX;py=e.clientY}});
 const end=()=>{drag=false;host.classList.remove('dragging')};host.addEventListener('pointerup',end);host.addEventListener('pointercancel',end);
 host.addEventListener('dblclick',()=>{targetX=targetY=0;zoom=1});host.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.75,Math.min(1.25,zoom-e.deltaY*.00065))},{passive:false});
 function tick(ms){requestAnimationFrame(tick);if(!host.offsetWidth||document.hidden||ms-last<32)return;last=ms;
  const t=ms/1000,st=readState(),motion=reduced?0:1;
  const activity=st.state==='listening'?1:st.state==='thinking'||st.state==='transcribing'?.63:st.state==='speaking'?.5:0;
  level+=((st.level||0)-level)*.16;rotation+=(targetX-rotation)*.08;tilt+=(targetY-tilt)*.08;
  const cx=w*.5,cy=h*.49,R=Math.min(w*.30,h*.32)*zoom*(1+level*.07),rot=rotation+t*.12*motion,cs=Math.cos(rot),sn=Math.sin(rot),sx=Math.sin(tilt),cxr=Math.cos(tilt);
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.globalCompositeOperation='source-over';
  const project=(x,y,z)=>{const a=x*cs-z*sn,b=x*sn+z*cs,yy=y*cxr-b*sx,zz=y*sx+b*cxr,s=3.4/(3.4-zz);return [cx+a*R*s,cy+yy*R*s,zz,s]};
  // Background drafting grid and sparse star field
  c.lineWidth=.6;c.strokeStyle='rgba(66,128,174,.09)';
  for(let i=cx%41;i<w;i+=41){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}
  for(let i=cy%41;i<h;i+=41){c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke()}
  for(const p of stars){c.fillStyle=rgba(134,195,239,p.opacity);c.fillRect(p.x*w,p.y*h,p.r,p.r)}
  glow(cx,cy,R*1.62,[[0,'rgba(25,96,187,.18)'],[.44,'rgba(9,46,107,.16)'],[.78,'rgba(7,28,69,.07)'],[1,'rgba(0,0,0,0)']]);
  line(cx-R*1.62,cy,cx+R*1.62,cy,'rgba(83,163,221,.16)',.8);line(cx,cy-R*1.6,cx,cy+R*1.6,'rgba(83,163,221,.16)',.8);
  const rings=[1.10,1.20,1.36,1.49];for(let j=0;j<rings.length;j++)arc(cx,cy,R*rings[j],0,TAU,rgba(66,153,219,.13+j*.025),.7);
  for(let i=0;i<100;i++){const a=i*TAU/100,r1=R*(i%5===0?1.42:1.46),r2=R*1.49;line(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,cx+Math.cos(a)*r2,cy+Math.sin(a)*r2,rgba(113,207,255,i%5===0?.65:.22),i%5===0?1.2:.6)}
  for(let i=0;i<7;i++){let a=i*TAU/7+t*.105*motion;arc(cx,cy,R*1.33,a,a+.34,'rgba(103,202,255,.43)',2);arc(cx,cy,R*1.2,-a,-a+.07,'rgba(185,232,255,.88)',2.2)}
  for(let i=0;i<4;i++){let a=i*Math.PI/2-t*.10*motion;arc(cx,cy,R*1.13,a,a+.7,'rgba(43,146,232,.5)',1.2)}
  c.globalCompositeOperation='lighter';
  // Soft internal core and bright centre
  glow(cx,cy,R*1.03,[[0,rgba(109,199,255,.31+level*.23)],[.14,'rgba(41,143,243,.2)'],[.38,'rgba(16,97,213,.13)'],[.8,'rgba(0,52,141,.045)'],[1,'rgba(0,0,0,0)']]);
  // Structured wisps wrap the sphere, with depth and discontinuous luminous peaks.
  for(let j=0;j<filaments.length;j++){const f=filaments[j];c.beginPath();let first=true;
   for(let i=0;i<=84;i++){let a=i*TAU/84,theta=f.a+a*.65,phi=f.b+a,rr=.90+f.amp*Math.sin(a*3+f.phase+t*.55*motion);
    let x=rr*Math.cos(phi),y=rr*Math.sin(phi)*Math.cos(theta),z=rr*Math.sin(phi)*Math.sin(theta);
    const xx=x*Math.cos(f.tilt)-y*Math.sin(f.tilt),yy=x*Math.sin(f.tilt)+y*Math.cos(f.tilt);const p=project(xx,yy,z);if(first){c.moveTo(p[0],p[1]);first=false}else c.lineTo(p[0],p[1]);
   }
   c.strokeStyle=rgba(41+(j%3)*33,126+(j%4)*22,245,.10+level*.12+(j%4)*.02);c.lineWidth=j%5===0?1.5:.68;c.shadowColor='#39adff';c.shadowBlur=j%5===0?7:0;c.stroke();c.shadowBlur=0;
  }
  for(let j=0;j<particles.length;j++){
   const p=particles[j],flow=Math.sin(p.phase+t*(.63+activity)*motion),noise=.045*flow+.018*Math.sin(p.y*14+t*.8),r=1+noise+level*.12*Math.sin(p.phase+t*2),v=project(p.x*r,p.y*r,p.z*r);
   const depth=.38+.62*(v[2]+1)/2,opacity=depth*(.16+p.energy*.53)*(1+level*.24);
   c.fillStyle=rgba(63+p.energy*155,139+p.energy*100,255,opacity);const s=p.size*v[3]*(1+level*.2);
   c.fillRect(v[0]-s*.5,v[1]-s*.5,s,s);
  }
  for(let i=0;i<18;i++){let a=i*TAU/18+t*.09*motion;const x=cx+Math.cos(a)*R*1.03,y=cy+Math.sin(a)*R*1.03;glow(x,y,R*.035,[[0,'rgba(214,246,255,.9)'],[.27,'rgba(69,175,255,.5)'],[1,'rgba(0,0,0,0)']])}
  glow(cx,cy,R*.35,[[0,rgba(218,250,255,.8+level*.15)],[.055,'rgba(155,220,255,.55)'],[.18,'rgba(59,163,255,.28)'],[.42,'rgba(32,116,240,.16)'],[1,'rgba(0,0,0,0)']]);
  c.globalCompositeOperation='source-over';
  // Peripheral instrumentation uses actual state, never fabricated metrics.
  if(w>560){const L=Math.max(16,cx-R*1.67),right=Math.min(w-16,cx+R*1.67),aY=cy-R*1.15;
   text('NEURAL CORE',L,aY,10,'#a4ddff');text('LIVE MOTION / LOCAL',L,aY+17,9,'#658ba8');line(L,aY+28,L+52,aY+28,'rgba(89,179,237,.6)');
   text(st.state.toUpperCase(),right,aY,10,'#b0e9ff','right');text('SIGNAL '+Math.round(level*100).toString().padStart(2,'0')+'%',right,aY+17,9,'#658ba8','right');line(right-52,aY+28,right,aY+28,'rgba(89,179,237,.6)');
  }
  text('DRAG TO ORBIT   ·   SCROLL TO ZOOM   ·   DOUBLE-CLICK TO RESET',cx,Math.min(h-15,cy+R*1.62),9,'#7fa5bd','center');
 }
 requestAnimationFrame(tick);return true;
}
