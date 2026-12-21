# ATLAS V10 — THE MIND / ULTRON Intelligence OS

**21 December 2026 · GitHub Pages front end + optional private Python research server**

ATLAS V10 is a dark, interactive, space-themed, evidence-aware company-intelligence workbench built on the preceding ATLAS ontology. The design is original and uses the user's Mind Corpus references as *interaction* inspiration: clustered nodes, time-related research, linked evidence and multiple selectable agents. It does not replicate the proprietary software in those examples, and the software does not constitute an autonomous or conscious intelligence.

## Start in the browser (fastest)

1. Extract `ATLAS_V10_GitHub_Pages.zip`.
2. Open `index.html` (works best when served by GitHub Pages or a local HTTP server). Or upload **the extracted individual files** to the **root** of your existing `atlas-v6-ontology` GitHub repository, replacing matching names, then commit.
3. In GitHub **Settings → Pages** keep **Deploy from a branch**, branch **main**, folder **/(root)**. Check the new run under **Actions** for a green check. Open `https://uwemudoh1204-create.github.io/atlas-v6-ontology/` after deployment.
4. Open **The Mind / Agent Network** in the sidebar, enter a company such as `Nvidia`, `Arcadis`, `Mace Group` or `Deloitte`, and choose **Deploy agents**.
5. Select **Discovery**, **Identity**, **Geospatial**, **Ontology**, **Evidence** or **Synthesis**. Ask each agent a question in the right-hand panel. Export a source-attributed JSON dossier.
6. Open **Neural Field / Cosmos** to explore 622 ontology objects, **GeoGrid** for the office map, or **Extraction Lab** for source text analysis.

## What works now

| Feature | Public GitHub Pages | Python service (optional) |
|---|---|---|
| Interactive six-specialist neural-agent mind, moving nodes, agent questions, live stage feed | Yes | Yes |
| Company search outside the original catalogue | User-triggered Wikidata public API lookup, when reachable | Wikidata API; optional Brave Search using server-side `BRAVE_SEARCH_API_KEY` |
| Facts and source links | Secondary/public-index entity descriptions, website, industry, HQ place, country, inception, Wikimedia logo when listed | The same, plus optional web search snippets, user-initiated source-page extraction |
| Agent replies | Rule-based questions about retrieved facts, not a generative language model | Optional OpenAI Responses API with server-side `OPENAI_API_KEY` |
| Baseline ontology | Original 564 public objects and 571 source links plus sourced office extensions, totalling 622 objects and 685 links | Same, plus private review-record storage |
| Time-aware neural graph, ontology tracing, company catalogue | Yes | Yes |
| Office map | Genuine UK geographic fallback and optional OpenStreetMap map tiles, with sourced city-level office/hub references | Same |
| Website URL extraction | No arbitrary site fetching from GitHub Pages; paste text mode available | Public URL and up to five URL batch extraction, source review workflow |
| Saved intelligence dossiers | Browser local storage, export | SQLite review records through the local API |

**Evidence safeguards:** External Wikidata fields are index data, not necessarily company-verified. Similar-name matches are labelled ambiguous. Retrieved entity coordinates are *not verified office pins*. An unknown company does not automatically become a trusted ontology object. Existing catalogue research was last recorded **7 Nov 2026**; this is not live vacancy data. User review is required before accepting new facts.

## Run the full Python edition on Windows

1. Extract `ATLAS_V10_Full_Stack.zip`.
2. Double-click `START_ATLAS_WINDOWS.bat`. It runs Python's standard-library HTTP server at `http://127.0.0.1:8765/` (Python must be installed).
3. Open that address in a browser. Choose **Systems / Connect** if a same-origin server connection isn't detected.
4. Use **The Mind** to query companies; **Extraction Lab** to inspect explicitly supplied public URLs. Choose **Review** before saving any extracted fact.
5. **Optional:** if you have your own OpenAI API account, set `OPENAI_API_KEY` as an environment variable before launching Python. The API incurs separate charges. You can also set `BRAVE_SEARCH_API_KEY` for optional broader search and `OPENAI_MODEL` for model selection.
6. Never upload `atlas_private.sqlite3`, credentials, personal applications or raw private data to public GitHub.

Example for a Windows Command Prompt session, with a key set *only in the running session* (do not paste real keys into public screenshots):

```bat
set OPENAI_API_KEY=YOUR_PRIVATE_KEY
py server.py
```

## Architecture and accurate limitations

- `mind-network.js` / `mind-network.css`: six independently selectable specialist interfaces; sequential, user-initiated data-reading steps; animated agent topology; evidence and browser-local dossiers. They are not six separately trained LLMs by default.
- `mind_service.py`: Python public-entity discovery with optional server-side web-search token.
- `neural-field.js` / `neural-field.css`: existing graph field, search, edge exploration, time/chronicle controls and provenance inspector.
- `app.js`, `v8-engine.js`: employer graph, ULTRON animated avatar, office map, extraction and caseboard.
- `server.py`: local HTTP/AI/extraction API and SQLite. Private by default, not production-hardened.
- `atlas-data.js` / `data/ontology_public.json`: public sanitized ontology. No original Candidate, Contact or Placement nodes.
- `atlas-offices.js`: separately sourced regional office directory. City-centre markers must not be interpreted as precise office addresses.

### Hosting boundaries

GitHub Pages hosts static assets; it cannot run Python or protect your API key. Public Wikidata lookups require the visitor's browser to reach Wikidata and may fail due to connectivity, CORS or rate limits. OpenStreetMap tiles are a third-party service and may not load: GeoGrid retains a bundled UK map fallback. For a production online backend you still need managed HTTPS hosting, authentication, hardened CORS, rate limiting, persistence and permission-controlled write APIs. An optional hosting service can deploy the backend only after you connect and authorise it.

The neural visualisation shows an interactive orchestration model, **not mind-reading or sentience**. Agent responses in browser-only mode use actual fields and explicit deterministic rules. Generative AI is available only through a configured private service.

## Basic checks

```bash
node --check mind-network.js
node --check neural-field.js
python -m py_compile server.py mind_service.py
```

Check files `index.html`, `styles.css`, `mind-network.css`, `mind-network.js` and the other dependent JS/CSS assets are all in the published repository root. Upload **contents**, not the ZIP.
