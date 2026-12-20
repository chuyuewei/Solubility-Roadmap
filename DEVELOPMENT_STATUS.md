

## R08.3 — Navigation, History & Deep Links (partial foundation; verification below)
- [x] Added reusable typed navigation targets/history primitives, canonical/legacy hash parsing with malformed parameter rejection, legal tab vocabulary, bounded 40-entry branch-aware history and consecutive-context deduplication.
- [x] Replaced the prior Inspector-only 100-entry ID stack with bounded application history and URL coordination; exposed accessible Header Back/Forward controls; preserved legacy `#node=` links and existing node-only Inspector copy link.
- [x] Added navigation unit coverage and `docs/NAVIGATION.md`; no additional dependency or business data changes.
- [ ] Full R08.3 acceptance is incomplete: snapshots are not captured/restored across viewport, expansion, filter session, Focus/Explorer or Inspector scroll/section; deep-link tabs are parsed but not yet applied to Inspector; browser and app history cursors are not fully unified; no stable section/record targets exist in current UI, and no Explorer centering history integration was confirmed. Recents remain existing IDs-only preference and are still updated by selected-node effect.
- [ ] Browser Back/Forward, refresh, actual UI, responsive/accessibility and screen-reader verification — Pending Verification. See `docs/NAVIGATION.md` for exact supported behavior and limits.
- [x] Build and all registered automated test suites passed; details in delivery summary.

## R08.2 — Advanced Filtering & Presets (partial implementation; verification below)
- [x] Replaced the prior status/type/priority/stage/version-only filter object with strict `FilterState` conditions using the R08.1 qualifier type, shared matcher, OR-key registry and explicit conversion API. Draft edits are isolated until Apply; facets preview counts.
- [x] Added filters for registered node type/status/priority/stage/target game version; asset category/acquisition/production method/lifecycle/family/current asset version/license predicates; typed ID/dependency/uses/related references; relationship-presence predicates. Options derive from real project enums/data where applicable; explicit Unassigned values are supported for appropriate metadata.
- [x] Added presets, negatives/exclusions, scoped Focus filtering, active condition chips/removal, no-match feedback, structured-search “Show on roadmap as filters”, unique Match vs Context projection and first-entry work-view snapshot/restoration (expansion, stages-only, selection, active node, Inspector tab and viewport).
- [x] Context projection reuses existing recursive layout; real ancestors only are retained, root is excluded from match counts, unrelated descendants/relationship targets are not added. Global project progress remains source-wide.
- [x] Added isolated tests for OR/AND, missing priority, facets, negatives, contexts/presets and search/filter ID parity.
- [ ] Broad R08.2 remains incomplete: no 500/1k/2k filter/facet benchmark; complete licensing obligations/third-party review, technical-metric diagnostics, migration/maintenance-state fields, favorites, readiness/waiting, precise stage unassigned, usage-state and milestone-scope fields are not exposed. No dedicated hidden-match count/Revealing all action, all camera interactions, branch-manual-collapse counters or full session restoration in Focus transitions. Asset data is sparse; 15 current nodes have `type: asset`, but most have little or no structured R07 metadata.
- [ ] Browser/IME/accessibility/responsive/interaction verification — Pending Verification. Lint script is not configured.

## R08.1 — Advanced Global Search Engine (implemented foundation)
- [x] Audited current docs, search dialog/index, keyboard shortcut, Roadmap/relationship/asset metadata and R07 authoring docs. Reused existing Header/Ctrl+K/Radix Dialog/recent results/category navigation/paging; replaced the minimal title/body matcher with field-labelled static search documents, typed local query parsing and exact-first ranking.
- [x] Added NFKC/lowercase/dash/whitespace normalization, Chinese substring matching, explicit `searchAliases`, phrase/AND/negative parsing, structured filters, actual-data suggestions, result field labels and node→Inspector-tab targets.
- [x] Added tests against real Roadmap data and pure parser fixtures. No external request, search persistence, extra dependency, or production data was added.
- [ ] R08.1 full scope remains incomplete: there is no fuzzy search, standalone resource result identity, resource/record subsection navigation or scrolling, full cursor-aware keyboard autocomplete/IME browser validation, Favorites data/API, current-view mode, broad long-text/field fixture coverage, or 500/1k/2k realistic performance measurement. Existing active filter/focus navigation behavior has not been browser verified in this pass.
- [ ] Browser/responsive verification — Pending Verification. Lint script is not configured.

## R07.5 — Asset Reuse, Replacement & Maintenance (partial foundation)
- [x] Extended optional strict types for consumer usage slots, family descriptor, version history, replacement records, stable migration scope/records, maintenance policies/history and deprecation notes.
- [x] Added lifecycle selectors for normalized usage, explicit current version, numeric version ordering, metric comparison, replacement traversal, stable-scope migration progress, explicit-date maintenance checks, impact traversal and read-only issues.
- [x] Added Asset-only Lifecycle Inspector tab for summary, reuse notes, family/base/variant navigation, version timeline, placeholder, replacement/migration rows, maintenance and diagnostics; Related includes capped potential impact links.
- [x] Added isolated lifecycle unit tests and typed authoring guide. No production asset nodes were added.
- [ ] Full family registry integrity/dedup diagnostics, migration conflict diagnostics, replacement-scope breadth, retirements, lifecycle summary dialog, detailed copy briefs, context menu, expansion of existing navigation tab history, validation badges in Sources/Production and comprehensive fixture coverage — Not implemented.
- [ ] R04/R07 integrated user paths in browser, narrow/mobile UI and accessibility/focus/clipboard — Pending Verification.
- [x] R07 integration audit: R04.2 currently has typed relationship index with legacy `assetIds`, `replacesId` and cycles; R04.3 Relationship Explorer is not present (per ARCHITECTURE audit); R07.1–R07.3 are partial foundations and current source contains 15 `type: asset` nodes, with sparse structured R07 metadata; R07.4 provenance is recorded optional data, not external verification. No project progress/task counts intentionally changed.

## R07.4 — Asset Licensing, Provenance & Third-party Review (partial foundation)
- [x] Audited the required project documents, R07.1–R07.3 data/docs and actual source/Inspector/production/index/brief code. R07.1–R07.3 remain partial; 15 `type: asset` nodes exist, while dedicated R07 provenance/lifecycle records are sparse. Existing simple source fields and discovery/production foundations were extended compatibly.
- [x] Added optional typed provenance structures alongside the existing `asset.sources`: source roles/adoption, availability, licenses, permission states, usage scopes, components, modifications, attribution and human review records. Legacy source license fields remain displayable.
- [x] Added pure functions for explicit adopted/candidate resolution, review counts, public URL/evidence-reference safety, license/source/permission checks, dates, component reference resolution/cycle detection, scope-limited credit entries and draft attribution.
- [x] Sources Inspector now displays source distinctions, permission records, attribution, third-party review notes, component sources, modification history, issues and a Credits dialog with empty-state/copy paths. Overview/Production show compact issue summaries. Existing Production and Sources tabs remain within the shared Inspector shell.
- [x] Extended Development Brief export with recorded provenance summaries; secrets and transient UI state are omitted, and unsafe URLs are filtered.
- [x] Added source-maintenance documentation with typed fictional examples, plus unit tests. No fixtures were added to production roadmap data.
- [x] Full existing automated test suites and new provenance, production, discovery, canvas/brief suites passed; strict TypeScript/Production Build and `git diff --check` passed.
- [ ] Full app-wide global credits grouping and scope selection; cross-node component-license resolution; expanded category-specific review templates; all issue categories and diagnostic integration — Not implemented.
- [ ] Browser interaction, clipboard permissions, responsive layouts, focus restoration, existing navigation regression and real Asset UI — Pending Verification; current project has 15 Asset-typed nodes, but the full R07 Assets schema is sparsely populated.
- [ ] No external license, source, author, tool, or legal statement was independently checked. All statuses remain human-entered records, not legal conclusions.
