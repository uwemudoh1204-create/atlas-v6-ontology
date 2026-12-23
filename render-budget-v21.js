/* Deterministic density governor: adjust visual samples only; never remove graph objects/links. */
(function(global){'use strict';
 function create(){let stride=1,ema=0,slow=0,fast=0;return {sample(ms){if(!Number.isFinite(ms)||ms<=0||ms>2000)return stride;ema=ema?ema*.85+ms*.15:ms;if(ema>36){slow++;fast=0}else if(ema<19){fast++;slow=0}else{slow=fast=0}if(slow>=12&&stride<4){stride++;slow=fast=0;ema=0}else if(fast>=100&&stride>1){stride--;slow=fast=0;ema=0}return stride},get stride(){return stride},get mean(){return ema},reset(){stride=1;ema=slow=fast=0}};}
 function steps(mode,governor,exporting=false){if(exporting||mode==='full')return {scaffold:1,linked:1};if(mode==='low')return {scaffold:4,linked:3};if(mode==='adaptive')return {scaffold:governor.stride,linked:Math.min(3,governor.stride)};return {scaffold:1,linked:1};}
 const api={create,steps};if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.ATLAS_RENDER_BUDGET=api;
})(typeof window==='undefined'?globalThis:window);
