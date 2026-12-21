# ATLAS V12 — MIND CORE

**Evidence-first, dark technical research workspace with a large interactive neural Mind and optional real streamed ULTRON AI.** Built from the user's sanitised ATLAS V4 ontology and the previous V11 source-backed office directory.

## What is working

- Immersive, zoomable, rotatable procedural neural field anchored to **564 public ontology objects** and **571 actual public graph links**. The additional aesthetic particles and agent lines do **not** assert extra evidence or facts.
- A separate detailed ontology view, searchable corpus with CSV export, object inspector, type filters, connection tracing and source links.
- Six interactive specialist workflow modules: **Research, Identity, Extract, Geospatial, Evidence and Synthesis**. The browser edition provides rule-based retrieval; the full-stack edition can report real retrieval/model events. These are **not** independent sentient agents.
- ULTRON chat dock. Local fallback answers are clearly labelled non-AI. With a **private Python service**, personal `OPENAI_API_KEY` and supported model, messages are sent to the OpenAI Responses API and tokens are **streamed** into the chat view. The model receives relevant ontology records, explicitly labelled outdated facts and optional source index records.
- Input any company name: local corpus lookup first, then **public Wikidata entity discovery** (internet needed), with unreviewed external records distinguished from verified local ontology data. A matching name may be ambiguous; verify the identity.
- GeoGrid with **38 source-backed office/hub city records** across several firms, accurate city-centre marker disclaimers, an offline SVG fallback, and user-initiated live OpenStreetMap tiles via Leaflet (requires network). No claim of precise coordinates or coverage of all employers.
- User-driven ingestion of pasted text without a server, source HTML extraction via local Python server, unreviewed claim previews and JSON review exports.
- Localhost Python service using Python standard library, server-side AI key handling, protected extraction URL validation and private SQLite storage. Backend includes a test for streamed AI events with a simulated provider, without incurring model costs.

## Edition A — GitHub Pages / instant launch (no Python)

1. Unzip `ATLAS_V12_GitHub_Pages.zip` into a normal folder.
2. Double-click **`index.html`**. Open **The Mind**, drag to rotate and scroll to zoom; click an entity or select an agent.
3. For your existing website, visit `https://github.com/uwemudoh1204-create/atlas-v6-ontology`, choose **Add file → Upload files**, and upload **all the extracted files and folders**, not the ZIP. Commit. GitHub Pages is already configured to publish the `main` branch `/ (root)`.
4. Verify the latest **Actions → pages build and deployment** workflow has passed, then open `https://uwemudoh1204-create.github.io/atlas-v6-ontology/`. Refresh with Ctrl+F5 if you see an older version.

This static edition has **no private AI model** or server-side crawler. It can analyse the local dataset and optionally search public Wikidata from the browser when accessible. It never contains an API key.

## Edition B — Full Stack / real conversational AI

1. Unzip `ATLAS_V12_Full_Stack.zip` into a folder on your Windows PC.
2. Install [Python](https://www.python.org/downloads/) if needed.
3. Double-click **`START_ATLAS_WINDOWS.bat`**. A terminal will open and the browser should launch `http://127.0.0.1:8765/`.
4. In the website, choose **API CONNECTION**. Local use normally connects automatically. The health indicator should show **PRIVATE API / NO MODEL KEY** if AI is not yet configured.
5. To activate the true conversational model, get an API key in your own OpenAI developer account. Keep it **private**. In a Windows Command Prompt inside the extracted folder, run:

   ```bat
   set OPENAI_API_KEY=your_private_key_here
   set OPENAI_MODEL=gpt-4.1-mini
   py server.py
   ```

   This command sets the key **only in that command window's environment**. Do not paste it into ChatGPT, GitHub, an HTML file or screenshots. Models and API usage have separate provider billing. The chosen model must be available to your API account.
6. Refresh `http://127.0.0.1:8765/`; the indicator should show **PRIVATE AI / MODEL READY**. Ask ULTRON a question. The browser renders model tokens as they arrive. Run a user-initiated TARGET lookup first if you need to identify a company absent from the local records.

For Mac/Linux, run `./START_ATLAS_MAC_LINUX.sh` from the extracted directory. There is no mandatory pip installation for this standard-library backend.

### API endpoints

| Endpoint | Operation | Availability |
|---|---|---|
| `GET /api/health` | Check key/model/service | Full stack |
| `POST /api/chat/stream` | Source-grounded OpenAI Responses streaming via SSE | Full stack with model key |
| `POST /api/mind/research` | Public entity candidate lookup | Full stack, network |
| `POST /api/extract/text` | Text extraction candidates | Full stack |
| `POST /api/extract/url` | Fetch a user-specified public HTML page | Full stack, network |
| `POST /api/extract/batch` | Up to five user-specified public URLs | Full stack, network |
| `POST /api/extract/ai` | Optional model-assisted source extraction | Full stack with model key |
| `GET/POST /api/records` | Local private SQLite research records | Full stack |

### Security and data integrity

The default server binds to **127.0.0.1**. It does not serve `.env`, SQLite, keys or private candidate records. It blocks URLs resolving to private IP ranges and uses limits on extraction sizes and user input. **Do not expose the localhost development server to the public internet unchanged.** A production deployment needs HTTPS, proper per-user authentication, a managed database, rate limiting, hardened crawler/DNS protections, usage quotas, monitoring and explicit CORS/CSRF policy.

The source snapshot has a **2026-11-07 catalogue date**. Scheme evidence is not proof of a currently open degree apprenticeship. Some user-sourced targeting indices exist in the original data and are **not** admission probabilities. City-centre map markers are research navigation aids, **not exact office positions**. Favicons are not guaranteed official company logos; external Wikidata images require identity checks.

### Code layout

- `index.html`: website UI and layout.
- `v12.css`: visual system, responsive behaviour.
- `engine.js`: source-anchored neural field and graph interaction renderer.
- `v12.js`: company research, local chat, source inspection, mapping, ingestion, AI stream client.
- `atlas-data.js` / `data/ontology_public.json`: sanitised public ontology snapshot.
- `atlas-offices.js`: source-backed historical office/hub research records.
- `assets/uk-geography.svg`: offline UK geographic outline.
- `server.py`: private local Python HTTP and AI service; `mind_service.py`: public company research helper.
- `tests/test_backend.py`: six local regression tests, including simulated SSE model stream.

### Tests

```bash
python -m unittest discover -s tests -v
```

This is **a working V12 engineering milestone**, not a Palantir-equivalent production platform. It does not yet implement a managed multi-user hosted agent system, a complete global office directory, independently verified imagery for all employers, or unattended long-running research agents. The current Mind uses a custom perspective-projected Canvas renderer, not a full WebGL scene with physics.

## Source references

- [OpenAI Responses API streaming](https://developers.openai.com/api/docs/guides/streaming-responses)
- [OpenAI Responses API function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/) — a production map-engine upgrade target, not bundled in this version.
- [OpenStreetMap attribution / tile policy](https://operations.osmfoundation.org/policies/tiles/)
- [Wikidata API](https://www.wikidata.org/wiki/Wikidata:Data_access)

**V12 / RELEASE:** 2026-12-21 · User-controlled research · Source-aware by default.
