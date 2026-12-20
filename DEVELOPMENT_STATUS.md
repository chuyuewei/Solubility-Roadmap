

## R07.5 — Asset Reuse, Replacement & Maintenance (partial foundation)
- [x] Extended optional strict types for consumer usage slots, family descriptor, version history, replacement records, stable migration scope/records, maintenance policies/history and deprecation notes.
- [x] Added lifecycle selectors for normalized usage, explicit current version, numeric version ordering, metric comparison, replacement traversal, stable-scope migration progress, explicit-date maintenance checks, impact traversal and read-only issues.
- [x] Added Asset-only Lifecycle Inspector tab for summary, reuse notes, family/base/variant navigation, version timeline, placeholder, replacement/migration rows, maintenance and diagnostics; Related includes capped potential impact links.
- [x] Added isolated lifecycle unit tests and typed authoring guide. No production asset nodes were added.
- [ ] Full family registry integrity/dedup diagnostics, migration conflict diagnostics, replacement-scope breadth, retirements, lifecycle summary dialog, detailed copy briefs, context menu, expansion of existing navigation tab history, validation badges in Sources/Production and comprehensive fixture coverage — Not implemented.
- [ ] R04/R07 integrated user paths in browser, narrow/mobile UI and accessibility/focus/clipboard — Pending Verification.
- [x] R07 integration audit: R04.2 currently has typed relationship index with legacy `assetIds`, `replacesId` and cycles; R04.3 Relationship Explorer is not present (per ARCHITECTURE audit); R07.1–R07.3 are partial foundations and current production data contains no Asset nodes; R07.4 provenance is recorded optional data, not external verification. No project progress/task counts intentionally changed.

## R07.4 — Asset Licensing, Provenance & Third-party Review (partial foundation)
- [x] Audited the required project documents, R07.1–R07.3 data/docs and actual source/Inspector/production/index/brief code. R07.1–R07.3 remain partial; no real Asset nodes exist in current roadmap data. Existing simple source fields and discovery/production foundations were extended compatibly.
- [x] Added optional typed provenance structures alongside the existing `asset.sources`: source roles/adoption, availability, licenses, permission states, usage scopes, components, modifications, attribution and human review records. Legacy source license fields remain displayable.
- [x] Added pure functions for explicit adopted/candidate resolution, review counts, public URL/evidence-reference safety, license/source/permission checks, dates, component reference resolution/cycle detection, scope-limited credit entries and draft attribution.
- [x] Sources Inspector now displays source distinctions, permission records, attribution, third-party review notes, component sources, modification history, issues and a Credits dialog with empty-state/copy paths. Overview/Production show compact issue summaries. Existing Production and Sources tabs remain within the shared Inspector shell.
- [x] Extended Development Brief export with recorded provenance summaries; secrets and transient UI state are omitted, and unsafe URLs are filtered.
- [x] Added source-maintenance documentation with typed fictional examples, plus unit tests. No fixtures were added to production roadmap data.
- [x] Full existing automated test suites and new provenance, production, discovery, canvas/brief suites passed; strict TypeScript/Production Build and `git diff --check` passed.
- [ ] Full app-wide global credits grouping and scope selection; cross-node component-license resolution; expanded category-specific review templates; all issue categories and diagnostic integration — Not implemented.
- [ ] Browser interaction, clipboard permissions, responsive layouts, focus restoration, existing navigation regression and real Asset UI — Pending Verification; current project data contains no Assets.
- [ ] No external license, source, author, tool, or legal statement was independently checked. All statuses remain human-entered records, not legal conclusions.
