# ATLAS V12.3 — ULTRON Dialogue

## What this update fixes

In V12.2, the conversation was trapped in a narrow right column and the message composer disappeared when you switched to Geospatial, Corpus or Ingest. V12.3 makes ULTRON **visible, typable and persistent** throughout the workbench.

- **Visible conversation:** a wider inspector with 14 px readable messages and a proper chat interface.
- **Persistent input:** the textarea remains in the right-hand conversation panel on every workspace, including the map.
- **One-click full chat:** **ULTRON CHAT** in the top bar opens the conversation and expands it. **EXPAND / COMPACT** controls its width. On mobile the chat opens automatically; use the panel hide button to see the map.
- **Keyboard:** click the large message field, type, **Enter** to send, **Shift+Enter** for a new line. **Ctrl+K** focuses the composer. **Ctrl+/** opens expanded chat.
- **Conversation controls:** Send, Stop during a streamed model reply, New conversation, and Export conversation (.txt). Messages are restored from **sessionStorage within the same browser tab/session**; they are not published to GitHub.
- **Depth settings:** **Quick, Balanced, Deep Analysis**. For reasoning-capable models the backend sends a reasoning-effort setting; for other models it uses answer-length/depth instructions. Deep mode may use more tokens and cost more. The activity timer reports actual elapsed response time, not a fabricated thought process.
- **Clear connected-mode status:** without a model key the app uses local research data only. It does not invent answers to arbitrary general questions.
- **Preserved features:** ontology Mind, employer research, source inspection, GeoGrid with source-aware office media, and optional Google Places photo integration.

## Run the public website edition

Unzip and open `index.html` in your browser. For a stable local test, use a simple web server (Python: `py -m http.server 8000`) and open `http://localhost:8000`.

To update your already configured GitHub Pages repo, upload **the individual extracted contents**, not the ZIP. Replace `index.html`, `v12.js`, `v12.css`, etc. **Also upload the TWO NEW files `ultron-dialogue.css` and `ultron-dialogue.js`.** Commit the changes and wait for a successful GitHub Pages deployment. Your existing public website URL remains unchanged.

GitHub Pages runs the frontend, **not** the private model server. Without that server and an API key, you can type and query the local ontology but cannot get open-ended generative AI responses.

## Activate real ULTRON AI (full-stack edition)

1. Download **Full AI Edition** and extract it to a private folder (not a public repo).
2. Install Python 3.11 or later if necessary.
3. Get an API key from [OpenAI Platform](https://platform.openai.com/api-keys). API costs are separate from ChatGPT subscription costs.
4. Open **Command Prompt in the extracted folder** and run:

   ```bat
   set OPENAI_API_KEY=your_private_key_here
   set OPENAI_MODEL=gpt-4.1-mini
   py server.py
   ```

   The server launches `http://127.0.0.1:8765/` locally. If `py` isn't recognised, try `python server.py`.

5. Click **API CONNECTION** in the interface, confirm `http://127.0.0.1:8765`, and click **TEST CONNECTION**. The status should switch to **PRIVATE AI / MODEL READY**. Your private API key stays on your computer; **never** put it in a GitHub repository or the public HTML.
6. Ask a general question. You should now receive a streamed response from a real model. **Response depth** works as explained above. More advanced models can require different model identifiers and provider availability.

If you want the public GitHub-hosted site to access real AI from anywhere, deploy the private server behind authentication and HTTPS (plus CORS restrictions, rate limits and cost limits). Do **not** expose an unauthenticated API endpoint or your API key in frontend JavaScript.

## Honest limits

- No API credentials are included. We verified the streaming interface **with a simulated provider response** and 11 backend tests; we have **not** used a real paid model account from this environment.
- Google Maps photos likewise require a correctly restricted Google Maps key and available verified business listing. V12.3 preserves the V12.2 media controls but doesn't guarantee office photographs for every company.
- The six visual agent modules coordinate research workflows and do not represent independent conscious systems.
- Source links and snapshots are not necessarily up-to-date employment opportunities. Verify before acting.

## Source structure

- `index.html` — accessible workbench and conversation layout
- `v12.css`, `ultron-dialogue.css` — base and chat visual styles
- `v12.js`, `ultron-dialogue.js` — ontology actions and chat controls
- `engine.js`, `atlas-data.js`, `atlas-offices.js` — canvas projection, public research graph and office directory
- `server.py`, `mind_service.py` — private HTTP API, source retrieval and real model streaming (full edition only)
- `data/ontology_public.json` — sanitised ontology; no private candidate/contact records
