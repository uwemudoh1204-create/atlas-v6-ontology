# ATLAS / Research Studio 11.0 — Full Python Edition

This package contains the same browser application as the GitHub Pages edition, plus a **local Python research and AI gateway**. It uses Python's standard library and an SQLite database. It does not contain API keys or confidential candidate data.

## Windows: easiest way to run

1. Extract `ATLAS_V11_Full_Stack.zip` to a normal folder.
2. Install Python from https://www.python.org/downloads/ if it is not already available.
3. Double-click **START_ATLAS_WINDOWS.bat**. A terminal starts the local server and a browser opens `http://127.0.0.1:8765/`.
4. Keep the terminal open while using ATLAS. To stop the service, close the terminal or press Ctrl+C.

For command-line users: open a terminal in the extracted directory and run `py server.py` on Windows or `python3 server.py` on macOS/Linux. The server binds to `127.0.0.1:8765` by default. No `pip install` is required.

### Optional: connect a real generative AI

Provide an OpenAI-compatible configuration **only on the private Python server side**. For example, in a Windows Command Prompt session before running `py server.py`:

```cmd
set OPENAI_API_KEY=YOUR_KEY
set OPENAI_MODEL=gpt-4.1-mini
py server.py
```

Do not copy keys into source files, public GitHub, screenshots or browser prompts. Model usage may incur separate API charges. The example model identifier may need changing to a model your API account can use. Without a key the application still supports local graph search, rules-based specialist answers, pasted-text analysis, and other offline workflows.

### What changes with the local server

- Website fetching of explicitly requested public URLs with extraction into unreviewed facts.
- Optional model-backed conversational answers and a three-role specialist analysis request when the API key is configured.
- Local SQLite records for user-reviewed source evidence.
- A `/api/health` endpoint showing service status.

### Security and production disclaimer

This edition defaults to localhost and is **not** an internet-ready authenticated multi-user deployment. To host it publicly, use a separate managed service with HTTPS, server-side secrets, strong login controls, rate limits, request logging safeguards and strict CORS; public binding is refused unless `ATLAS_ACCESS_TOKEN` is supplied, but a token alone does not make it production-safe. Do **not** upload `server.py`, your private database, local configuration or environment variables into the public GitHub Pages repository.

### How to connect a separate hosted backend from GitHub Pages

On the static site click **CONNECT API**, enter your trusted HTTPS backend URL, enter an access token if required, and select **TEST CONNECTION**. If connected, the service status changes. A localhost backend usually cannot be accessed from a public HTTPS site without additional secure configuration; for the simplest full experience, use the local Python edition.

## Visualisation and provenance

The app renders the sanitised source graph (564 public objects and 571 relationships). The GeoGrid carries 38 employer-published city references across five firms, **not guaranteed street-level locations**. Wikidata research is supplementary, unreviewed data. The corporate research snapshot dates to **7 November 2026**, not live vacancy information. Six agents are specialist modules; they are not sentient AI entities.

## Files

`server.py`, `mind_service.py`, `START_ATLAS_WINDOWS.bat`, `index.html`, `studio.css`, `studio.js`, `atlas-data.js`, `atlas-offices.js`, `data/ontology_public.json`, `assets/uk-geography.svg`, `.nojekyll`.

Version 11.0 · 21 December 2026
