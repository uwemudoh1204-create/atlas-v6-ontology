/* ATLAS V20: shared high-resolution canvas policy. Camera coordinates remain CSS pixels. */
(()=>{'use strict';
const modes={performance:{floor:1,cap:1.25,budget:1900000},precision:{floor:1.75,cap:2.25,budget:4200000},ultra:{floor:2.5,cap:3,budget:7500000}};
let mode='precision';try{const stored=localStorage.getItem('atlas.clarity.v20');if(modes[stored])mode=stored}catch(_){}
function ratio(w,h){const m=modes[mode];return Math.max(.5,Math.min(Math.max(window.devicePixelRatio||1,m.floor),m.cap,Math.sqrt(m.budget/Math.max(1,w*h)),4096/Math.max(w,h,1)))}
function resize(canvas,w,h){const r=ratio(w,h),W=Math.max(1,Math.round(w*r)),H=Math.max(1,Math.round(h*r));if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}canvas.dataset.renderResolution=W+' × '+H;return {x:W/w,y:H/h,width:W,height:H}}
function set(value){if(!modes[value])return;mode=value;try{localStorage.setItem('atlas.clarity.v20',mode)}catch(_){}document.querySelectorAll('[data-atlas-quality]').forEach(el=>el.value=mode);document.dispatchEvent(new Event('atlas:qualitychange'))}
function init(){document.querySelectorAll('[data-atlas-quality]').forEach(el=>{el.value=mode;el.addEventListener('change',()=>set(el.value))})}
window.ATLAS_CLARITY={ratio,resize,set,get mode(){return mode}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
