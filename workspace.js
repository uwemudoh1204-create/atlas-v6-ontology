/* V13.2 navigation and layout coordination; no intelligence/data changes. */
(()=>{'use strict';
 const $=id=>document.getElementById(id), side=$('right-panel'), world=$('world'), frame=$('uni-frame'), dir=$('uni-directory-toggle'), guide=$('workspace-guide');
 let dirPreference=window.innerWidth>=760;
 function syncDirectory(){let visible=dirPreference&&!frame.classList.contains('uni-full');frame.classList.toggle('directory-hidden',!visible);dir.setAttribute('aria-expanded',String(visible));dir.textContent=visible?'Hide directory':'Show directory';dir.disabled=frame.classList.contains('uni-full');}
 dir.addEventListener('click',()=>{dirPreference=!dirPreference;syncDirectory()});
 function syncImmersive(){const on=world.classList.contains('immersive');const uni=$('screen-universe').classList.contains('active');frame.classList.toggle('uni-full',on&&uni);$('uni-expand').textContent=on&&uni?'Exit expanded':'Expand';$('uni-expand').setAttribute('aria-pressed',String(on&&uni));$('fs').setAttribute('aria-pressed',String(on));$('focus-mode').textContent=on?'⛶ EXIT IMMERSIVE':'⛶ IMMERSIVE';syncDirectory()}
 // Original handlers toggle immersive; coordinate all exits including navigation and Escape.
 new MutationObserver(syncImmersive).observe(world,{attributes:true,attributeFilter:['class']});
 $('uni-expand').onclick=()=>world.classList.toggle('immersive');
 function syncPanel(){const open=!side.classList.contains('collapsed');$('toggle-panel').setAttribute('aria-expanded',String(open));$('chat-head-launch').setAttribute('aria-expanded',String(open));if(!open){document.body.classList.remove('dialogue-expanded');$('chat-expand').textContent='⤢ EXPAND';}}
 new MutationObserver(syncPanel).observe(side,{attributes:true,attributeFilter:['class']});
 side.classList.add('collapsed'); // Larger first-open visual workspace; ULTRON stays available from header.
 const nav=[...document.querySelectorAll('.top-nav .nav-tab')];
 function syncNav(){for(let b of nav){if(b.classList.contains('active'))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}}
 for(const b of document.querySelectorAll('[data-view]'))b.addEventListener('click',()=>{world.classList.remove('immersive');syncImmersive();syncNav();if(innerWidth<1200)side.classList.add('collapsed');});
 // Opening chat always exits immersive mode so it cannot be obscured.
 $('chat-head-launch').addEventListener('click',()=>{world.classList.remove('immersive');syncImmersive()});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(e.key==='/'||e.key==='k')){world.classList.remove('immersive');if(e.key==='k'){$('chat-head-launch').click();$('prompt').focus()}}});
 $('workspace-help').onclick=()=>guide.showModal();$('guide-close').onclick=()=>guide.close();guide.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>{guide.close();nav.find(n=>n.dataset.view===b.dataset.guide)?.click()});
 const log=$('right-panel').querySelector('.panel-bottom');const logToggle=document.createElement('button');logToggle.id='toggle-log';logToggle.type='button';logToggle.textContent='EXPAND LOG';logToggle.setAttribute('aria-expanded','false');$('clear-trace').before(logToggle);logToggle.onclick=()=>{const on=log.classList.toggle('log-open');logToggle.textContent=on?'COLLAPSE LOG':'EXPAND LOG';logToggle.setAttribute('aria-expanded',String(on))};
 // Make the active path readable in a tooltip when the breadcrumb is too long.
 const path=$('uni-path');const syncPath=()=>path.title=path.textContent;new MutationObserver(syncPath).observe(path,{childList:true,characterData:true,subtree:true});syncPath();
 // The three motion/display controls are actual state toggles. Reflect their states accessibly.
 for(const id of ['uni-motion','uni-beams','uni-members']){const b=$(id);const update=()=>b.setAttribute('aria-pressed',String(/\bON\b/i.test(b.textContent)));new MutationObserver(update).observe(b,{childList:true,characterData:true,subtree:true});update();}
 syncDirectory();syncImmersive();syncPanel();syncNav();
})();
