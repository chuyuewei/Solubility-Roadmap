# Project Health (R09.3, partial implementation)

## Purpose and data flow

Read-only checks over TypeScript source data; no backend, online edits, remote URL scans, legal certification, Roblox Studio inspection, or release gate. Current flow is authored stages/milestones → bounded raw structural preflight → existing Roadmap Index, Relationship Index, R09.1 Work/Milestone selectors and R09.2 Readiness analysis → stable normalized issues → UI filtering/report. The preflight runs in the health analysis before the UI renders, but the existing Roadmap Index is also constructed at module load; the index is defensive for duplicate IDs and object cycles, and retains first ID occurrence. Thus preflight does not yet protect every importer from arbitrary malformed runtime JS data before index construction.

## Types, severity, coverage, identity

`src/lib/project-health.ts` defines `HealthIssue`, `HealthRule`, category/severity/coverage unions, registry, preflight, adapter, sorting, and Markdown formatting. IDs derive from code, primary node/record, and stable evidence; no clock or list index. Error is an objective invalid reference/configuration; Warning means a configured risk/inconsistency (currently no warning rules are active); Information is redundant Required authoring. Coverage states are Passed, Issues Found, Not Applicable, Not Evaluated. Implemented categories: Roadmap Structure, Dependencies, Milestones, Asset References. The remaining registry categories are explicitly Not Evaluated, not passed.

## Implemented rules

- `STR_DUPLICATE_ID` Error: all observed structural paths retained.
- `STR_INVALID_NODE` / `STR_INVALID_CHILDREN` Error: missing ID/title/status and malformed child structure.
- `STR_CIRCULAR_OBJECT` Error: object graph loop.
- `CFG_CURRENT_STAGE_INVALID` Error: current stage absent or wrong type.
- `DEP_REQUIRED_TARGET_MISSING`, `DEP_REQUIRED_SELF`, `DEP_REQUIRED_CYCLE`, `DEP_REQUIRED_DUPLICATE`, `DEP_REQUIRED_AMBIGUOUS`, `DEP_REQUIRED_INVALID_TARGET`: adapted from R09.2; Recommended/Related are not gates.
- `MILESTONE_SCOPE_TARGET_INVALID` Error: configured unresolved R09.1 scope target.
- `ASSET_REFERENCE_INVALID` Error: canonical relationship index invalid Asset relation.
- R07 Asset Production diagnostics: invalid phase/task configuration, using `productionSummary`.
- R07.4 Provenance checks: source/license/component/review/attribution records, using `collectProjectProvenanceIssues`; severity and record identity adapted.
- R07.5 Lifecycle checks: version/replacement/maintenance diagnostics, using `collectAssetLifecycleIssues`.
- R07.3 Technical metric invalid configuration and recorded budget exceedance, using `validateMetric`; no live game measurement.
- `RESOURCE_URL_INVALID` Warning: static public HTTP(S), credential and sensitive-query validation using the existing safe URL helper. No network requests.

The registry also records parent progress consistency and explicit documentation policy as Not Evaluated. Some adapted R07 categories are partial and do not cover every policy requested in R09.3; “Passed” means no issue in the implemented adapter for applicable records, not global verification. No category is passed when its adapter is missing.

## Deduplication and impact

Issues deduplicate by deterministic issue ID. Missing references from different owners remain distinct. Cycle adapter coalesces identical sorted member sets. `affectedNodeIds` counts unique known IDs; an asset reference is a recorded relation, not proof of actual integration. Full impact graph summaries, issue-by-node indices, and SCC grouping across multiple overlapping cycles remain incomplete.

## UI and navigation

The existing Project Overview Dialog has a Project Health tab, severity/category overview, searchable and filterable issue list, expandable details, source field locations, and Copy Issue / Copy filtered or full Markdown report. Navigation opens a real primary roadmap node where unambiguous; missing targets are not navigated. Deep navigation to real Inspector section/record and restoration of Issue Center filters/history are not implemented. Clipboard failure is surfaced; manual copy fallback is not yet an interactive text selection panel.

## Data authors

Main sources: `src/types/roadmap.ts`, project config `src/config/project.ts`, stages `src/data/stages/`, combined roadmap `src/data/roadmap.ts`, milestones `src/data/milestones/`, asset records are represented in roadmap data/type metadata, examples under `src/data/examples/`. `docs/DATA_VALIDATION.md` provides the current authoring map. No Health/Documentation policy configuration exists yet.

## Limits

No license validity, remote link availability, external content, actual integration, actual performance, or release readiness is verified. Maintenance dates are not analyzed; no evaluation date policy is configured. Asset production and milestone approval consistency rules are not implemented. Browser/accessibility matrix is pending. This is a partial R09.3 implementation, not a certification.
