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
