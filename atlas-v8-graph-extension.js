/* Source-aware public office ontology extension. Graph is augmented in-memory before ATLAS boots.
 * Distinguishes historical 2026-11-07 catalogue records from research checked 2026-12-20.
 */
(function(){'use strict';const g=window.ATLAS_V7_DATA,o=window.ATLAS_OFFICE_RESEARCH;if(!g||!Array.isArray(o)||g.metadata?.officeExtensionApplied)return;
 const nodes=new Set(g.nodes.map(n=>n.id));const newNodes=[],newEdges=[],regionIds=new Map(),evidenceIds=new Map();
 for(const rec of o){if(!nodes.has(rec.employer_id))continue;
  const rid='region:uk:'+rec.city.toLowerCase().replace(/\s+/g,'-');if(!regionIds.has(rid)){
   regionIds.set(rid,true);newNodes.push({id:rid,type:'Region',label:rec.city+' / UK',attrs:{city:rec.city,country:'United Kingdom',geographicPrecision:'CITY CENTROID — NOT AN OFFICE POSITION'},trust:'GEOGRAPHIC REFERENCE'})}
  const sourceKey=rec.employer_id.split(':')[1];const companyEvidence='evidence:official-locations:'+sourceKey;
  if(!evidenceIds.has(companyEvidence)){evidenceIds.set(companyEvidence,true);newNodes.push({id:companyEvidence,type:'Evidence',label:rec.company+' — UK office directory',attrs:{url:rec.source_url,title:rec.company+' office directory',checked:'2026-12-20',snapshot:'2026-12-20',note:'Employer-published directory; individual street locations require geocoding for map pins'},trust:'EMPLOYER-PUBLISHED LOCATION PAGE'})}
  const officeId='office:'+sourceKey+':'+rec.city.toLowerCase().replace(/\s+/g,'-');
  newNodes.push({id:officeId,type:'Office',label:rec.company+' — '+rec.city,attrs:{employerId:rec.employer_id,city:rec.city,address:rec.address||'Street address not established',coordinateAccuracy:rec.coordinate_status,sourceUrl:rec.source_url,sourceChecked:rec.checked_on,officeStatus:rec.office_status},trust:'EMPLOYER-LOCATION SOURCE / CITY-LEVEL PLOTTING'});
  newEdges.push({id:rec.employer_id+'|HAS_OFFICE|'+officeId,from:rec.employer_id,to:officeId,type:'HAS_OFFICE',trust:'PUBLISHED LOCATION DIRECTORY'});
  newEdges.push({id:officeId+'|OFFICE_IN_REGION|'+rid,from:officeId,to:rid,type:'OFFICE_IN_REGION',trust:'GEOGRAPHIC CITY CLASSIFICATION'});
  newEdges.push({id:officeId+'|LOCATION_EVIDENCED_BY|'+companyEvidence,from:officeId,to:companyEvidence,type:'LOCATION_EVIDENCED_BY',trust:'EMPLOYER SOURCE'})}
 g.nodes.push(...newNodes);g.edges.push(...newEdges);g.schema.types.Region='Named UK geographical region, not an actual office geocode';
 g.schema.linkRules.HAS_OFFICE=['Employer','Office'];g.schema.linkRules.OFFICE_IN_REGION=['Office','Region'];g.schema.linkRules.LOCATION_EVIDENCED_BY=['Office','Evidence'];
 g.metadata.officeExtensionApplied=true;g.metadata.officeExtension={checkedOn:'2026-12-20',records:o.length,sourceClass:'Employer-published location directories',precision:'city centroid only; no new exact-office geocodes',version:'V8'};
 window.ATLAS_V8_EXTENDED={addedNodes:newNodes.length,addedEdges:newEdges.length,sourceOffices:o.length,evidenceSources:evidenceIds.size,regions:regionIds.size};
})();
