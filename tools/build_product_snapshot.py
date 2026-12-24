"""Build lightweight product homepage assets from the public graph only."""
import json, math, html, collections
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
g=json.loads((ROOT/'data/ontology_public.json').read_text())
r=json.loads((ROOT/'data/opportunity_register.json').read_text())
types=collections.Counter(n['type'] for n in g['nodes'])
nodes={n['id']:n for n in g['nodes']}
sector_employers=collections.defaultdict(set)
for e in g['edges']:
    if e['type']=='OPERATES_IN': sector_employers[e['to']].add(e['from'])
sectors=sorted([(nodes[k]['label'],len(v),k) for k,v in sector_employers.items()],key=lambda x:(-x[1],x[0]))
snapshot={'version':'24.0.0','catalogueAsOf':g['metadata']['catalogueAsOf'],'objects':len(g['nodes']),'relationships':len(g['edges']),'types':dict(types),'sectorCounts':[{'name':a,'count':b} for a,b,c in sectors],'datedRecords':r}
(ROOT/'product-data-v22.js').write_text('window.ATLAS_PRODUCT_SNAPSHOT = '+json.dumps(snapshot,ensure_ascii=False,separators=(',',':'))+';\n')
# Top sectors + illustrative sample of actual employer memberships.
parts=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 610" role="img" aria-label="Illustrative network of eight sectors and sampled employer memberships from the ATLAS corpus">','<defs><radialGradient id="bg"><stop stop-color="#173035"/><stop offset="1" stop-color="#0a1013" stop-opacity="0"/></radialGradient><linearGradient id="line"><stop stop-color="#58d0c3" stop-opacity=".2"/><stop offset="1" stop-color="#8db5bc" stop-opacity=".33"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="3"/></filter></defs>','<rect width="800" height="610" fill="url(#bg)"/>']
cx,cy=400,305
for rad in (75,128,186,250):parts.append(f'<circle cx="{cx}" cy="{cy}" r="{rad}" fill="none" stroke="#45616a" stroke-opacity=".28" stroke-dasharray="2 8"/>')
top=sectors[:8]
for i,(name,count,sid) in enumerate(top):
    a=2*math.pi*i/len(top)-math.pi/2
    x,y=cx+math.cos(a)*160,cy+math.sin(a)*160
    parts.append(f'<path d="M{cx} {cy} L{x:.1f} {y:.1f}" stroke="url(#line)" fill="none"/>')
    sample=sorted(sector_employers[sid])[:min(9,count)]
    for j,eid in enumerate(sample):
        spread=(j-(len(sample)-1)/2)*.17
        px=cx+math.cos(a+spread)*(224+15*(j%3));py=cy+math.sin(a+spread)*(224+15*(j%3))
        parts.append(f'<path d="M{x:.1f} {y:.1f} L{px:.1f} {py:.1f}" stroke="#719c9f" stroke-opacity=".25"/><circle cx="{px:.1f}" cy="{py:.1f}" r="2.4" fill="#90b5b4"><title>{html.escape(nodes[eid]["label"])}</title></circle>')
    parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="18" fill="#5fcabb" opacity=".17" filter="url(#glow)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="8" fill="#101d21" stroke="#8ee3d1" stroke-width="1.4"/><circle cx="{x:.1f}" cy="{y:.1f}" r="2.5" fill="#b2ffe7"><title>{html.escape(name)}: {count} employer records</title></circle>')
    label=name.replace(' & ',' + ')
    if len(label)>31:label=label[:29]+'…'
    parts.append(f'<text x="{x:.1f}" y="{y+23:.1f}" text-anchor="middle" fill="#d3e4e0" font-family="system-ui,sans-serif" font-size="10" paint-order="stroke" stroke="#101a20" stroke-width="3">{html.escape(label)}</text><text x="{x:.1f}" y="{y+36:.1f}" text-anchor="middle" font-family="monospace" font-size="9" fill="#8eaaa7">{count} RECORDS</text>')
parts.extend([f'<circle cx="{cx}" cy="{cy}" r="42" fill="#0d1d20" stroke="#73b8aa" stroke-width="1.5"/>',f'<circle cx="{cx}" cy="{cy}" r="49" stroke="#49776f" opacity=".65" fill="none" stroke-dasharray="2 5"/>',f'<text x="{cx}" y="{cy+4}" font-family="system-ui,sans-serif" font-size="16" font-weight="600" fill="#e8faf5" text-anchor="middle">ATLAS</text>','</svg>'])
(ROOT/'assets/atlas-network-v22.svg').write_text(''.join(parts))
