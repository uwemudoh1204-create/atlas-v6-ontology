/* ATLAS V23: deterministic career research grounded in the public graph.
   A documented pathway is never upgraded to an advertised vacancy. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ATLAS_INTELLIGENCE=api;})(typeof window!=='undefined'?window:globalThis,function(){'use strict';
const norm=v=>String(v??'').normalize('NFKD').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
const contains=(q,n)=>Boolean(n)&&(' '+q+' ').includes(' '+n+' ');
const alias={
 'Gardiner & Theobald':['gardiner theobald','g and t','gt'],
 'Rider Levett Bucknall':['rlb','rider levett bucknall'],
 'Ridge and Partners':['ridge','ridge partners'],
 'Currie & Brown':['currie brown'],
 'Turner & Townsend':['turner townsend','t and t'],
 'Legal & General':['legal general','l and g'],
 'Palantir Technologies':['palantir'],
 'Baily Garner':['baily garner','bailey garner']
};
const topic=/\b(apprentice\w*|internship\w*|graduate\w*|vacanc\w*|opportunit\w*|deadline\w*|application\w*|recruit\w*|hiring|trainee\w*|school leaver\w*|career pathway\w*|early careers|work experience|placement\w*|open roles|entry requirements)\b/;
const availability=/\b(open|available|current|currently|accepting|live|apply|applying|deadline\w*|vacanc\w*|hiring)\b/;
const broad=/^(?:please )?(?:show|find|list|which|what|are there|give me|search|compare|any|who|tell me about|i (?:want|need|am looking for))\b/;
const statuses={advertised:'Employer advert seen on the recorded check date',form_visible:'Application form seen on the recorded check date',closed:'Closed at source',past:'Published deadline has passed',recheck:'Source needs rechecking',historical:'Documented pathway, not a verified current vacancy'};
function make(graph,register,core){
 const records=core.buildRecords(graph,register),employers=graph.nodes.filter(n=>n.type==='Employer'),nodes=new Map(graph.nodes.map(n=>[n.id,n]));
 const byEmployer=new Map();for(const r of records){if(!byEmployer.has(r.employerId))byEmployer.set(r.employerId,[]);byEmployer.get(r.employerId).push(r);}
 const nameIndex=employers.map(e=>({id:e.id,label:e.label,names:[norm(e.label),...(alias[e.label]||[]).map(norm)].filter(n=>n.length>=3||n==='gt')})).filter(x=>x.names.length).sort((a,b)=>b.names[0].length-a.names[0].length);
 const owners=new Map(graph.edges.filter(e=>e.type==='HAS_PATHWAY').map(e=>[e.to,e.from]));
 const evidenceOwners=new Map();for(const e of graph.edges){if(e.type==='SUPPORTED_BY'||e.type==='DOCUMENTED_BY'){const owner=owners.get(e.from)||e.from;if(nodes.get(owner)?.type==='Employer'){const arr=evidenceOwners.get(e.to)||[];arr.push(owner);evidenceOwners.set(e.to,arr);}}}
 function answer(question,selectedId=null,today=core.ukToday()){
  const q=norm(question);if(!topic.test(q))return null;
  if(/^(?:what (?:is|are)|define|explain) (?:an? |the )?(?:degree )?(?:apprenticeships?|internships?|graduate schemes?|work experience)(?: in general)?$/.test(q))return null;
  // Prefer full-name matches, but allow established explicit firm aliases. Suppress contained aliases.
  const found=[];for(const item of nameIndex){const hits=item.names.filter(n=>contains(q,n));if(hits.length){const longest=hits.sort((a,b)=>b.length-a.length)[0];if(!found.some(f=>f.term!==longest&&contains(f.term,longest)))found.push({...item,term:longest});}}
  const explicit=[...new Map(found.map(x=>[x.id,x])).values()];
  let selected=[];if(!explicit.length&&selectedId){let n=nodes.get(selectedId);if(n?.type==='Employer')selected=[n.id];else if(owners.has(selectedId))selected=[owners.get(selectedId)];else selected=evidenceOwners.get(selectedId)||[];}
  const ids=explicit.length?explicit.map(x=>x.id):selected;
  const wantsAvailability=availability.test(q);
  const isBroad=!ids.length&&broad.test(q);
  if(!ids.length&&!isBroad)return null;
  const asksDegree=/\b(degree apprenticeship\w*|level 6|l6)\b/.test(q),asksApprentice=/\b(apprentice\w*|school leaver\w*|trainee\w*)\b/.test(q),asksIntern=/\binternship\w*\b/.test(q),asksGrad=/\bgraduate\w*\b/.test(q),asksPlacement=/\b(placement\w*|work experience)\b/.test(q);
  const qs=/\b(quantity survey\w*|cost manage\w*|cost consult\w*|qs)\b/.test(q);
  const finance=/\b(finance|banking|investment banking|investment management|asset management)\b/.test(q);
  const cities=['london','birmingham','manchester','cambridge','croydon','bristol','leeds','liverpool','edinburgh','glasgow','cardiff','belfast','newcastle','oxford','nottingham','reading','southampton','sheffield','leicester','coventry'];const requestedCities=cities.filter(city=>contains(q,city));
  const degree=r=>/\b(level 6|l6|degree apprenticeship|bsc)\b/.test(norm([r.route,r.level,r.title].join(' ')));
  function routeMatches(r){const rt=norm([r.route,r.title,r.level].join(' '));if(asksDegree&&!degree(r))return false;if(!asksDegree&&asksApprentice&&!/apprentice|school leaver|trainee|degree pathway/.test(rt))return false;if(asksIntern&&!/internship/.test(rt))return false;if(asksGrad&&!/graduate/.test(rt))return false;if(asksPlacement&&!/placement|work experience/.test(rt))return false;return true;}
  function sectorMatches(r){const text=norm([r.discipline,r.sector,r.title].join(' '));if(qs&&!/quantity survey|cost manage|cost consult|commercial and cost/.test(text))return false;if(finance&&!/finance|bank|investment|asset manage|financial/.test(text))return false;return true;}
  const publishedLocation=r=>r.kind==='dated'&&requestedCities.some(city=>contains(norm(r.location),city))&&!/not confirmed|not verified|not established/i.test(r.location||'');
  const current=r=>r.kind==='dated'&&['form_visible','advertised'].includes(core.classify(r,today));
  if(!ids.length&&/\b(?:at|with) [a-z0-9]/.test(q)&&!(/\b(?:at|with) (?:companies|employers|firms|consultancies|a degree|a level|level|london|a company|a firm|a consultancy)\b/.test(q)))return 'JARVIS / LOCAL CAREER INTELLIGENCE\n\nNo named employer matched the public corpus. Use Find or the Companies workspace to identify the firm; I will not substitute another employer or invent its recruitment status.';
  let candidates=(ids.length?ids.flatMap(id=>byEmployer.get(id)||[]):records).filter(r=>routeMatches(r)&&sectorMatches(r));
  // Explicit firms keep pathway notes with location uncertainty; broad location queries only use documented dated locations.
  if(requestedCities.length&&!ids.length)candidates=candidates.filter(publishedLocation);
  if(wantsAvailability&&!ids.length)candidates=candidates.filter(current);
  // For broad exploratory requests, use source-backed rows only: never inflate the results with unsourced targets.
  if(!ids.length)candidates=candidates.filter(r=>core.safeURL(r.url));
  const rank=r=>r.kind==='dated'?({form_visible:0,advertised:1,recheck:2,closed:4,past:5}[core.classify(r,today)]??5):r.programmeId?.startsWith('programme:v22-')?3:6;
  candidates.sort((a,b)=>rank(a)-rank(b)||(a.deadline||'9999').localeCompare(b.deadline||'9999')||(b.checked||'').localeCompare(a.checked||'')||a.employer.localeCompare(b.employer)||a.title.localeCompare(b.title));
  const matched=candidates.length;
  // Reserve a result per explicitly named employer, preserving multi-firm comparison.
  const reserved=ids.map(id=>candidates.find(r=>r.employerId===id)).filter(Boolean);
  const results=[...new Set([...reserved,...candidates])].slice(0,ids.length?Math.max(8,Math.min(ids.length,12)):8);
  const title='JARVIS / LOCAL CAREER INTELLIGENCE';
  let lines=[title,'Corpus snapshot, not a live search. Statuses refer to recorded evidence, not a guarantee that applications remain open.'];
  if(ids.length)for(const id of ids){const e=nodes.get(id);if(!candidates.some(r=>r.employerId===id))lines.push((e?.label||id)+': No matching pathway or vacancy in the available evidence. This does not mean none exists.');}
  if(!results.length){lines.push('No matching '+(wantsAvailability?'recently evidenced vacancy':'source-linked pathway')+' in this snapshot. Check the official employer careers pages; broaden the search if appropriate.');return lines.join('\n\n');}
  if(wantsAvailability&&ids.length&&!results.some(r=>current(r)&&(!requestedCities.length||publishedLocation(r))))lines.push('No currently evidenced matching open vacancy established for the named employer(s). The records below are context, not confirmation of a live role.');
  for(const r of results){
   const isDated=r.kind==='dated',state=core.classify(r,today),source=core.safeURL(r.url);
   const heading=r.employer+' — '+(r.title.startsWith(r.employer+' — ')?r.title.slice(r.employer.length+3):r.title);
   const detail=[heading,'Evidence: '+statuses[state]+'. Checked: '+(r.checked||'Not established')+'.','Route: '+r.route+'; Level: '+r.level+'.','Location: '+(r.location||'Not established')+'.'+(requestedCities.length&&!publishedLocation(r)?' Requested placement location not established.':'')];
   if(isDated)detail.push('Published closing date: '+(r.deadline||'Not established')+(r.deadlineTime?' '+r.deadlineTime:'')+'. Pay: '+(r.salary||'Not verified')+'.');else detail.push('No current closing date, salary or intake verified for this pathway.');
   if(r.requirements)detail.push('Entry criteria: '+r.requirements);
   if(r.notes)detail.push('Source context: '+r.notes);
   detail.push(source?'Source: '+source:'Original source URL not recorded.');
   lines.push(detail.join('\n'));
  }
  lines.push('Showing '+results.length+' of '+matched+' matching corpus records. No application has been made. Recheck the official sources before acting; use Opportunities to save and inspect records.');
  return lines.join('\n\n');
 }
 return {answer,records};
}
return {make,norm};
});
