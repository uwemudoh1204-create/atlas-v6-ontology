# ATLAS V8 — ULTRON COSMOS Intelligence OS

**Version:** 8.0 · **Build:** 20 December 2026 · **Status:** Tested web application, optional local Python research API.

An original, space-themed intelligence workbench that extends the supplied **ATLAS V4 Apprenticeship Operational Ontology**. Inspired by the general principle of Palantir Foundry's semantic objects + links + operational actions, **not** a copy of Palantir's proprietary product, architecture or UI.

## What is actually running

| System | Website / offline | Optional Python service | Notes |
|---|---|---|---|
| Knowledge graph | 622 public objects, 685 typed links | — | 564/571 from original sanitised snapshot; 58/114 from additional office-source research. |
| Employer catalogue | 516 employer records, search, watchlists, inspector, CSV | — | Original research last dated **7 Nov 2026**; not live vacancies. |
| ULTRON visual entity | Animated original pixel-art/mechanical canvas avatar, animated eye sensors, scanning/analysis states | — | An interactive character/interface, **not a conscious AI**. |
| ULTRON self-ontology | Clickable system modules and relationships | Optional AI gateway | AI only when server has a valid API key and connection. |
| ULTRON graph reasoning | Source-constrained questions, evidence paths, sector counts, office queries, firm summaries | Optional generative answers | Local answers are deterministic rule-based reasoning; labelled accordingly. |
| GeoGrid | UK coastline geographic view **always available**, clickable cities/office-city records | Optional geocoded reviewed office records | Leaflet + OpenStreetMap live raster tiles are attempted when the browser can reach them. Automatic fallback prevents an empty map. |
| Verified office research | **38 employer-published office/hub records for 5 firms**, 15 UK regions, 5 cited employer sources | Manual enrichment workflow | Coordinates remain **city-centre approximations** until exact coordinates are verified. |
| Data extraction | Paste and extract text signals, review before saving | Fetch a public URL, parse metadata/JSON-LD/postcodes, AI extraction, **batch 1–5 sources concurrently** | Extraction is initiated by a user; not a live scheduled web crawler. |
| Application operations | Local investigation boards, watchlist, evidence/lineage inspection, graph integrity QA, export | SQLite storage | Browser storage does **not** sync across devices. |

The data graph contains 516 employers, 38 new Office objects, 15 Region objects, 24 Evidence objects, 18 Programme objects and 11 Sector objects. The research records retain source links and distinguish the original November catalogue from office pages checked in December.

## Live map reliability — how it works

The previous map went blank when the Leaflet library or OpenStreetMap tiles could not be retrieved. V8 fixes that by shipping **its own offline geographic map** (geographically grounded UK + Ireland coastline from Natural Earth). It plots city-centre markers and displays the facts/evidence available at each city.

Under **GeoGrid**:

1. **LIVE MAP TILES:** Loads OpenStreetMap tiles using Leaflet when online. Pan, zoom, choose cities, open sourced offices. The browser makes tile requests to OpenStreetMap, whose servers and availability are outside ATLAS's control.
2. **GEOGRAPHIC VIEW:** Always-available map with local UK geometry and 15+ city markers. No external map service required.
3. The map **automatically falls back** if Leaflet cannot load, if four tile requests fail before any tile loads, or if tiles fail to appear within ten seconds.
4. Click a city or its list entry to see **employer-published office records**, including street address (where published), employer source link, and **SEARCH LIVE MAP** link to OpenStreetMap. Other research mentions remain separately labelled.

**Accuracy:** An office-city record means an employer officially lists an office or hub in that city. The displayed position is the **city centre** until a reviewed exact address has been geocoded. Never call these exact office pins. Additional private geocoded points entered by the user are shown separately.

**Official sources incorporated into the directory, checked 20 Dec 2026:**
- Turner & Townsend: https://www.turnerandtownsend.com/locations/united-kingdom/
- Gleeds: https://www.gleeds.com/contact/
- AECOM: https://aecom.com/en-uk/offices-uk/
- Arcadis: https://www.arcadis.com/en-gb/contact
- AtkinsRéalis UK office hubs: https://www.careers.atkinsrealis.com/en/global-locations/uk-europe/united-kingdom

**Map libraries and geographic credits:** Leaflet 1.9.4, OpenStreetMap contributors (© OpenStreetMap, https://www.openstreetmap.org/copyright), Natural Earth (public domain). Respect OSM raster tile usage policy: https://operations.osmfoundation.org/policies/tiles/ . For high-traffic public deployment use a suitable contracted tile provider.

## Option 1 — Open the website edition without Python

1. Download `ATLAS_V8_GitHub_Pages.zip` and **Extract All**.
2. Double-click `index.html`. It opens in your browser. The full graph and geographic fallback work offline. Live tile map, website icons and Google Fonts require internet.
3. To update the existing GitHub Pages site, go to the `atlas-v6-ontology` repository → **Add file** → **Upload files**. Upload the **individual extracted files**, not the ZIP. Commit to `main`.
4. Under **Settings → Pages**, keep **Deploy from a branch**, `main`, `/ (root)`. Check Actions until deployment has a green tick.
5. Refresh the web address (Ctrl+F5 if an old version is cached). The GitHub Pages version has graph reasoning; it cannot host Python or securely store an API key.

**Files to upload (root-level):**

```text
index.html
styles.css
v8-enhancements.css
app.js
v8-engine.js
atlas-data.js
atlas-offices.js
atlas-v8-graph-extension.js
cosmos-nebula.webp
uk-geography.svg
ultron_self_ontology.json
favicon.svg
.nojekyll
README.md
```

Old V6/V7 files `atlas-advanced.css`, `atlas-advanced.js`, `pages.yml` may remain, but V8 doesn't reference them. Do **not** upload `server.py`, private JSON or `.sqlite3` into a public repository when using only the website package.

## Option 2 — Run Python extraction and real AI on your Windows PC

1. Download `ATLAS_V8_Full_Stack.zip` and extract it.
2. Double-click `START_ATLAS_WINDOWS.bat` (Python must already be installed). A terminal starts the private service.
3. Open **http://127.0.0.1:8765/**. The map, graph, company catalogue and agent avatar work immediately, without an AI subscription.
4. Go to **Systems / Connect**. The same-origin service is detected, or enter `http://127.0.0.1:8765` as backend URL and choose **Test connection**.
5. Open **Extraction Lab**. Paste source text, fetch a public webpage, or use **Rapid multi-source intelligence scan** (up to 5 URLs). Results remain **unreviewed** until you explicitly approve a finding.
6. Optional **real generative AI**: use an OpenAI API account and set `OPENAI_API_KEY` on your **private machine or server** before starting Python. Do not put API keys in JavaScript, a public GitHub repository or a source file. The backend reads this environment variable; `OPENAI_MODEL` is configurable. Model fees and availability are separate from ChatGPT subscriptions.

**Important:** The Python server binds to `127.0.0.1` by default. It contains URL-validation controls and blocks private IP addresses, but that alone is not a sufficient production security review. A public backend requires HTTPS, access tokens, strict CORS, rate limits, resilient database storage, logs, and an SSRF review. Running GitHub Pages does **not** automatically activate real AI, a synced database, or autonomous monitoring.

## Data-provenance and privacy contract

- The public underlying V4 export is stripped of all original **Candidate, Contact, and Placement** objects and incident relationships.
- Source catalogue date: **7 Nov 2026**. Office-directory additions: checked **20 Dec 2026**. Neither is live recruitment availability.
- Application-fit indices are research heuristics, **not admission probabilities**.
- Employer icons fetched from external favicon sources are labelled website icons. They are **not necessarily official logos**. Office photos are displayed only when user-reviewed source URLs exist; the product does not invent building photographs.
- Web-extraction results are claims from potentially untrusted pages. HTML metadata and JSON-LD are not necessarily accurate. Save as evidence only after review.
- ULTRON's animated character, local reasoning and self-ontology are functional software representations, **not consciousness, sentience or autonomous judgement**.
- Browser notes and watchlists use local storage. Python's `atlas_private.sqlite3` is local and private. Do not upload personal notes, secrets, browser backups, the raw private V4 export or the database to public GitHub.

## Underlying architecture and next expansion

- `atlas-data.js`: Original sanitised graph snapshot.
- `atlas-offices.js`: 38 additional sourced UK office/hub records.
- `atlas-v8-graph-extension.js`: Builds 38 Office, 15 Region and 5 Evidence objects with `HAS_OFFICE`, `OFFICE_IN_REGION` and `LOCATION_EVIDENCED_BY` links. Performs explicit source/date separation.
- `app.js`: Existing operational graph, local reasoning, QA, caseboards, extraction UI and API hooks.
- `v8-engine.js`: Rich sprite animator, graph-informed office reasoning, source-backed map, reliable live tile fallback, multi-URL extraction interface.
- `server.py`: Local Python API, bounded public-page extraction, optional AI provider, SQLite review store.

**Future infrastructure for a fully hosted system:** authenticated multi-user backend, durable Postgres/graph database, vetted organisation/office geocoding, permitted image-source enrichment, proper observability, queued user-approved crawls and role-scoped graph write actions. These are not already deployed.

### Testing

In the full-stack folder:

```bash
python -m unittest discover -s tests -v
node tests/ui_logic.test.cjs
```

V8 has also been browser-tested in Chromium for navigation, ULTRON scanner controls, map fallback and regional selection, graph canvas, graph integrity, office relations and workbench queries. **A remote live OSM tile retrieval could not be tested in this restricted execution environment**; the browser-side failure fallback was tested instead.
