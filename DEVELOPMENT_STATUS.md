

## R07.1 — Asset Architecture & Dedicated Asset Inspector (foundation / partial)
- [x] Audited project brief, architecture, design system, status, decisions, QA, roadmap/asset types, relationship/progress indexes, presentation, semantic zoom, Inspector, history, resources, related, search/filter, context menu and preferences.
- [x] Existing Asset metadata/profile, Asset node icon/accent/metadata row, `assetIds` relationship normalization, reverse consumer lookup, common Inspector tabs and asset-aware resource search pre-existed. R05.3 is partial (single node menu/copy actions); R06 is partial: shared Inspector/history exist, but no complete documentation module or dedicated asset IA existed.
- [x] Extended optional, backwards-compatible Asset metadata with typed acquisition/pricing/production/reuse/placeholder/lifecycle/version/source/license/technical specification fields. Target game version remains `RoadmapItem.version`.
- [x] Added index-backed asset consumer/reference/replacement/production-child helpers. No asset production records were added because the current production roadmap has no actual Asset nodes; no formal data was fabricated.
- [x] Asset Inspector uses the existing Inspector shell: Tasks/Resources labels become Production/Sources for assets; asset sources and specifications render only when recorded; existing Related and navigation/history remain shared.
- [x] Asset development brief uses the existing formatter and safely exports known asset/source/specification data only.
- [x] Added `docs/ASSET_DATA.md` source maintenance guidance.
- [x] Strict TS + production build passed. Automated suites executed in this phase: prior phase suites and canvas/brief tests; current final retest pending.
- [ ] Actual Asset node end-to-end UI and all four tabs, browser/responsive/history/deep-link/source link interactions — Pending Verification; there are no current source Asset records to demonstrate screenshots without inventing data.
- [ ] Advanced category-family schema, contextual asset related grouping/focus, favorites, Explorer, multi-platform asset search, full production pipeline, licensing review and maintenance — Deferred to future dedicated phases; not claimed implemented.
