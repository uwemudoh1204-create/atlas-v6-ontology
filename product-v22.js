(()=>{'use strict';
const data=window.ATLAS_PRODUCT_SNAPSHOT;
if(!data)return;
const fmt=new Intl.NumberFormat('en-GB');
for(const el of document.querySelectorAll('[data-metric]')){
 const key=el.dataset.metric,value=data.types[key]??data[key];
 if(Number.isFinite(value))el.textContent=fmt.format(value);
}
function date(value){if(!value)return 'Not published';const d=new Date(value+'T00:00:00Z');return Number.isFinite(d.getTime())?d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Unknown';}
function safeURL(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return '';}}
const host=document.getElementById('featured-records');
const priority=r=>r.status==='closed'?3:r.verification==='form_visible'?0:r.verification==='advert_reviewed'?1:2;const rows=[...data.datedRecords].sort((a,b)=>(b.checked||'').localeCompare(a.checked||'')||priority(a)-priority(b)||(a.deadline||'9999').localeCompare(b.deadline||'9999')||a.employer.localeCompare(b.employer));
document.getElementById('register-count').textContent=fmt.format(rows.length)+' DATED RECORDS';
document.getElementById('snapshot-date').textContent='DATA SNAPSHOT / '+date(data.catalogueAsOf).toUpperCase();
if(rows.length){
 host.replaceChildren();
 for(const row of rows.slice(0,4)){
  const item=document.createElement('div');item.className='record';
  const detail=document.createElement('div'),title=document.createElement('a'),meta=document.createElement('small'),state=document.createElement('div');
  title.textContent=row.title;title.href=safeURL(row.url)||'workspace.html?view=opportunities';if(safeURL(row.url)){title.target='_blank';title.rel='noopener noreferrer';}
  meta.textContent=row.employer+' · '+row.location;
  state.className='record-state';
  const status=row.status==='closed'?'Closed when reviewed':row.verification==='form_visible'?'Form visible at review':row.verification==='listing_reviewed'?'Listing reviewed':'Advert reviewed';
  state.textContent=status+' · '+date(row.checked);
  detail.append(title,meta);item.append(detail,state);host.append(item);
 }
}
})();
