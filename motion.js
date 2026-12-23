/* ATLAS V19 — time-based camera. The Universe uses the same easing and anchor helpers. */
(function(root){'use strict';
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
 // Preserve the original Universe helper; use real elapsed time for the neural camera.
 const damping=(dt,tau=145)=>1-Math.exp(-clamp(dt,0,100)/tau);
 const anchor=(pan,origin,pointer,ratio)=>(pan+origin-pointer)*ratio-origin+pointer;
 const keys=['yaw','pitch','zoom','panX','panY'];
 const TAU=Math.PI*2;
 function snapshot(s){return Object.fromEntries(keys.map(k=>[k,s[k]]))}
 function create(s){return {target:snapshot(s),flight:null,pending:null,focus:null,cruise:true,clock:0,lastInput:0,phase:0,stack:[],orbiting:false,userMotion:false,frames:0}}
 function fly(s,target,time,duration=720){const c=s.camera;c.flight={from:snapshot(s),to:{...snapshot(s),...target},time,duration};c.target={...c.flight.to};}
 function step(s,now,dt,reduced=false,speed=1){const c=s.camera;
  dt=clamp(Number.isFinite(dt)?dt:16,0,250);speed=clamp(Number.isFinite(speed)?speed:1,.2,3);
  // OS preference sets the initial default. An explicit Motion ON is a real opt-in.
  const animate=s.rotate,instant=reduced&&!animate&&!c.userMotion;
  if(animate)c.clock+=dt*speed;
  c.frames++;
  if(c.flight){c.orbiting=false;const f=c.flight,u=instant?1:clamp((now-f.time)/f.duration,0,1),a=ease(u);for(const k of keys)s[k]=mix(f.from[k],f.to[k],a);if(u>=1)c.flight=null;return;}
  // Focus selection is a pivot, not a permanent orbit lock. Rotation and wheel zoom coexist.
  const orbit=animate&&c.cruise&&!s.drag&&!c.pending;
  if(orbit){const advance=dt*(s.mode==='field'?.00020:.00019)*speed;c.target.yaw+=advance;c.phase+=advance;}
  c.orbiting=orbit;
  const a=instant?1:1-Math.exp(-dt/120);
  for(const k of keys){const target=c.target[k];s[k]=Math.abs(s[k]-target)<1e-7?target:mix(s[k],target,a);}
  // Prevent very long sessions losing angular precision without changing the projected image.
  if(Math.abs(s.yaw)>TAU*100){const offset=Math.trunc(s.yaw/TAU)*TAU;s.yaw-=offset;c.target.yaw-=offset;}
 }
 root.ATLAS_MOTION={clamp,mix,ease,damping,anchor,snapshot,create,fly,step,version:'19.0.1'};
})(typeof window==='undefined'?globalThis:window);
