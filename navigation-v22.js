/* Validated deep links and back/forward history, preserving the existing view controller. */
(()=>{'use strict';
const tabs=[...document.querySelectorAll('.top-nav .nav-tab[data-view]')];
const valid=new Map(tabs.map(x=>[x.dataset.view,x]));
let restoring=false;
function read(){return new URL(location.href).searchParams.get('view')||'signals';}
function activate(name){const tab=valid.get(name)||valid.get('signals')||valid.get('operations')||valid.get('universe');if(!tab)return;restoring=true;try{if(!tab.classList.contains('active'))tab.click();tab.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});}finally{restoring=false;}}
for(const tab of tabs){tab.addEventListener('click',()=>{if(restoring)return;try{const u=new URL(location.href);u.searchParams.set('view',tab.dataset.view);if(u.href!==location.href)history.pushState({atlasView:tab.dataset.view},'',u);}catch{/* file URL history may be unavailable */}});}
addEventListener('popstate',()=>activate(read()));
activate(read());
})();
