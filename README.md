# ATLAS V6 — Ontology Intelligence OS

A zero-dependency, GitHub Pages compatible, **local-first** research intelligence web application built from the supplied **ATLAS V4 Apprenticeship Operational Ontology** snapshot.

## What has been implemented

- Employer intelligence with 516 employer research records.
- Original typed ontology data model (11 declared object types and 17 relationship contracts), 564 public entities and 571 public source relationships.
- Graph Query Lab: bounded 1–4 hop traversal by entity type, relationship type, target type and text filter; export query results.
- Graph pathfinder: shortest-path traces (up to 7 hops); source-link route visualization.
- Two proof-bearing derived rules: `EVIDENCED_BY` and `PATHWAY_IN_SECTOR`, always labelled as inferred and kept separate from source edges.
- Lineage/provenance explorer: object attributes, adjacent links, evidence URLs and evidence counts.
- Schema and data-quality audit: duplicate IDs, dangling edges, domain/range violations, missing evidence and unchecked references; downloadable audit JSON.
- Private browser-side investigation caseboards with notes, pinned ontology objects, exportable dossiers and graph visualisation.
- Original employer catalogue, graph, evidence library, application tracker, ontology studio, full-snapshot import/export.

## Preview offline

1. Unzip the files to a folder on your computer.
2. Double-click `index.html` to open in Edge or Chrome. No Python, Node.js or subscription required.
3. Browse **Graph Query Lab**, **Lineage & Pathfinder**, **Investigation Boards**, and **Schema & Quality**.

## Publish using GitHub Pages

GitHub stores the **code**; GitHub Pages hosts the **static website**. Neither provides a cross-device database for your private case notes.

1. Sign in to https://github.com and create a new **public** repository, e.g. `atlas-career-intelligence`. Do **not** publish the private original V4 `.json` file.
2. Unzip this ZIP, then upload **all files and the `.github/workflows/pages.yml` folder** to the root of your repository. Alternatively use GitHub Desktop to commit and push the folder.
3. On GitHub open **Settings → Pages → Build and deployment → Source → GitHub Actions**.
4. In **Actions**, confirm the **Deploy ATLAS to GitHub Pages** workflow ran successfully. If necessary choose **Run workflow**.
5. GitHub will show a website address of the form `https://YOUR-USERNAME.github.io/atlas-career-intelligence/` (an example, not an actual deployed website).

Every push to `main` triggers the Pages workflow. GitHub connection to ChatGPT is optional for manually uploading, but required before ChatGPT can push files into your repositories.

Official guidance: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## Data security and honesty

- The public build intentionally removes the **7 private Candidate, Contact and Placement entities** from the original user-provided V4 JSON. The raw source JSON is *not* included here.
- Everything in the shipped web app is client-side JavaScript. **GitHub Pages serves files publicly**; it is not an authenticated enterprise ontology platform.
- Caseboard notes, your application tracker, user-created ontology objects and imported private data are stored in your own browser's `localStorage`. They do **not** synchronise across computers or users. Use Export for backups.
- You can privately import the full V4 JSON from Studio into a browser, but **never upload imported private exports or private case files to a public repository**.
- The original research catalogue is dated **7 November 2026**, is not live vacancy data, and employer-related evidence references are not automatically verified as active. An employer programme does not prove an open job.
- Fit percentages are **heuristic indices and not admission probabilities**. Derived relationships have proof chains but are not independently verified source facts.
- The query engine is intentionally bounded and browser-only. For real multi-user use, a secure back-end, a graph/relational database, authentication, audit logging, row-level authorisation and data update pipelines are still required.
- The interface continues the V5 navy/cyan/blue/violet visual tokens with `Inter` / system sans fallback and monospace technical labels. The original V3 source HTML was unavailable for exact design-token extraction.

## Repository structure

```
index.html                 Main ATLAS web app and safe public ontology snapshot
atlas-advanced.js          Typed traversal, lineage, inference, audit and caseboard engine
atlas-advanced.css         Responsive investigation-interface styling
.github/workflows/pages.yml  Auto-deploy on commit to main
.nojekyll                 Disable default Jekyll processing
.gitignore                Protect local personal backup files from accidental commits
README.md                 Setup, security and architecture notes
```

## Full platform expansion

A truly hosted multi-device ATLAS platform requires managed database (e.g. PostgreSQL or a graph database), login/OAuth, authorization, secure server-side storage, backups, migrations, collaborative operations, and reliable vacancy-source integrations. This static GitHub Pages edition provides the **functional front-end and local ontology engine**, not those cloud services.
