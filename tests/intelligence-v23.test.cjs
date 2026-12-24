const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const graph=require('../data/ontology_public.json'),reg=require('../data/opportunity_register.json'),core=require('../opportunities-v21.js'),intel=require('../intelligence-v23.js').make(graph,reg,core),today='2026-12-23';
test('all seven reviewed employer pathways are retrieved with their own original source and no vacancy claim',()=>{
 for(const row of require('../data/pathway_evidence_v22.json')){
  const r=intel.answer('Does '+row.employer+' offer apprenticeships?',null,today);
  assert.ok(r,row.employer);assert.ok(r.includes(row.url),row.employer);assert.ok(r.includes('Documented pathway, not a verified current vacancy'),row.employer);assert.ok(r.includes('No current closing date, salary or intake verified'),row.employer);
 }
});
test('abbreviations and ampersands resolve exact employers and support comparison',()=>{
 let r=intel.answer('Does RLB offer degree apprenticeships?',null,today);assert.match(r,/Rider Levett Bucknall/);assert.match(r,/rlb\.com/);
 r=intel.answer('Compare Gardiner and Theobald and Ridge apprenticeships',null,today);assert.match(r,/gardiner\.com/);assert.match(r,/ridge\.current-vacancies\.com/);assert.match(r,/Application form seen/);
});
test('open role query only includes recent dated evidence and confirmed location',()=>{
 let r=intel.answer('Show open quantity surveying apprenticeships in London',null,today);assert.match(r,/Ridge and Partners/);assert.match(r,/Mott MacDonald/);assert.doesNotMatch(r,/Turner & Townsend|Arcadis|Deutsche Bank|Gardiner & Theobald/);
 let expired=intel.answer('Show open quantity surveying apprenticeships in London',null,'2027-03-01');assert.match(expired,/No matching recently evidenced vacancy/);assert.doesNotMatch(expired,/Application form seen on the recorded/);
 let other=intel.answer('Show open quantity surveying apprenticeships in Birmingham',null,today);assert.doesNotMatch(other,/Ridge and Partners/);
});
test('explicit company availability shows general pathway without claiming open',()=>{let r=intel.answer('Is Stace currently accepting apprenticeship applications?',null,today);assert.match(r,/No currently evidenced matching open vacancy/);assert.match(r,/stace\.co\.uk/);let stale=intel.answer('Is Ridge recruitment open?',null,'2026-12-31');assert.match(stale,/Source needs rechecking/);assert.match(stale,/No currently evidenced matching open vacancy/);});
test('unknown firm is not silently replaced and unrelated general questions return null',()=>{assert.equal(intel.answer('Does NASA have vacancies?',null,today),null);let r=intel.answer('Show degree apprenticeships at Unknown Widgets Limited',null,today);assert.match(r,/No named employer matched/);assert.doesNotMatch(r,/Ridge and Partners/);assert.equal(intel.answer('What is an apprenticeship?',null,today),null);assert.equal(intel.answer('What is quantum physics?',null,today),null);});
test('selected employer and programme context can retrieve correct original records',()=>{let r=intel.answer('What apprenticeships does this company offer?','employer:F0467',today);assert.match(r,/stace\.co\.uk/);let p=intel.answer('What are the entry requirements?','programme:v22-rlb',today);assert.match(p,/rlb\.com/);});
test('degree filter does not upgrade unconfirmed qualification levels',()=>{let r=intel.answer('Does TFT have degree apprenticeships?',null,today);assert.match(r,/No matching pathway or vacancy/);assert.doesNotMatch(r,/Trainee and apprenticeship career route/);});
test('new intelligence scripts connected to delivered workspace and actual chat entry',()=>{const html=fs.readFileSync(path.join(__dirname,'../workspace.html'),'utf8'),chat=fs.readFileSync(path.join(__dirname,'../jarvis-chat-v26.js'),'utf8');assert.match(html,/src="intelligence-v23.js"/);assert.match(html,/src="jarvis-chat-v26.js"/);assert.match(chat,/ATLAS_INTELLIGENCE_INSTANCE/);assert.match(chat,/intelligence\?\.answer\(question/);});
test('actual local chat function dispatches to V23 retrieval and caches the index',()=>{
 const vm=require('node:vm'),text=fs.readFileSync(path.join(__dirname,'../jarvis-chat-v26.js'),'utf8'),start=text.indexOf('function respondLocal('),end=text.indexOf('\nfunction ',start+1),source=text.slice(start,end);
 const api=require('../intelligence-v23.js');let builds=0;
 const window={ATLAS_V7_DATA:graph,ATLAS_OPPORTUNITIES:reg,ATLAS_OPPORTUNITY_CORE:core,ATLAS_INTELLIGENCE:{make(...args){builds++;const v=api.make(...args);return {answer:(q,id)=>v.answer(q,id,today)}}}};
 const context={window,G:{find:()=>[]},s:{target:'',selected:null},nodes:graph.nodes,normalize:v=>String(v??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()};
 vm.runInNewContext(source+'\nthis.respond=respondLocal',context);
 const r=context.respond('Does RLB offer degree apprenticeships?');assert.match(r,/rlb\.com/);assert.match(r,/not a verified current vacancy/);
 const s=context.respond('Is Ridge recruitment open for apprenticeships?');assert.match(s,/ridge\.current-vacancies\.com/);assert.equal(builds,1);
});
