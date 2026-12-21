/* Companion controller: keeps the real textarea visible across views and makes model work explicit. */
(()=>{'use strict';
 const $=id=>document.getElementById(id);const side=$('right-panel');const host=$('ultron-prompt-host');const composer=$('composer-area');
 if(!side||!host||!composer)return;
 host.appendChild(composer);composer.style.display='';
 function showChat(expand){side.classList.remove('collapsed');const button=document.querySelector('.panel-tab[data-panel="chat"]');button?.click();if(expand)document.body.classList.add('dialogue-expanded');$('prompt')?.focus();}
 $('chat-head-launch')?.addEventListener('click',()=>showChat(true));
 $('chat-expand')?.addEventListener('click',()=>{const expanded=document.body.classList.toggle('dialogue-expanded');$('chat-expand').textContent=expanded?'⤡ COMPACT':'⤢ EXPAND';showChat(false)});
 // Mobile opens straight into a working chat input. Users can collapse with the existing panel button.
 if(innerWidth<=800){setTimeout(()=>{side.classList.remove('collapsed');$('prompt')?.focus()},80)}
 const status=$('chat-activity'),elapsed=$('chat-elapsed'),send=$('send-prompt'),connection=$('dialogue-connection'),connDot=$('dialogue-status-dot'),connState=$('connection-state'),mode=$('prompt-mode');
 const composerContext=$('prompt-context');let started=0,wasWorking=false;
 function updateStatus(){const working=!!send?.disabled;if(working&&!wasWorking){started=Date.now();status.textContent='◌ RESEARCH / GENERATING';status.classList.add('working')}if(!working&&wasWorking){status.classList.remove('working');status.textContent='● READY';elapsed.textContent=''}wasWorking=working;if(working)elapsed.textContent=((Date.now()-started)/1000).toFixed(1)+'s';const connected=/MODEL READY|MODEL CONNECTED|PRIVATE AI/i.test((connState?.textContent||'')+' '+(mode?.textContent||''));connection.textContent=connected?'PRIVATE MODEL CONNECTED':'LOCAL GRAPH / AI NOT CONNECTED';connDot.classList.toggle('connected',connected);const d=$('dialogue-state');if(d)d.textContent=connected?'Real streamed AI answers available · source tools depend on backend configuration':'Text input works now · connect the private model server for general AI conversation';}
 updateStatus();setInterval(updateStatus,200);
 const chips=document.createElement('div');chips.className='ultron-chat-prompt-chips';
 const prompts=[['INVESTIGATE A COMPANY','Investigate Quantexa. Explain what it does, its UK office presence, and what information still needs verification.'],['UNDERSTAND A TOPIC','Explain quantum computing to someone learning the basics.'],['COMPARE EMPLOYERS','Compare Gleeds and Core Five for a quantity surveying apprenticeship, identifying source gaps.']];
 for(const [label,prompt] of prompts){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{showChat(false);$('prompt').value=prompt;$('prompt').focus()};chips.appendChild(b)}
 const sys=$('chat-stream')?.querySelector('.system-message');sys?.insertAdjacentElement('afterend',chips);
 $('chat-export')?.addEventListener('click',()=>{const lines=[...$('chat-stream').querySelectorAll('.chat-message')].map(x=>{const role=x.querySelector('.speaker span')?.textContent||'';const body=x.querySelector('.body')?.textContent||'';return role+'\n'+body}).filter(Boolean);if(!lines.length){alert('No conversation to export yet.');return}const blob=new Blob(['ATLAS / ULTRON CONVERSATION\nExported '+new Date().toISOString()+'\n\n'+lines.join('\n\n---\n\n')],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ATLAS_ULTRON_Conversation.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='/'&&!e.shiftKey){e.preventDefault();showChat(true)}if(e.key==='Escape'&&document.body.classList.contains('dialogue-expanded')){document.body.classList.remove('dialogue-expanded');$('chat-expand').textContent='⤢ EXPAND'}});
 // If a main-view action opens the inspector, the persistent composer remains visible.
 new MutationObserver(()=>{if(host.contains(composer)&&composer.style.display==='none')composer.style.display=''}).observe(composer,{attributes:true,attributeFilter:['style']});
})()
