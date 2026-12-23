# ATLAS V21 — Evidence Intelligence

**Build date:** 23 December 2026. Based on the original V20 Precision HD Full AI package, not an edit to the live GitHub repository.

## Why this release

The strongest next improvement isn't another visual-only iteration. ATLAS now distinguishes an employer, a career pathway, an actual dated vacancy and the evidence that supports it. V21 adds an operational career-research workflow while preserving the visual Universe, Mind and Ontology developed in V20.

### What's new

- **07 / Opportunities**: a real, interactive workspace containing 13 newly reviewed recruitment records and the 383 existing historical pathways. Filter by sector, route, location, evidence status and employer; sort and export results as CSV. Open each role's original source or its linked ontology object.
- **Evidence lifecycle**: employer and government advert reviews are distinguished from a visible application form, explicit closure, elapsed deadline and historical programme. The dated register flags evidence older than seven days for rechecking. These are dated research results, not a continuously refreshed job feed. Never assume that a route is open or an applicant is eligible.
- **Local watchlist**: mark progress as saved, applied, interview, offer or archived only when you choose. Changes stay in browser storage on that device; export a CSV for a backup. ATLAS doesn't submit applications or contact employers.
- **ULTRON local retrieval**: specific career questions can now retrieve the dated register and cite primary sources, rather than treating a historical employer pathway as a live vacancy. This is deterministic local retrieval, not a generative AI connection.
- **Native graph**: the 13 new opportunity records generate 13 Programme objects and 13 supporting Evidence objects, with 26 source-linked relationships. The previous 2,665 nodes and 3,027 edges are unchanged. Total: 2,691 objects, 3,053 relationships, 1,272 employer records, 60 sectors, 396 programme records, 892 evidence references, 64 offices, seven projects. Multiple employer records can represent distinct research categories; this is not a count of independently deduplicated legal entities.
- **Rendering**: opt-in Adaptive density in Mind View Settings adjusts visual sample density following sustained slow frame times, while retaining the original full-density and reduced-density options. Full 4K export always uses full visual density. Search indexes precompute normalized text; paused Mind/Ontology use a lower redraw rate. Real graph objects and edges are never removed by the density governor. Resolution and camera controls are retained from V20. Actual FPS improvements have not yet been measured on a real browser or the user's hardware.
- **Private gateway**: the Python server now rejects foreign Host headers on loopback, unapproved browser origins, non-JSON request content types and non-object JSON bodies; token comparison uses a constant-time comparison. This reduces some local exposure risks, but it is not a production security audit. Use the server locally, or a properly authenticated, HTTPS-protected gateway. Do not publish private databases or secrets.

## Install the appropriate package

**GitHub Website Edition**: extract contents and upload them to the existing repository root, commit together, confirm V21.0.0 in the header and verify GitHub Pages deployment. Alternatively open `index.html` directly after extracting; the core uses local bundled JS and data. External imagery and live map tiles still require network access.

**V20 → V21 patch**: only for an existing V20 deployment. Extract and upload all patch files together. The patch updates public graph data and uniquely named scripts. A browser refresh alone does not deploy code.

**Full AI Edition**: keep this private. Extract into a new directory, run the included launch script or `python server.py`, and open `http://127.0.0.1:8765`. If a hosted frontend needs remote backend access, configure the permitted exact frontend origin, access token and HTTPS first. Real model responses require a separately configured server-side API key. No key, paid connection or cloud deployment is included.

## Validation and remaining work

- Original 12 backend tests passed on V20 before edits.
- V21: 16 Python backend tests and 10 JavaScript tests passed, including data identity, source linkage, freshness/date boundary, filters, CSV protection, watchlist and local ULTRON answer logic, density governor and a DOM-controller smoke test.
- Private server started and served the actual page and new static assets successfully. All local asset references in index.html resolve; all JavaScript files pass syntax checking. No dangling graph links, duplicated IDs or private candidate/contact/application records.
- A real Chromium binary was unavailable in the coding environment. Therefore desktop/mobile visual inspection, live GPU/FPS measurement, the user's actual scrolling/zooming experience, and public GitHub deployment are **not** independently confirmed. External services and paid AI model calls were not run. Keep V20 as a rollback until interactive browser acceptance is complete.
- Next priorities: actual target-device frame profiling (especially Mind full density); reliable official-source rechecking and source change history; reviewed enrichment of directory-only employer records; production-ready, authenticated model gateway with cost controls. Those are future work, not delivered claims.

## Reproduce the data and tests (Full AI edition)

```sh
python tools/update_opportunities.py
python -m unittest discover -s tests -v
node --test tests/opportunities.test.cjs
```

The dated source register is `data/opportunity_register.json`. No external application is triggered by opening or exporting ATLAS.
