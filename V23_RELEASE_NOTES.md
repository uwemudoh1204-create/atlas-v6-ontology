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
