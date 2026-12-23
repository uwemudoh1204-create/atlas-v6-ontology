/* ATLAS V18 — shared camera primitives. No dependencies or network access. */
(function(root){'use strict';
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
 const damping=(dt,tau=145)=>1-Math.exp(-clamp(dt,0,100)/tau);
 const anchor=(pan,origin,pointer,ratio)=>(pan+origin-pointer)*ratio-origin+pointer;
 const keys=['yaw','pitch','zoom','panX','panY'];
 function snapshot(s){return Object.fromEntries(keys.map(k=>[k,s[k]]))}
 function create(s){return {target:snapshot(s),flight:null,pending:null,focus:null,cruise:true,clock:0,lastInput:0,phase:0,stack:[]}}
 function fly(s,target,time,duration=680){const c=s.camera;c.flight={from:snapshot(s),to:{...snapshot(s),...target},time,duration};c.target={...c.flight.to};}
 function step(s,now,dt,reduced=false,speed=1){const c=s.camera;
  if(s.rotate&&!reduced)c.clock+=dt*speed;
  if(c.flight){c.orbiting=false;const f=c.flight,u=reduced||!s.rotate?1:clamp((now-f.time)/f.duration,0,1),a=ease(u);for(const k of keys)s[k]=mix(f.from[k],f.to[k],a);if(u===1)c.flight=null;return;}
  const a=reduced||!s.rotate?1:damping(dt,115);
  // The field travels continuously around its own centre, as in Universe.
  // Hover and wheel input do not stop orbit; a selected investigation or drag holds it.
  const orbit=s.rotate&&!reduced&&c.cruise&&!s.drag&&!c.focus&&!c.pending;
  if(orbit){c.target.yaw+=dt*.000068*speed;c.phase+=dt*.00035*speed;}
  const zoom=c.target.zoom;
  c.orbiting=orbit;
  for(const k of keys)s[k]=mix(s[k],k==='zoom'?zoom:c.target[k],a);
 }
 root.ATLAS_MOTION={clamp,mix,ease,damping,anchor,snapshot,create,fly,step};
})(typeof window==='undefined'?globalThis:window);
