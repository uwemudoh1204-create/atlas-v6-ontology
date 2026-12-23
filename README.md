# ATLAS V23 — Evidence-Aware ULTRON Research

23 December 2026. Builds separately on V22 Professional. No change to original GitHub deployment or the owner-private V22 preview.

## Improvements
- ULTRON's local career research now indexes all 403 recorded programme/pathway objects, rather than limiting recruitment-specific answers to the 13 dated recruitment records.
- Explicit company-name lookups, known abbreviations such as RLB, and multi-employer comparisons return relevant original sources. A selected employer or programme can supply context. The index is cached after first use.
- General career pages, current dated advertisements, application form sightings, closed and expired records, and source recheck requirements are distinguished. For a broad open-role query, only recent dated records matching the requested route and recognized location are returned. General pathways are never described as currently open jobs. Explicit company questions can show general pathways as context.
- Role requirements, date checked, location uncertainty and original source URL are displayed. No unverified qualification level is upgraded to degree level. Unmatched employer-specific searches are not silently replaced by unrelated employers.
- The V22 graph and underlying data are unchanged: 2,705 objects; 3,074 relationships; 1,272 employer records; 403 pathways (390 documented/general/historical and 13 dated recruitment records). The local model is deterministic retrieval, not a live generative AI model or live vacancy search.

## Try these questions in ULTRON local mode
- Does RLB offer degree apprenticeships?
- Is Stace currently accepting apprenticeship applications?
- Compare Gardiner and Theobald and Ridge apprenticeships.
- Show open quantity surveying apprenticeships in London.
- Does TFT have degree apprenticeships?

## Install
- V22 → V23 patch: apply only to the existing V22 static GitHub edition. Extract all files into the repository root and commit together. Keep V22 as fallback.
- Professional GitHub ZIP: full static edition including V23 chat logic.
- Full AI ZIP: private local edition, with Python service and tests. No credentials included. Connecting a model API is optional and may incur separate charges.
- V22 owner-private preview is deliberately preserved; it does not contain this V23 upgrade.

## Verification
- 26 JavaScript tests and 17 Python tests pass (43 total). Tests cover all seven reviewed pathways, known aliases, multi-firm comparison, recognized-city filtering, source freshness and expiration, unknown firms, qualification uncertainty and selected-object context.
- The actual local chat entry function was executed with the V23 retrieval module and verified to reuse the cached index. Private HTTP server tests confirm that it serves all new assets. Real-browser rendering, mobile acceptance, GPU frame rate and live paid model responses remain unverified.

---

# V22 and prior release documentation

# ATLAS V22 — Professional Intelligence Platform

Release: 23 December 2026. Built separately from V21. The original public GitHub deployment has not been changed.

## What has changed

- A professional, responsive product homepage at `index.html` describes the platform and directly launches any of its eight workspaces. Its graphics are generated from actual sector memberships sampled from the corpus and explicitly labelled illustrative.
- The complete V21 application remains accessible at `workspace.html`. Direct links such as `workspace.html?view=opportunities` and `workspace.html?view=coverage` open the requested workspace, with browser back/forward support. A product-home link returns to the homepage.
- New **Coverage** workspace audits employer records, direct evidence, distinct evidence linked through a programme, sector coverage, source classes, programme and office links, and repeated normalized labels. Search, filter, inspect original graph objects and export the filtered audit CSV. No source link is presented as live verification.
- Global Find dialog searches all eight workspaces and all graph objects. Use the Find button or Ctrl+Shift+K (Cmd+Shift+K on Mac). Keyboard arrows and Enter navigate search results.
- Seven employer career source pages were reviewed and added: Gardiner & Theobald, Currie & Brown, RLB, Stace, Baily Garner, TFT and McBains. All seven are general or historical career pathways, not verified currently open vacancies. Their exact source URLs and check dates are in the relevant objects, and in `data/pathway_evidence_v22.json` in the Full AI edition.
- Original V21 2,691 objects and 3,053 relationships are preserved byte-equivalently at the individual parsed record level. Added 14 objects and 21 relationships.
- Public corpus now has **2,705 objects, 3,074 relationships, 1,272 employer records, 60 sectors, 403 programme records, 899 evidence references, 64 offices and 7 projects**. There are still 13 dated recruitment records; the seven new general routes must not be counted as job adverts.
- The audit identifies 801 employer records with direct or pathway-linked evidence, 214 with programme links, and 471 without direct or pathway-linked evidence. These are graph counts, not an audit of legal identity or current vacancy eligibility.

## Packages
- GitHub edition: extract and upload all contents together to the existing repository root; preserve V21 as a rollback. Open `index.html` for the homepage and `workspace.html` for the application.
- V21-to-V22 patch: upload the contained files only if the repository already contains V21. Do not deploy private AI server, database, credentials, test fixtures or local records.
- Full AI edition: extract to a new private folder and use the Windows or Mac/Linux launcher. Server v22 maintains the V21 gateway protections; model replies still require your own server-side key.
- Private staging preview: https://atlas-v22-preview.upperbolt9.chatgpt.site. This is an owner-private static preview, not the AI server or original GitHub site. Browser storage is specific to the preview origin; watchlist state on another domain does not transfer automatically.

## Validation
- 17 Python tests and 17 JavaScript automated tests pass, including source graph integrity, no private candidate/contact/application records, source classification, CSV safety, coverage, exact global search, route asset serving and original V21 functionality.
- Local browser entry points and linked assets were checked through the private HTTP server tests; private preview deployment succeeded. The cloud browser reaches the owner's sign-in gate; desktop and mobile visual acceptance after sign-in, interactions in a real browser and target-device GPU/FPS are still unverified. The local Chromium binary is unavailable and browser download was blocked. No paid API calls made.
- The website and public snapshot include only public-corpus data. The private gateway requires separate security deployment review. No applications or employer messages were sent.

## Rebuild and tests (full package)
```sh
python tools/update_opportunities.py
python tools/enrich_pathway_evidence.py
python tools/build_product_snapshot.py
python -m unittest discover -s tests -v
node --test tests/*.test.cjs
```

---

# Prior release documentation (historical)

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

---

# Previous release history

# ATLAS V20 — Precision HD

V20 improves display clarity, not the company dataset or camera system. The default Precision HD mode renders above native resolution on ordinary displays (1.75× target scale, capped at 4.2 million pixels); Ultra HD targets 2.5×, capped at 7.5 million pixels. Performance targets native/limited scale. Actual resolution adapts to the viewport and display. Use View Settings in Mind or Ontology, or the Quality menu in Universe. The selection is shared and stored locally where available. Canvas text and particle layers use the higher backing resolution; glow is restrained. 4K capture remains a separate native 3840×2160 export. Planet texture source resolution and external media are unchanged.

Upload the full GitHub edition's extracted contents, or use the V20 patch on an existing V19.0.1 deployment. Commit all patch files together, verify V20.0.0 in the header, and hard refresh. For Python use the full AI edition, which serves all versioned assets. Live model access still requires private credentials.

Previous release history follows.

# ATLAS V19.0.1 — Orbit & Zoom Repair

## Installation
If you already deployed V18, extract the small V19 motion patch and upload all five files into the repository root in a single commit. It includes index.html and four uniquely named V19 scripts. Otherwise use the complete GitHub edition. Confirm the top-left label says V19.0.1 after deployment. In the Mind and Ontology, switch Motion ON and Orbit ON. The live readout includes the real changing angle and camera zoom. Scroll over the visual field to see the eased, cursor-centred zoom. Orbit continues after a company focus; Orbit OFF holds it. Back restores the previous camera pose. Recenter restores the overview. For a direct local test, open index.html from the extracted full website folder. Never upload the private AI edition or secrets to a public repository.

## Fixed
- V18's reduced-motion preference could silently disable an explicitly enabled Motion control. The system preference now determines the initial state; an explicit Motion ON enables animation.
- The camera advances with elapsed time and has a more visible orbital speed, instead of losing motion on slower frames. Mouse-wheel zoom interpolates through real intermediate camera states. Motion OFF pauses rotation; manual zoom remains eased unless the reduced-motion default is active and has not been overridden.
- Focus flight settles into a continuously orbiting pivot at the selected record rather than permanently holding orbit. Radial ontology uses a full central revolution. Mind adds restrained visual orbital guides and moving points. The ribbon layout remains primarily planar for legibility.
- Changed scripts have version-specific filenames to avoid stale cached V18 code. The private backend serves these files too. No changes to the Universe renderer or public catalogue.

## Verification
Isolated Chromium tests using the actual HTML, CSS and JavaScript, with prefers-reduced-motion set to reduce and then Motion explicitly enabled in the UI, passed for both workspaces. Tests used mouse-wheel events, intermediate zoom samples, real projected node positions, motion pause, focus, Back and ontology filtering. Approximate measured yaw changes over the 1.8-second observation were 22.0 degrees (Mind) and 23.0 degrees (Ontology); median projected node displacement was 23 and 68 pixels respectively. Zoom went from 1.00x to 1.51x through intermediate states and returned to about 1.00x. No JavaScript errors. Full-density Mind retained 85,000 scaffold and 26,275 record-linked samples; records remain 2,665 and links 3,027. Test environment used software rendering; motion smoothness on end-user hardware and actual GitHub deployment remain unverified. Live AI is not connected.

## Prior release history

# ATLAS V18 — Obsidian Motion

V18 is a focused interaction and layout update to V17. Universe drawing code and all research data are preserved. Mind and Ontology now orbit continuously with Motion and Orbit enabled, including during mouse-wheel zoom and hover. Click a record to fly into its neighbourhood and hold the camera; Orbit Hold resumes travel, Back restores the previous pose, and Recenter returns to the overview. Turning Motion off freezes automatic travel. Settings panels are collapsed initially; View Settings opens all previous controls. Radial Ontology adds central rotation, subtle coordinate rings and parallax stars; the neural silhouette retains its transparent data-particle structure. Relationship ribbons intentionally remain planar. Decorative stars and scaffolds are not research records or live agent events.

Install: extract the website ZIP, open index.html, or upload its contents to the existing Pages repository. Full AI: use the included private server and setup instructions. Live AI requires a separately configured provider. No deployment or AI provider activation is included.

The V17 catalogue remains intact (1,272 employers, 60 sectors, 383 programme records, 2,665 objects, 3,027 links). All previous source records and image references are retained. Full-density Canvas animation may still be slower than Universe on lower-powered computers. Reduced density and optional bloom remain available.

## Previous release documentation

# ATLAS V17 — Research & Complete Systems (23 December 2026)

- 1,272 employer research records, 60 industries, 383 programme records, 879 evidence records, 64 offices, 7 projects; 2,665 objects and 3,027 edges. Previous IDs and edges retained.
- 272 new catalogue records: 60 source-linked service profiles, 7 enriched profiles and 205 directory research targets; two existing profiles refreshed (69 new/refreshed overviews). See `data/v17-research-batch.csv` for the source register. Directory entries establish research leads, not comprehensive corporate verification or vacancies.
- Quantity Surveying & Cost Consulting now includes 78 linked firms, including secondary sector memberships. Expanded systems render all branches, not just one directory page. Search within a system; use the directory to select any company even if a label is hidden to avoid overlap.
- Company dossiers show a plain-English overview, practical examples (general industry context, not claims of specific projects) and explanations of technical terms. Six additional career pathway/role records are source-linked; current availability is unverified.
- Existing visuals, office/media data and private AI connection retained. New image/logo coverage is not comprehensive. Live AI still needs private credentials and a running backend. Isolated browser tests and 12 backend tests passed; live services and production performance not verified.

Open `index.html`, select Universe → Quantity Surveying & Cost Consulting, and search Quantem. Select Open Object, then Expand Company Dossier. For hosted use upload the Website ZIP contents to GitHub Pages. Full AI setup instructions remain below.

---

# ATLAS V16 — Unified Motion

V16 is a focused camera and navigation upgrade to V15 Astral. The original catalogue and visual assets are preserved.

- Mind and Ontology: eased scroll zoom anchored to the pointer; smooth orbit and pan; record-selection camera flights; explicit focus, camera Back, zoom in/out, recenter and idle drift controls. Back restores the camera without changing the inspector selection.
- Cosmos: common easing, damping and cursor-anchoring primitives; existing planetary renderer and navigation retained.
- Semantic labels: additional employer detail at medium zoom, and linked record labels at deep zoom. Underlying graph counts are unchanged.
- Reduced motion or Motion Off disables camera flight interpolation.

## Controls
Open index.html. Navigate to The Mind or Ontology. Scroll to zoom; drag to rotate; Shift-drag to pan (touch drag pans). Click a record or search its name and press Enter to fly to it. Back restores the previous view; Recenter resets the camera. Drift On/Off controls the idle camera. Keyboard: arrows rotate; + / - zoom; 0 resets.

## Validation and limits
Isolated Chromium interaction checks passed: zoom, record focus, Back, neighbourhood filtering, motion-off zoom, and Cosmos navigation. Network navigation was blocked in the test environment; external services and GPU performance remain unverified. Full-density Mind render cost is still high (approximately 70–85 ms in sampled software-rendered frames). Use Reduced density and turn off Optical bloom if needed. The new camera is not a native GPU 3D engine. No live AI credentials are included.

---

# ATLAS V15.0 — Astral Intelligence

## V15 release notes (23 December 2026)

This is a working update to V14 Kinetic, not a visual concept. The four supplied video references were reviewed in order: two orbital references, a neural silhouette/axis reference, and a spatial graph reference. The release retains the existing public corpus and Python backend.

### 1 — Cosmos / Planets / Network
- The default Cosmos mode replaces large planet discs with a luminous, rotating stellar network, warm accretion core, fine atmospheric dust and travelling survey arcs. The core, dust and exterior survey arcs are illustrative, not astronomical simulations or additional data records.
- The public graph remains interactive. All 60 industry hubs, 1,000 employers and 1,047 linked programme/evidence/office/project objects are represented at the root when Members is on, with 2,462 stored links. The actual rendered count changes with filters.
- Use View / Cosmos to cycle Cosmos → Planets → Network. The earlier planetary view is retained. Use the directory, clickable nodes and labels for navigation. Back and Core move up the hierarchy. Select Beams to hide links, Motion to pause, and Expand for a larger view.
- Survey opens an analytical overview computed from the current directory query/pathway filter, or selected sector. It is not a live vacancy feed.

### 2 — Mind
- 85,000 structural particles and 21,009 record-linked micro-particles in full-density neural silhouette mode; the structural particles are illustrative. A fraction of the original volume is now woven into filament-shaped tracts with a more open non-biological form. The neural axis adds its own illustrative branches.
- Optical bloom, animated signal trails, independent layout transitions, full/ reduced density, search and 4K capture. Use View Settings to disable bloom or reduce density on slower hardware. The 4K export mechanism is inherited from V14; V15's 4K export was not re-tested in this release.

### 3 — Ontology
- Default radial spatial view uses balanced sector anchor placement, a cool palette and curved source-linked edges. The central light and surrounding orbit guides are illustrative, not extra entities or relationships.
- Existing cluster and relationship ribbon views remain. The actual graph is filterable by object class, relation type or selected neighbourhood. All original source links and record inspectors are retained.

### Verification and limitations
- All 12 Python backend regression tests passed. Isolated Chromium render and targeted interaction checks passed: Cosmos full graph counts, Survey, motion pause, Planets switch, Mind density and axis transition, Ontology graph and relation filters (377 HAS_PATHWAY links), Palantir neighbourhood (17 objects / 22 links), Companies/Map navigation and ULTRON input. No JavaScript page errors in that run.
- Live navigation was blocked by the test environment; browser tests used inline local assets. Hardware GPU rendering, native 4K export for V15, sustained frame rate and live external services were not verified. The software-rendered full-density Mind sampled around 55–67 ms/frame in the final targeted check at 1600×1000. Reduced density and disabling bloom can help. This is not a measured 90/100 aesthetic rating or a production performance guarantee.
- Public and Full AI editions preserve the same underlying V14 data. ULTRON's real AI connection still requires the private backend and your own configured credentials. No keys are included. The website edition is static and should not receive private keys.

## Setup
Extract the ZIP. For the Website Edition, open index.html or upload the extracted files to your existing GitHub Pages repository. For the Full AI Edition, use START_ATLAS_WINDOWS.bat (or START_ATLAS_MAC_LINUX.sh), follow the existing private AI setup below, and keep the server credentials private.

---
## Earlier release notes and detailed setup (V14 and earlier)

# ATLAS V14.0 — Kinetic Intelligence

## Current release: The Mind and Ontology

- The two workspaces share a source-linked renderer while keeping independent layout, selection, camera, palette, motion and filter settings. All 2,107 objects, 2,462 stored relationships, 1,000 employers and 60 industries are unchanged. The existing Orbital Universe renderer and its assets are unchanged.
- Five Mind forms: Neural Silhouette, Neural Axis, Sector Constellation, Relationship Ribbons and Radial Relationships. Choose a form in View Settings to interpolate the real record positions. The separate Ontology workspace offers clusters, radial and ribbon layouts with no decorative scaffold.
- The default Fine silhouette contains 85,000 visual structural points and 21,009 record-linked micro-particles; additional selectable record markers are separate. The scaffold is a visual metaphor, not extra research. Long decorative filaments and animation signals are not new graph edges or live agent execution. Use Structural Scaffold and Travelling Signals to hide the illustrative effects. Actual stored links are controlled by Filaments/Links.
- The Ontology offers typed relationship filtering (including all 377 HAS_PATHWAY links), industry/relationship colours, a selected-neighbourhood mode, class filtering, and search. Click actual points or semantic labels to inspect their source-linked records. Relationship Ribbons position records by object type. Search resets the object-class filter so the chosen record remains visible.
- Drag rotates; Shift+drag pans; scroll zooms. Use arrow keys and +/- on the focused canvas, 0 to reset. Motion Off freezes motion. Reduced density and reduced-motion system preference are supported. Use 4K Capture for a fresh 3840 × 2160 PNG (not an upscaled screenshot).
- The software raster compositor batches subpixel particles into one image buffer. An optional WebGL point-sprite path is included, with Canvas graph drawing; it is not a verified end-to-end native 3D engine. WebGL could not initialise in isolated Chromium here. The Canvas fallback was tested. Sample full-density frame CPU times in that environment were about 17–20 ms during an earlier optimisation pass, with variation by viewport and load; no guaranteed frame rate.

## Open / deploy

Extract the ZIP completely and double-click index.html. Choose The Mind or Ontology. Under View Settings choose Spectrum, Fine density, and enable Travelling Signals. Try each layout and Immersive mode. Upload only the GitHub package to a public repository. The private full AI package preserves the existing local Python server and startup scripts; it requires your own private API configuration. No live AI or external imagery service has been connected or verified by this release.

## Verification

All 12 existing backend regression tests pass. Isolated Chromium tests verified the full dataset counts, layout morphs, 85,000 scaffold samples, motion pause, 4K export, reduced density, relationship filters, Palantir search and its neighbourhood, employer filtering, navigation and mobile view. Final full browser run was interrupted after capturing the main layouts; targeted desktop and mobile checks completed separately without JavaScript errors. Live site navigation is blocked in the test environment, so this is not a production deployment test. Screenshots and the accompanying motion preview were captured from the actual software renderer; no concept image is part of the build. The Orbital/data/backend files were checked byte-for-byte against V13.9 HD.

---

## Historical release notes (superseded where conflicting)

# ATLAS V13.9 HD — Neural Lattice

## HD particle update
- Exactly 85,000 structural points in the full-density Neural Silhouette, plus 21,009 record-linked micro particles and 2,107 selectable object markers. The two particle layers total 106,009 before markers. Neural Axis retains additional branch samples. Reduced density and Filaments only intentionally display fewer particles; other layouts do not display the silhouette scaffold.
- Original geometry, particle positions and seeded ontology layout are preserved. Supplemental particles are slightly finer so the silhouette remains transparent. No data or relationships have been added or removed.
- Fine is the default; use View Settings → Density → Reduced if animation is slow. 4K capture uses full density. No live AI connection or production GPU performance verification is included.

## Current release
The Mind is now an original transparent, brain-inspired point volume with no solid anatomical mesh. It has four layouts: Neural silhouette, Neural axis, Sector clusters and Relationship flow. Three material modes offer points + filaments, point cloud or filaments only. The structural scaffold is illustrative, not extra research or biological anatomy. All 2,107 ontology records and 2,462 source relationships remain unchanged. Background scaffold does not represent data, while actual nodes and their record-linked samples follow ontology layouts and can be selected. 4K Capture produces a 3840 × 2160 PNG. The Mind uses Canvas spatial projection, not the previous native WebGL mesh renderer; hardware performance varies. Open index.html, choose The Mind and View Settings. Full AI requires an independently configured private backend; it is not connected by this update. The previous release notes below are historical, and earlier surface/mesh descriptions are superseded.

# ATLAS V13.8 — Cortex / Precision

## This release

- Replaces the sphere-and-tapered-body scaffold with an original, folded two-hemisphere cortical sculpture, a cerebellum and brainstem. It has 77,248 surface triangles and 144,000 surface samples with lighting normals and depth testing. It is a procedural visual metaphor, not an MRI-derived reconstruction, biological simulation or conscious AI.
- Three material modes: Hybrid (shaded mesh with point overlay), Point cloud, and Surface. All three existing data layouts (Cortical, Sector clusters, Relationship flow) remain. The original video is a design reference; no footage or third-party geometry is embedded. Brain-mesh downloads were unavailable in the build environment.
- A native WebGL path is implemented for the cortical sculpture with a depth-tested software 3D renderer as fallback. The readout displays the active renderer and last frame's CPU duration. Fine density uses the full mesh; Reduced uses a simpler software mesh and fewer samples. 4K Capture renders a fresh 3840 × 2160 PNG from the current orientation, centred and at Fine density, independent of browser display resolution. It does not upscale a screenshot.
- All 1,000 employers, 60 industries, 377 pathways, 2,107 graph objects and 2,462 graph edges are unchanged. The 21,009 record-linked micro samples and 144,000 scaffold samples are visual representations, not additional ontology records. Anatomy has no biological meaning for data classification. The selected record and its source links remain inspectable.
- The previous Universe, Ontology, Map, Companies, Research, chat, agent controls and private backend are retained. Live AI remains unconnected unless you configure it privately.

## Open

Extract the complete ZIP and open `index.html`, then **The Mind**. Use **View Settings → Material → Hybrid / Point cloud / Surface**. Drag to rotate, wheel to zoom, and **Immersive** to expand. Pause motion and use **4K Capture** for a native-resolution PNG. If animation is slow in software mode, select Density → Reduced. Full AI edition uses `START_ATLAS_WINDOWS.bat` with your private credentials; upload only the GitHub edition to a public repository.

## Verification and limitations

Isolated Chromium tests (external requests blocked) cover dataset and relationship counts, all three layouts, material switching, palette, employer filtering, Palantir selection, pause, settings visibility, 4K PNG download, Universe navigation, office gallery and company dossier; mobile layout checked. Twelve backend regression tests pass. WebGL could not initialise in the test environment, so the hardware path is implemented but not end-to-end validated. The supplied screenshots use the software renderer; a measured example frame in that environment took about 99 ms at 1440 × 900, not a guarantee of fluid animation. The current form is a stylised anatomical sculpture rather than a medically accurate photorealistic model. No independently measured aesthetic score, live AI verification or deployment included.

---

## Historical release notes

# ATLAS V13.7 — Cortex Intelligence

## This release

- The Mind uses a deterministic three-dimensional point-cloud projection, with an original anatomical silhouette, fine particle density, subtle animated illumination, rotation and zoom. It is a visual metaphor, not an anatomical simulator or conscious agent.
- Anatomical, sector-cluster and relationship-flow forms interpolate the actual 2,107 objects through three layouts. Every selectable record is from the corpus; all 2,462 stored links are available when filters and filaments are enabled. The anatomical scaffold and 21,009 record-linked micro samples are visual density only; there are 25,500 scaffold samples at high density, not extra data. No fake edges were added.
- View Settings offers four palettes, colour by object class/industry, type filter, density, sector labels, animation speed, scaffold toggle, and object search (Enter selects the best match). Select a point to open its existing dossier. Clear Selection clears Mind highlighting. Drag rotates, wheel zooms; flow is a flat analytical view. Use Motion Off or system reduced-motion preference to pause; settings collapse on narrow screens. The six agent modules remain available in the footer and ULTRON Chat remains in the header.
- The previous Universe, Ontology, Map, Companies, Research and private backend are retained. No employer, career-pathway or office records added/removed. New renderer files are served by the private server allowlist.

## Open

Extract the complete ZIP and open `index.html`; choose **The Mind**. Try Form → Relationship flow or Sector clusters; try Palette → Verdant. Use Immersive and hide View Settings for the cleanest view. Full AI edition uses `START_ATLAS_WINDOWS.bat` with your own privately configured API credentials. Upload only the GitHub edition to a public repository.

## Verification and limitations

Isolated Chromium browser checks (external requests blocked) verified the 2,107 records / 2,462 relationships, all three layout transitions, palette, employer filter, Palantir selection, animation pause, settings visibility, Universe navigation, office gallery opening, company dossier and mobile navigation. No JavaScript errors reported. All 12 backend regression tests passed, including static serving of cortex.js and cortex.css. The data files are unchanged. The renderer uses Canvas 2D with spatial perspective, not native GPU 3D. No measured production FPS, live AI, external images or map service verification. No new API credentials or website deployment included. The visual assessment is subjective.

---

## Previous release documentation (historical)

# ATLAS V13.6 — Cinematic Intelligence

## This release

- A new size-prioritised orbital layout, directional lighting and collision-aware, clickable labels. Hover a record for actual counts and linked pathway coverage. Background and planet surfaces remain illustrative.
- Select a visible node or directory record to travel toward it, then enter its linked system. Motion off or the operating system reduced-motion setting bypasses the flight. The camera control switches between a flatter survey view and an angled perspective. Esc cancels flight; Back, Core and Recenter remain available.
- Network morphs into a spatially distributed analytical constellation. At the overview level only stored ontology relationships are drawn; hover highlights actual linked edges. The central reticle is a visual reference, not a graph object.
- Mind evidence, office and programme positions use actual linked owners. Reduced decorative filaments and improved label priority. Existing chat, offices, research and local storage keys preserved.
- Private server static-file allowlist corrected to serve the new styles and existing spectral assets; backend health version updated. The catalogue and research data are byte-for-byte unchanged. No new AI or image credentials included.

## Getting started

Extract the entire ZIP. Double-click `index.html` for local preview. Use Universe → Expand, Camera / Perspective, View / Network, Motion and the directory search. Select objects or labels for navigation. Full AI edition: use `START_ATLAS_WINDOWS.bat` and the existing private API setup. Upload only the website edition to GitHub. Live AI is not activated by this visual release.

## Verification and limitations

All 12 backend tests, including the rendering asset test, passed. Isolated Chromium tests covered 60 sector hubs, 1,000 employers, 2,462 stored links, camera preset, flight completion, pause, view switching, company lookup, office gallery and mobile chat. No JavaScript errors were reported. WebGL could not initialise in the test environment; the tested visual renderer is the Canvas perspective fallback. No claim of full native GPU 3D, measured frame rate or independently validated aesthetic score. Live external services were not exercised.

---

## Previous release documentation (historical)

# ATLAS V13.5 — Spectral Intelligence

## Visual refinement release

- Wider default Universe workspace, with ULTRON chat open on demand from the header. Directory and immersive controls are retained.
- All 60 industries and 1,000 employer points are displayed at the root overview with filters cleared. Network view displays the 2,107 real ontology objects and 2,462 stored relationships. The directory remains paginated independently.
- New Spectral compositor: WebGL background and soft record-particle rendering with the existing perspective/hit-testing engine. A high-fidelity offline Canvas fallback uses an original procedural star/dust texture and soft particle halos. No astronomical claim or extra research records are implied by the ambient visual assets. This is not a full native 3D mesh engine.
- Adaptive label placement, three label density settings, atmosphere toggle, depth and glow, wider Mind and analytical clusters, refined controls and responsive typography. Decorative cross-sector edges removed from the analytical Mind/field.
- Source data and Python service are unchanged from V13.4. Local storage keys are unchanged. No AI credentials bundled or live provider activated.
- Tested: isolated Chromium Canvas fallback, 60 sector hubs and 1,000 employers, 2,462 Network relationships, pause and display controls, navigation, directory, immersive mode, office gallery, company lookup, local chat and mobile typing; 11 existing Python backend tests passed. WebGL was unavailable in this test environment, so hardware-rendered output and performance are not yet verified. External map tiles, images and live model services were not tested.

## Open and explore

Extract the entire ZIP. Open index.html. Universe → Expand for immersive mode. View / Orbital switches to Network. Labels / Auto, All or Hover controls the display; Atmosphere and Motion toggle effects. ULTRON CHAT opens the conversation from any workspace. For the hosted site, upload only the website edition contents to your existing GitHub repository; never upload the full AI edition or credentials.

---

## Earlier releases and setup (historical)

# ATLAS V13.3 / COMPANY INTELLIGENCE

## New in this release — 22 December 2026

- 754 employers across 30 classifications, 1,470 graph objects, 1,776 relationships, 309 programme objects, 57 office records and 7 individually documented new project objects. Preserves all 611 prior employers; 143 new identities, including 99 directory-only research targets. 48 enriched dossiers (44 new, four existing), 63 new programme records and 14 new office records. Existing employer research is not newly verified across the entire catalogue.
- Company inspector: brand header directly beneath the title, expanded dossier, photo gallery with original publisher links, business interpretation, source register, office navigation, specific programme education/experience/age/location/eligibility/deadline, project objects and recruitment evidence. 9 publisher-sourced brand asset URLs, 7 added image URLs, plus the existing Gleeds office imagery. All other companies use a nameplate and website icon when available, not a fabricated full logo.
- Use Companies → search Palantir, Lockheed Martin, Core Five, Quantexa, or another employer. Filter by industry/research tier. Click the row, then Expand Company Dossier. For the complete network switch Universe to Network with filters cleared and Members enabled.
- The Full AI edition adds dossier context to the existing model retrieval. It still requires your private API configuration; no model credentials are bundled. Website and private editions use the same source data. See previous setup instructions below.
- Programme facts are dated evidence, NOT current vacancy confirmation; missing requirements remain unknown. Recruitment difficulty evidence is limited and anecdotal where labelled. No fabricated acceptance probabilities. Historical office imagery is not evidence of current occupancy. Map positions remain city-level unless separately labelled. Confirm requirements on the original employer advert.
- Images and logos reference source-published external URLs and may be blocked by hosting policies, offline access or later changes. Live asset delivery was not verified in this environment. Image and trademark permissions must be reviewed before commercial republication. No Google image scraping or copyrighted image files bundled. Existing Google Places feature requires authorised configuration.
- Tests: isolated Chromium verified Palantir and Lockheed dossiers, Core Five gallery controls and map handoff, all 1,776 network links, catalogue filters, local ULTRON programme response; no JS errors. 11 backend regression tests passed, including simulated provider response, not live model calls.

## Older release history and setup

# ATLAS V13.2 / WORKSPACE CLARITY

22 December 2026 · UK-first career and commercial research workspace.

## V13.2 — Interface refinement

- One primary navigation bar: Universe, The Mind, Ontology, Map, Companies, Research. All six remain available at small widths through the scrollable bar. The question-mark button opens a clickable workspace guide.
- Controls and breadcrumbs are separated from the graph canvas. The directory can be independently hidden; expandable pathway details free up more space for browsing. The graph framing gives labels a larger margin. The Mind and Ontology also have dedicated header, controls, visual field and footer regions.
- ULTRON CHAT is always reachable from the header. The side panel is initially open at desktop widths and closed below 1200px, avoiding obstruction on smaller displays. The chat composer, response depth and existing controls are retained. The event log can be expanded on desktop. Escape or changing workspaces exits immersive mode.
- No employer, office, ontology data or backend code changes. All previous data, local research-vault keys and chat-storage keys retained. Local data is browser/origin-specific. No live AI credentials configured; enable the private backend separately, after reviewing the interface.
- Tested using isolated Chromium rendering of packaged files at 1440×900, 1024×768 and 390×844. Verified all six tabs, directory toggles, parent navigation, immersive entry/exit, all 1,289 network links, office-gallery opening, company search/inspection, text extraction, local send, and mobile typing. All 11 inherited backend regression tests passed. Actual hosted navigation and live provider calls were not tested (browser navigation restricted in build environment).

## Launch (Windows)

1. Extract the ZIP into a normal folder. Double-click `index.html` for the offline-first website. **Do not open it from inside the ZIP.**
2. Click **UNIVERSE**. Select a planet or its beam. Sector → organisation → programme, evidence or office. Parent/Core returns up the hierarchy. Search and filter by pathway. Use Expand for the large canvas; use ULTRON CHAT to expand the conversational panel.
3. To publish, upload the *website edition's* extracted files to the root of the existing public GitHub Pages repository, commit, check Actions and refresh the deployed page. Do not upload the full AI edition, backups, credentials, or private exports.

## Real AI and photos (full edition only)

Open the extracted folder containing `server.py`. In File Explorer's address bar type `cmd` and press Enter. Confirm `dir server.py` works. Create an API key on https://platform.openai.com/api-keys and arrange API billing. In this private terminal, replace the placeholder with the actual key (never share it or screenshot it):

```
set "OPENAI_API_KEY=YOUR_ACTUAL_SECRET_KEY"
set "OPENAI_MODEL=gpt-4.1-mini"
py server.py
```

Or set the key first and run `START_ATLAS_WINDOWS.bat` from this directory. Open the localhost address printed by the server; the backend is local-only by default. Use CONNECT AI / TEST CONNECTION if necessary. On desktop the chat composer stays in the side panel across workspaces; on compact displays, select ULTRON CHAT to open it. Local graph mode is not general-purpose AI; real AI and external extraction require connectivity and valid credentials. The optional existing Google Places integration requires Google API configuration; source-attributed office imagery is not complete. A city-centre map point does not identify a building. Full-stack deployment to the public internet is **not supported securely as-is**: add authentication, rate limits, HTTPS, managed secrets, hardened fetch egress and per-user database isolation first. Never expose a local development server to the public Internet.

## V13.1 — Celestial visual and analytical engine

- Orbit mode uses original, pre-rendered procedural planetary materials with moving longitude, physically inspired illumination/atmospheric rims, and a bent-ray accretion visual. The sky, accretion disk, and illustrative orbital paths are not astronomical measurements or live data. The core is a visual metaphor.
- **View / Orbital** switches to **View / Network**. At the unfiltered root with Members on, Network places all 1,060 source objects and connects 1,289 stored relationships. 611 employer points, 22 sector hubs, and 427 programme, office and evidence objects. Cluster membership and root-to-sector navigation are a directory projection. The latter is not an extra stored relationship. Imported unclassified records have no fabricated source links. Filters can reduce displayed objects and links. Sector body size scales with employer count, other objects with link degree (bounded for usability). Point colours distinguish sector and record type; paths and animation are visual navigation aids, not live agent traffic.
- Drag rotates the perspective projection; Shift+drag pans; mouse wheel zooms to cursor. Touch drag pans. **Motion** pauses/resumes; speed is 0.5–4×. Hover freezes orbital positions to facilitate selection; visual surface animation continues. **Beams** and **Members** toggle layers; **Expand** makes a larger workspace. Select a hub, member point or navigation beam; the accessible list remains a second way to navigate. Coverage readouts derive from existing recorded pathways, not vacancy availability.
- Implemented with Canvas 2D perspective projection and offline pre-rendered sprite assets, not a WebGL physics simulator. All visual assets are bundled in `celestial-assets.js`; no remote visual asset dependency. The full edition includes optional regeneration scripts in `tools/` (numpy, scipy, Pillow and numba needed only if regenerating). Run surfaces first, then core. The runtime has no new dependencies.
- No changes to the V13 dataset, local-storage key, map/AI backend, licensing, or billing. Real AI and external photos still need configuration. Keep the private full edition off the public repository. Existing browser data remains origin-dependent.

## What's changed in V13

- New orbital visual layer with clickable relationship beams and planets, sector hierarchy, motion controls, zoom, pan, directory, accessible button navigation, source details and route filtering. Stellar ambience is decorative; branch records and sector member dots reflect the catalogue. Existing Mind, Ontology, GeoGrid, Corpus, Ingest and ULTRON remain available.
- 611 employer records (95 added), 22 sectors, 246 programme records (228 added), 138 evidence records and 43 office objects. Total 1,060 objects, 1,289 graph relationships. 43 office-directory entries. Removed the personal targeting heuristic from the public catalogue. Historical catalogue classifications and new research classifications are not independently comprehensive.
- Research notes and source URLs, local import preview, duplicate-name screening, export of data and vault. Browser imports remain unreviewed, separate from the shared catalogue and AI backend; local storage quota varies. Export backups before closing. The vault has export only, not a restore UI. No cross-device sync. Do not upload private notes or imported private data.
- Browser CSV intake: select CSV, enter source URL, preview, commit. Recognises Name / Organisation Name and optional City and Source URL. Up to 10,000 local targets subject to storage quota; 3,000 fixture rows staged in isolated browser testing. A licensed sponsor record does not prove that a firm sponsors a particular candidate or offers any early-career role.
- Full edition optional offline permanent importer: `py import_organisations.py yourfile.csv --source https://example.org/source --limit 1000` previews. Add `--commit` to update both data files and make a backup. Supports optional Sector column matching the built-in taxonomy, otherwise unclassified. Only use licensed public organisational data; confirm source and deduplication manually. Restart server after committing. Not a live crawler. Do not publish imports without reviewing their provenance and reuse rights.

## Provenance and status

Original V4 public research snapshot November 2026, plus employer office directory sources checked 20 and 22 Dec 2026. New pathway evidence uses individual employer career pages and university fair listings; these do not establish an open role, current cycle, eligibility, deadlines or sponsorship. The Warwick fair is from 2025. Dates on new evidence are source-check dates, not job posting dates. Every added pathway has a linked evidence record, with a source URL. Employer identities use conservative normalised-name matching; aliases and subsidiaries still need review.

Selected source directories:
- https://warwick.ac.uk/services/careers/events/careersfairs/stem25/
- https://www.liverpool.ac.uk/careers/livunicareersfair/employer-stands/
- https://www.tees.ac.uk/landing/careersfair/index.cfm
- https://www.astrazeneca.co.uk/careers.html
- https://careers.rolls-royce.com/en/students-and-graduates/united-kingdom
- https://careers.arm.com/arm-united-kingdom
- https://www.quantem.co.uk/contact-us/
- https://corefive.co.uk/were-moving/
- https://www.freshfields.com/en/locations/europe/united-kingdom/london-office

Potential expansion: Companies House licensed/open data, direct employer ATS feeds with permission and DfE Display Advert API (https://developer.apprenticeships.education.gov.uk/). Bulk government download not available in build environment. No live vacancy integration or universal image coverage implemented.

## Commercial product path

V13 is a prototype, not a paid SaaS service. Prioritise: (1) authenticated private account and entitlement system; (2) scalable tenant-isolated database and search indexes; (3) licensed employer/ATS and vacancy sources, deduplication and refresh monitoring; (4) per-role eligibility, deadline, source age and closing-state tracking; (5) AI usage caps and evidence grounding; (6) subscription/payment processor and transparent cancellation/refund policy; (7) privacy notices, data export/deletion, accessibility, security audit and UK data-protection review. Validate demand with a limited beta before charging. Do not sell unverifiable admissions probabilities, scraped third-party proprietary listings, or unlicensed office images. Keep student identity and application notes private. No payment or authentication implemented in V13.

## Validation

11 inherited Python tests pass. Isolated Chromium render tests passed for graph initialisation, navigation, employer/programme inspection, route filter, typing box visibility, notes and import preview/commit, and 3,000-row staging. Browser navigation to real local files/HTTP was blocked by the test environment, so rendering used inlined assets and simulated browser storage; live-map and real provider connectivity were not tested. Network services are optional and require user setup. Source data and its application are not guaranteed complete or error-free.

## V13.1 validation

Isolated Chromium tests: animation position changes, pause, network object/relationship counts, sector and navigation-beam selection, rotation and zoom, expand, search, pathway filtering, notes, CSV intake, and navigation between Mind, map and Universe with the chat composer present. Backend regression tests retained. External services and normal deployed site not verified.
