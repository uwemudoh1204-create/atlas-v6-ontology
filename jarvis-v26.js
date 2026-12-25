const $=id=>document.getElementById(id),root=$('screen-avatar');
const state={state:'idle',level:0,tts:false,asr:false,enabled:false,epoch:0};
const api=()=>window.ATLAS_CONVERSATION;
const notice=t=>{$('av-notice').textContent=t};
function mode(name,label){state.state=name;root.dataset.state=name;$('av-state').textContent=label;$('av-send').disabled=name==='thinking'||name==='transcribing';}
let visibleSources=[],lastLog='',lastResearchId='',attachedResearchId='';
function updateAttach(){ $('av-attach-case').disabled=!lastResearchId||!window.ATLAS_COMMERCIAL?.activeCaseId()||lastResearchId===attachedResearchId;const capture=$('av-capture-signal');if(capture)capture.disabled=!lastResearchId||!window.ATLAS_SIGNALS?.available?.() }
window.addEventListener('atlas:case',updateAttach);
function memoryStatus(j){if(!j)return;$('av-memory-status').textContent='LOCAL MEMORY / '+j.turn_count+' completed turns'+(Number.isInteger(j.saved_facts)?' · '+j.saved_facts+' saved facts':'')}
window.addEventListener('atlas:memory-status',e=>memoryStatus(e.detail));memoryStatus(window.ATLAS_MEMORY_STATUS);
window.addEventListener('atlas:memory',e=>{$('av-memory-status').textContent='LOCAL MEMORY / Context selected for current question'});
$('av-open-case').onclick=()=>window.ATLAS_COMMERCIAL?.openOperations();
$('av-attach-case').onclick=async()=>{if(!lastResearchId)return;try{await window.ATLAS_COMMERCIAL.attach(lastResearchId);attachedResearchId=lastResearchId;updateAttach();notice('Source-bearing research attached to active case.')}catch(e){notice(e.message)}};updateAttach();
$('av-capture-signal').onclick=async()=>{if(!lastResearchId)return;try{await window.ATLAS_SIGNALS.capture(lastResearchId);notice('Captured signal.')}catch(e){notice(e.message)}};
function note(t){
 lastLog=t;const log=$('av-log');log.replaceChildren();
 const pieces=String(t).split(/(\[\d+\])/g);
 for(const part of pieces){const m=/^\[(\d+)\]$/.exec(part);const ref=m&&visibleSources[Number(m[1])-1];if(ref){const a=document.createElement('a');a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=part;a.title=ref.title;log.append(a)}else log.append(document.createTextNode(part))}
}
function renderLiveSources(){
 const box=$('av-sources');box.replaceChildren();const existing=visibleSources.filter(Boolean);box.hidden=!existing.length;
 for(const [i,ref] of visibleSources.entries()){if(!ref)continue;const a=document.createElement('a');a.textContent='['+(i+1)+'] '+ref.title+' ↗';a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';a.title=ref.provider||'Open original source';box.append(a)}
}
window.addEventListener('atlas:done',e=>{if(!root.classList.contains('active'))return;$('av-last-tool').textContent='Last tool: '+String(e.detail.model||'conversation');lastResearchId=e.detail.research_id||'';$('av-save-research').disabled=!lastResearchId;updateAttach();if(e.detail.memory_saved)$('av-memory-status').textContent='LOCAL MEMORY / Latest completed answer saved';else if(e.detail.memory_saved===false)$('av-memory-status').textContent='LOCAL MEMORY / Latest answer not saved'});
window.addEventListener('atlas:source',e=>{if(!root.classList.contains('active'))return;try{const u=new URL(e.detail.url);if(u.protocol!=='https:'||u.username||u.password)return;const index=Number.isInteger(e.detail.index)?e.detail.index-1:visibleSources.findIndex(x=>x?.url===u.href);const i=index>=0?index:visibleSources.length;if(i>40)return;visibleSources[i]={title:String(e.detail.title||u.hostname).slice(0,160),url:u.href,provider:e.detail.provider};renderLiveSources();note(lastLog)}catch{}});
const url=path=>(api()?.connection().api||location.origin).replace(/\/$/,'')+path;
async function request(path,options={}){
 const r=await fetch(url(path),{...options,headers:{...api()?.headers(),...options.headers}});
 if(!r.ok){const e=await r.json().catch(()=>({}));throw Error(e.error||'Speech service unavailable.')}return r;
}
async function refresh(){
 const previous=state.jarvis+'|'+state.tts+'|'+state.asr;const c=api()?.connection();$('av-provider').textContent=c?.connected?(c.provider==='openai'?'ONLINE MODEL · ':'LOCAL MODEL · ')+c.model:'LOCAL EVIDENCE / MODEL NOT CONNECTED';$('av-web-scope').textContent=c?.webScope?'Search scope: '+c.webScope:'Live public search requires the local V30 backend.';
 try{if(!c?.api)throw Error('No local API');const health=await(await request('/api/health')).json();if(health.web_scope)$('av-web-scope').textContent='Search scope: '+health.web_scope;const s=await (await request('/api/voice/status')).json();Object.assign(state,{tts:!!s.tts,asr:!!s.asr,jarvis:!!s.jarvis});}catch{state.tts=state.asr=state.jarvis=false}
 $('av-mic').disabled=!state.asr&&!('SpeechRecognition'in window||'webkitSpeechRecognition'in window);
 if(!state.asr&&!state.tts)notice('JARVIS pack not detected. Install it or explicitly choose Instant installed Windows voice.');
 else notice('JARVIS LVM: '+(state.jarvis?'Prime/Classic/Deep ready':state.tts?'fallback only':'not installed')+' · Offline microphone: '+(state.asr?'ready':'not installed')+'. Original synthetic voice; not an actor clone.');
}
let mounted=false;
function updateView(){if(root.classList.contains('active')){refresh();if(!mounted){mounted=true;import('./jarvis-core-v26.js').then(mod=>{mod.mountAvatar($('av-visual'),()=>state);$('av-fallback').setAttribute('hidden','');$('av-fallback').style.display='none';$('av-render-status').textContent='REAL-TIME PARTICLE CORE / LOCAL'}).catch(()=>{$('av-render-status').textContent='STATIC FALLBACK / CANVAS UNAVAILABLE'})}}else {sessionOpen=false;speechQueue=[];stopMic();stopCamera();stopVoice(false);mode('idle','STANDBY')}}
const observer=new MutationObserver(updateView);
observer.observe(root,{attributes:true,attributeFilter:['class']});
if(root.classList.contains('active'))updateView();
window.addEventListener('atlas:connection',()=>{if(root.classList.contains('active'))refresh()});
for(let i=0;i<29;i++)$('av-wave').appendChild(document.createElement('b'));
let audioCtx,source,analyser,speechAbort,recognition,recording,timer,lastBoundary=0,micPending=false,warmPromise=null;
function context(){if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();return audioCtx}
function stopVoice(reset=true){state.epoch++;speechAbort?.abort();speechAbort=null;try{source?.stop()}catch{}source=null;analyser=null;window.speechSynthesis?.cancel();state.level=0;if(reset&&state.state==='speaking')mode('idle','STANDBY');}
function animate(){requestAnimationFrame(animate);if(!root.classList.contains('active'))return;
 let level=0;if(analyser){const wave=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(wave);level=Math.min(1,Math.sqrt(wave.reduce((s,v)=>s+v*v,0)/wave.length)*5)}
 else if(state.state==='listening'&&recording)level=state.level*.93;
 else if(state.state==='speaking'&&performance.now()-lastBoundary<550)level=.3+.34*Math.abs(Math.sin(performance.now()/75));
 state.level=state.level*.65+level*.35;[...$('av-wave').children].forEach((bar,i)=>bar.style.height=(4+state.level*(12+Math.sin(i*.9+performance.now()/95)*11))+'px');
}requestAnimationFrame(animate);
function cleanText(t){return t.replace(/\[\d+\]/g,'').replace(/https?:\/\/[^\s)]+/g,'').replace(/[*#_\x60]/g,'').replace(/\s+/g,' ').trim()}
function chunks(t){const words=cleanText(t).split(' '),out=[];let part='';for(const w of words){if(part.length+w.length>420){out.push(part.trim());part=''}part+=' '+w;}if(part.trim())out.push(part.trim());return out}
function browserSpeak(text,epoch){
 return new Promise((resolve,reject)=>{
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return reject(Error('Browser speech not supported.'));
  const voices=speechSynthesis.getVoices(),local=voices.filter(v=>v.localService&&v.lang.startsWith('en'));
  const voice=local.find(v=>/George|Ryan|Daniel|David|Mark|Guy|Male/i.test(v.name))||local.find(v=>v.lang==='en-GB')||local[0];
  if(!voice)return reject(Error('No local English browser voice. Install the optional offline voice pack.'));
  const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.rate=Number($('av-pace').value)*.95;u.pitch=.90;u.lang=voice.lang;$('av-actual-voice').textContent='Actual playback: '+voice.name+' (installed Windows voice)';
  u.onboundary=()=>{if(epoch===state.epoch)lastBoundary=performance.now()};u.onstart=()=>{lastBoundary=performance.now()};
  u.onend=resolve;u.onerror=e=>reject(Error(e.error||'Voice unavailable'));speechSynthesis.speak(u);
 })
}
async function nativeSpeak(text,epoch){
 if(warmPromise)await warmPromise;if(epoch!==state.epoch)return;if(!state.jarvis)throw Error('JARVIS LVM is not installed. Choose Instant Windows voice or install the pack.');$('av-actual-voice').textContent='Actual playback: '+$('av-voice-style').selectedOptions[0].textContent+' / JARVIS LVM';
 const r=await request('/api/voice/speak',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,voice:$('av-voice-style').value}),signal:speechAbort.signal});
 const ctx=context(),buffer=await ctx.decodeAudioData(await r.arrayBuffer());if(epoch!==state.epoch)return;
 await ctx.resume();await new Promise(resolve=>{
  const node=ctx.createBufferSource();source=node;node.buffer=buffer;node.playbackRate.value=Number($('av-pace').value)||1;
  // A subtle original resonance; no film recording or cloned voice is used.
  const filter=ctx.createBiquadFilter();filter.type='lowshelf';filter.frequency.value=190;filter.gain.value=0.6;
  analyser=ctx.createAnalyser();analyser.fftSize=512;node.connect(filter).connect(analyser).connect(ctx.destination);
  node.onended=()=>{if(source===node){source=null;analyser=null}resolve()};node.start();
 })
}
// Speech follows validated streamed sentences. Final event flushes only the
// unsaid tail, so a long answer can begin speaking before generation ends.
let speechQueue=[],spokenCursor=0,lastStream='',pumping=false,chatFinished=true,sessionOpen=false;
function resetSpeech(){stopVoice();speechQueue=[];spokenCursor=0;lastStream='';pumping=false;chatFinished=false;sessionOpen=true;speechAbort=new AbortController();}
function feedSpeech(text,final=false){
 if(!sessionOpen||!state.enabled||!root.classList.contains('active'))return;
 if(!text.startsWith(lastStream)){if(!final)return;spokenCursor=0}
 lastStream=text;
 let tail=text.slice(spokenCursor),cut=0;
 if(final)cut=tail.length;
 else {const matches=[...tail.matchAll(/[.!?](?=\s|$)|\n\n/g)];if(matches.length){const m=matches[matches.length-1];cut=m.index+m[0].length}}
 if(cut){for(const part of chunks(tail.slice(0,cut)))if(part.trim())speechQueue.push(part);spokenCursor+=cut;}
 if(final)chatFinished=true;
 if(speechQueue.length&&!pumping)pumpSpeech(state.epoch);
 else if(final&&!pumping)mode('idle','ANSWER READY');
}
async function pumpSpeech(epoch){
 if(pumping||epoch!==state.epoch)return;pumping=true;mode('speaking','SPEAKING');
 try{while(epoch===state.epoch&&speechQueue.length){
   const part=speechQueue.shift();
   if($('av-voice-style').value==='browser')await browserSpeak(part,epoch);else await nativeSpeak(part,epoch);

 }}
 catch(e){if(epoch===state.epoch){speechQueue=[];notice('Voice unavailable: '+e.message)}}
 finally{if(epoch===state.epoch){pumping=false;analyser=null;state.level=0;mode(chatFinished?'idle':'thinking',chatFinished?'ANSWER READY':'PROCESSING');if(speechQueue.length)pumpSpeech(epoch)}}
}
function warmVoice(){
 if(state.jarvis&&$('av-voice-style').value!=='browser'&&!warmPromise){warmPromise=request('/api/voice/warm',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).catch(()=>null).finally(()=>{warmPromise=null})}
}
$('av-voice').onclick=async()=>{state.enabled=!state.enabled;$('av-voice').textContent='VOICE / '+(state.enabled?'ON':'OFF');$('av-voice').setAttribute('aria-pressed',String(state.enabled));if(state.enabled){try{await context().resume()}catch{}await refresh();warmVoice();notice('Voice enabled. Audition the selected profile or ask a question.')}else {sessionOpen=false;speechQueue=[];stopVoice()}};
$('av-voice-style').onchange=()=>{if(state.enabled)warmVoice()};
$('av-preview-voice').onclick=async()=>{if(api()?.busy())return;state.enabled=true;$('av-voice').textContent='VOICE / ON';$('av-voice').setAttribute('aria-pressed','true');try{await context().resume()}catch{}await refresh();warmVoice();resetSpeech();feedSpeech('Good day, Uwem. How may I assist?',true)};
function submit(){let text=$('av-input').value.trim();if(!text||api()?.busy())return;$('av-input').value='';if($('answer-depth'))$('answer-depth').value=$('av-depth').value;api()?.send(text)}
$('av-form').addEventListener('submit',e=>{e.preventDefault();submit()});
$('av-search').onclick=()=>{if(api()?.busy())return;$('av-research-mode').value='web';if($('av-input').value.trim())submit();else{$('av-input').focus();notice('Type a public question. The next message will perform a live web search.')}};
$('av-new').onclick=()=>{if(api()?.busy()){notice('Stop the current response before starting a new chat.');return}api()?.newChat();stopMic();stopVoice();visibleSources=[];renderLiveSources();lastResearchId='';attachedResearchId='';updateAttach();$('av-save-research').disabled=true;$('av-last-tool').textContent='Last tool: none';$('av-research-mode').value='auto';$('av-case-link').checked=false;note('New conversation. How may I assist?');mode('idle','STANDBY')};
async function refreshVault(){try{const data=await(await request('/api/knowledge/status')).json();$('av-knowledge-count').textContent=String(data.entries)+' saved'}catch{}}
$('av-save-research').onclick=async()=>{if(!lastResearchId)return;try{await request('/api/knowledge/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({research_id:lastResearchId})});notice('Research saved locally.');$('av-save-research').disabled=true;refreshVault()}catch(e){notice(e.message)}};
$('av-import-note').onclick=()=>$('av-note-file').click();
$('av-note-file').onchange=async()=>{const f=$('av-note-file').files[0];if(!f)return;if(f.size>45000){notice('Choose a text file smaller than 45 KB.');$('av-note-file').value='';return}
 try{const text=await f.text();await request('/api/knowledge/import',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:f.name,text})});notice('Imported into private local knowledge vault.');refreshVault()}catch(e){notice(e.message)}finally{$('av-note-file').value=''}};
$('av-recall').onclick=()=>{if(api()?.busy())return;const q=$('av-input').value.trim();$('av-input').value='Search saved research '+q; if(q)submit();else $('av-input').focus()};
window.addEventListener('atlas:connection',refreshVault);setTimeout(refreshVault,1500);
$('av-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submit()}});
window.addEventListener('atlas:query',e=>{if(!root.classList.contains('active'))return;visibleSources=[];renderLiveSources();lastResearchId='';attachedResearchId='';updateAttach();$('av-save-research').disabled=true;$('av-last-tool').textContent='Last tool: working';resetSpeech();note('YOU\n'+e.detail.text+'\n\nJARVIS\nAwaiting response…');mode('thinking','PROCESSING')});
window.addEventListener('atlas:delta',e=>{if(root.classList.contains('active')){note(e.detail.text);feedSpeech(e.detail.text)}});
window.addEventListener('atlas:answer',e=>{if(!root.classList.contains('active'))return;note(e.detail.text);if(state.enabled){feedSpeech(e.detail.text,true)}else mode('idle','ANSWER READY')});
window.addEventListener('atlas:chat-error',e=>{if(!root.classList.contains('active'))return;sessionOpen=false;speechQueue=[];stopVoice();note(e.detail.text);mode('idle','STANDBY')});
function stopMic(){if(recognition){try{recognition.abort()}catch{}recognition=null}if(recording){recording.stream.getTracks().forEach(t=>t.stop());recording.proc.disconnect();recording.input.disconnect();recording=null}clearTimeout(timer);$('av-mic').textContent='MIC / START';if(state.state==='listening'||state.state==='transcribing')mode('idle','STANDBY')}
$('av-stop').onclick=()=>{stopMic();api()?.stop();stopVoice();mode('idle','STANDBY')};
window.addEventListener('atlas:stop',()=>{sessionOpen=false;speechQueue=[];stopMic();stopVoice()});
function makeWav(samples,rate){
 const count=Math.min(480000,Math.floor(samples.length*16000/rate)),b=new ArrayBuffer(44+count*2),v=new DataView(b),str=(i,s)=>{for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j))};
 str(0,'RIFF');v.setUint32(4,36+count*2,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,count*2,true);
 for(let i=0;i<count;i++){const a=Math.floor(i*rate/16000),z=Math.max(a+1,Math.floor((i+1)*rate/16000));let sum=0;for(let j=a;j<z&&j<samples.length;j++)sum+=samples[j];v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,sum/(z-a)))*32767),true)}return b
}
async function finishRecording(){
 const captured=recording;if(!captured)return;stopMic();mode('transcribing','TRANSCRIBING');const epoch=state.epoch;
 try{const n=captured.chunks.reduce((a,b)=>a+b.length,0),s=new Float32Array(n);let pos=0;for(const c of captured.chunks){s.set(c,pos);pos+=c.length}
 const payload=makeWav(s,captured.rate);const data=await(await request('/api/voice/transcribe',{method:'POST',headers:{'Content-Type':'audio/wav'},body:payload})).json();if(epoch!==state.epoch)return;
 $('av-input').value=data.text||'';mode('idle','REVIEW TRANSCRIPT');notice('Review the transcription, then press Send.');$('av-input').focus();
 }catch(e){if(epoch===state.epoch){mode('idle','STANDBY');notice('Microphone error: '+e.message)}}
}
$('av-mic').onclick=async()=>{
 if(micPending)return;if(recording){finishRecording();return}if(recognition){recognition.stop();return}if(api()?.busy())return;stopVoice();micPending=true;
 try{
  if(state.asr){
   const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
   if(!root.classList.contains('active')){stream.getTracks().forEach(t=>t.stop());return}
   const ctx=context();await ctx.resume();const input=ctx.createMediaStreamSource(stream),proc=ctx.createScriptProcessor(4096,1,1),mute=ctx.createGain();mute.gain.value=0;
   recording={stream,input,proc,chunks:[],rate:ctx.sampleRate};proc.onaudioprocess=e=>{if(recording){const wave=new Float32Array(e.inputBuffer.getChannelData(0));recording.chunks.push(wave);state.level=Math.min(1,Math.sqrt(wave.reduce((sum,v)=>sum+v*v,0)/wave.length)*7)}};
   input.connect(proc);proc.connect(mute);mute.connect(ctx.destination);timer=setTimeout(finishRecording,28000);
  }else{
   const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)throw Error('Install the offline voice pack or type your question.');
   if(!confirm('The browser speech-recognition service may send audio online. Continue once?'))return;
   recognition=new R();recognition.lang='en-GB';recognition.interimResults=false;recognition.continuous=false;
   recognition.onresult=e=>{$('av-input').value=e.results[0][0].transcript;notice('Review transcript, then press Send.')};
   recognition.onerror=e=>notice('Recognition: '+e.error);recognition.onend=()=>{recognition=null;clearTimeout(timer);$('av-mic').textContent='MIC / START';mode('idle','REVIEW TRANSCRIPT')};recognition.start();timer=setTimeout(()=>recognition?.stop(),28000);
  }
  mode('listening','LISTENING');$('av-mic').textContent='MIC / FINISH';notice('Recording only while the microphone is active. Click Finish when ready.');
 }catch(e){stopMic();notice('Microphone unavailable: '+e.message)}finally{micPending=false}
};
window.addEventListener('pagehide',()=>{stopMic();stopCamera();stopVoice()});

let cameraStream=null,cameraPending=false;
function stopCamera(){cameraStream?.getTracks().forEach(t=>t.stop());cameraStream=null;$('av-camera-video').srcObject=null;$('av-camera-panel').hidden=true;$('av-camera').textContent='CAMERA PREVIEW';}
$('av-camera').onclick=async()=>{if(cameraStream){stopCamera();return}if(cameraPending)return;cameraPending=true;
 try{const stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480}},audio:false});if(!root.classList.contains('active')){stream.getTracks().forEach(t=>t.stop());return}
 cameraStream=stream;$('av-camera-video').srcObject=stream;$('av-camera-panel').hidden=false;$('av-camera').textContent='CAMERA / OFF';notice('Camera preview is local only. No frames are sent or analyzed.');
 }catch(e){notice('Camera unavailable: '+e.message)}finally{cameraPending=false}
};
$('av-camera-close').onclick=stopCamera;
$('av-fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{notice('Full-screen mode is unavailable in this browser.')}};
document.addEventListener('fullscreenchange',()=>{$('av-fullscreen').textContent=document.fullscreenElement?'EXIT IMMERSIVE':'IMMERSIVE VIEW'});
setInterval(()=>{if(root.classList.contains('active')&&state.state==='idle')refresh()},15000);

$('av-connect-web').onclick=()=>{$('av-web-key').value='';$('av-web-key-state').textContent='';$('av-web-key-dialog').showModal()};
$('av-web-key-cancel').onclick=()=>{$('av-web-key').value='';$('av-web-key-dialog').close()};
$('av-web-key-save').onclick=async()=>{const key=$('av-web-key').value.trim();if(!key){$('av-web-key-state').textContent='Enter your free key, or cancel to continue keyless.';return}
 try{const data=await(await request('/api/research/key',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key})})).json();$('av-web-key').value='';$('av-web-key-dialog').close();$('av-web-scope').textContent='Search scope: Tavily / API key configured';notice(data.message)}catch(e){$('av-web-key-state').textContent=e.message}};
