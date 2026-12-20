# Decisions Log

Record material decisions with date, context, chosen direction, rationale and alternatives. This is a living record; do not silently turn undecided game choices into product facts.

## D-001 — Static, source-controlled roadmap
- Date: carried forward from product brief
- Decision: roadmap content/status/dependency truth belongs in TypeScript source and is deployed as a static site.
- Rationale: Git review/history and straightforward Netlify deployment; no backend requirement.
- Alternatives rejected: database, online editor, client-side authoritative task state.
- Consequence: browser is a read-only viewer. Local storage is limited to view preferences/recent history.

## D-002 — Single-project workspace, not SaaS
- Decision: focus the application on Solubility only; no auth, user accounts, collaboration, admin, subscription, AI chat/API or generic project management.
- Rationale: personal development tool and explicit scope.

## D-003 — React Flow for canvas
- Date: existing implementation
- Decision: use `@xyflow/react` for viewport, node/edge rendering and minimap, with a custom computed layout.
- Rationale: mature pan/zoom/node graph primitives while retaining source-controlled, non-editable structure.
- Alternatives: long list / hand-built canvas; these do not meet the navigable graph requirement as directly.
- Consequence: disable graph editing gestures; data/layout stay outside React Flow interaction persistence.

## D-004 — Modular TypeScript data by stage
- Date: existing implementation
- Decision: stage modules feed a shared roadmap assembler and index.
- Rationale: scale content without a monolithic file and preserve stable IDs.

## D-005 — UI state may persist; roadmap state may not
- Decision: LocalStorage is permitted only for user-interface preferences and recents, never canonical task status/content.
- Rationale: source control remains authoritative and reviewable.

## D-006 — Noindex is not access control
- Decision: use noindex/nofollow headers/meta only as a search indexing hint; never describe the deployed site as private based on this.
- Rationale: static hosting normally serves public assets to anyone with the URL.

## D-007 — Keep current roadmap content provisional
- Date: 2026-12-20
- Decision: existing stage/milestone data is not considered approved formal game roadmap content. Keep decisions such as avatar rig, camera, devices, capacity, departments, entities, economy, monetization, budget and schedule open until the owner decides.
- Rationale: product brief explicitly defers formal roadmap and lists unresolved facts; the working tree nevertheless already contains detailed draft items.
- Alternatives: treating every existing stage record as final; rejected because it would falsely imply approval.

## D-008 — Dependency links do not imply serial stage gates
- Decision: stage sequence is a navigation/organizational spine; only explicit dependency IDs block work.
- Rationale: independent research, placeholder assets, UI, documentation and testing can run in parallel.

## D-009 — Use current declared stack before adding dependencies
- Date: 2026-12-20
- Decision: no new dependency was added during Phase 00 or Phase 01. Existing dependencies already include React, TypeScript, Vite, Tailwind 4, Radix packages, `@xyflow/react`, Lucide, Geist and local shadcn-style primitives.
- Rationale: current stack covers the project foundation; avoid unnecessary dependency growth.

## D-010 — Preserve compatible installed versions
- Date: 2026-12-20
- Decision: retain the installed React 19, Vite 6, Tailwind 4 and `@xyflow/react` 12 versions rather than upgrading during foundation setup. Use the `@xyflow/react` package/API, not legacy `reactflow` imports.
- Rationale: the existing application imports the v12 package and builds with it; no compatibility reason for an upgrade was found.

## D-011 — Type-check application and Vite configuration
- Date: 2026-12-20
- Decision: `npm run build` runs strict TypeScript checks for both `tsconfig.app.json` and `tsconfig.node.json` before Vite production bundling.
- Rationale: checking only browser code could leave Vite config errors unnoticed; no check is skipped.

## D-012 — Restrict preview host allow-list
- Date: 2026-12-20
- Decision: Vite binds to `0.0.0.0` for the hosted preview but allows the `.e2b.app` suffix rather than arbitrary hostnames.
- Rationale: satisfy Arena preview host routing while avoiding Vite's `allowedHosts: true` broad host acceptance.

## D-013 — Semantic CSS variables are the visual source of truth
- Date: 2026-12-20
- Decision: define color, type, spacing, radius, motion, elevation and layer tokens in `src/index.css`; map semantic colors/fonts into Tailwind 4 with `@theme inline`; feature CSS should consume variables rather than declare local hex colors.
- Rationale: keep UI cohesive across the long-lived workspace, make tuning auditable and prevent gradual palette drift.
- Alternatives: retain per-component hardcoded colors; rejected due to inconsistent existing near-duplicate dark values.

## D-014 — Development-only design specimen
- Date: 2026-12-20
- Decision: expose Design System Preview only when Vite is in development and `?design-system-preview=1` is present. Load it dynamically and remove it from production output.
- Rationale: let developers review tokens/primitives without making it product navigation or a landing page.

## D-015 — Build base primitives only when useful
- Date: 2026-12-20
- Decision: implement token-backed Button, Input/SearchInput, Badge/Status/Priority, Separator, Progress, EmptyState, KeyboardShortcut, Dialog and reuse existing Radix Tooltip wrappers. Defer Popover, dropdown menu, standalone Tabs, Select, Scroll Area and Collapsible until a concrete feature needs them.
- Rationale: support real workspace/preview needs without adding unused dependencies or abstractions.

## D-016 — Workspace shell reuses Phase 02 system and existing modules
- Date: 2026-12-20
- Decision: Phase 03 keeps the existing layout, React Flow canvas and Inspector foundation, changing only scoped navigation/shortcut/status labeling and responsive details. No new dependency or visual system.
- Rationale: preserve working behavior and avoid introducing a second application shell or premature roadmap details.

## D-017 — Honest workspace status labels
- Date: 2026-12-20
- Decision: show only counts derived from the indexed source and current view; “Read only” is explicitly a lack of online editing, never access control. Existing source-derived progress is not a claim of approved roadmap completeness.

## D-0xx — Normalize business relationships from one-way source declarations
- Date: 2026-12-20
- Decision: keep structural `children` separate from logical relationship fields; derive reverse lookups from each one-way declaration in a shared in-memory index.
- Semantics: only `dependencies` is hard required and influences derived Waiting readiness. Recommended dependencies, asset references, integrations, related links, milestone scope, and replacement are independent relationship types; integrations/related links are undirected. Asset references do not block readiness. Replacement direction is original asset to its replacement.
- Rationale: preserve existing data and stable IDs, avoid duplicated reverse declarations, and keep display filtering from mutating business truth.
- Consequence: index diagnostics retain invalid references; canvas only draws relations whose endpoints are in the current structural layout. No online editing or database is introduced.
- Follow-up: add robust route collision avoidance and interactive relationship exploration only in explicitly scoped later work.

## D-0xx — Shell keeps viewed and configured stage separate
- Date: 2026-12-20
- Decision: the sidebar's current-stage dot follows `projectConfig.currentStageId`; its viewed-stage highlight follows the active node's indexed section. Browsing/searching a different stage never mutates project configuration.
- Rationale: navigation context is not project lifecycle state.
- Consequence: overview progress remains computed over unique task leaves across source roadmap data; local focus/filter/expansion does not change the summary.

## D-0xy — Responsive status bar hides detail by priority
- Decision: keep the one-line status strip and progressively hide low-priority stage/milestone/node/shown counters at narrower widths; preserve task progress/read-only context in compact layouts.
- Rationale: avoid wrapping or horizontal overflow in short/narrow workspaces.
- Consequence: actual breakpoint behavior still requires browser viewport verification.

## D-012 — Asset provenance and license records are explicit human-maintained facts
- Date: 2026-12-20
- Decision: Keep sources, licenses, permissions, attribution, components and reviews as source-controlled optional Asset metadata. A source must be explicitly adopted; candidates are not actual use. Component rights remain separate even when a parent asset is internally created.
- Rationale: Platform, price, acquisition or production completion cannot establish rights. Unknown data must stay unknown, and a static frontend cannot inspect external terms or private evidence.
- Consequences: License verification and permission matrix are independent. Credits use explicit usage scope and adopted-source records; no review state changes Roadmap task status or progress. Sensitive evidence is retained outside frontend data. No automatic legal conclusions are presented.

## D-014 — Global search is local, field-aware and source-derived
- Date: 2026-12-20
- Decision: Build a single derived search document per Roadmap node from explicit allowlisted fields. Keep normalized and original text, field labels and Inspector-tab targets. Do not stringify node objects or persist/transmit queries.
- Decision: Keep external asset discovery separate from local Roadmap search. Prefer exact IDs and titles; plain terms use AND, explicit filters use typed source data, and unknown syntax must not broaden to all nodes.
- Consequence: Bilingual terms are supported through Unicode normalization, Chinese substring matching and explicitly authored aliases; no remote translation, fuzzy matching, privacy-sensitive evidence indexing or legal conclusions. Search navigation uses the existing reveal path; section-level targeting remains future work.

## D-013 — Asset identity, reuse and lifecycle relations remain separate facts
- Date: 2026-12-20
- Decision: Keep one stable Roadmap Asset node; derive consumers from their references. Reusability is intent, not usage. Family/variant organization never alters structural hierarchy. Asset version history is separate from cross-asset replacement.
- Decision: Replacement intent and consumer migration are independent. Migration progress uses an explicit stable source-controlled scope, and only explicitly validated items count as validated. No inferred scope means no percentage.
- Decision: Impact is potential impact, not confirmed failure. Diagnostics and maintenance suggestions are read-only. Archived means historical record retention, not proof of safe deletion from a Roblox project.
- Consequences: No business state in localStorage, no automatic task generation, reference mutation, license approval or status changes. Missing records remain missing/unknown.

## D-015 — Advanced filters share structured search predicates
- Date: 2026-12-20
- Decision: represent temporary filters as typed `{key,value,negative}` conditions using R08.1's qualifier keys and node predicate; categorical multi-values use OR, different keys use AND, independent `is:`/`has:` predicates remain AND.
- Decision: preview/facet/projection are derived from source RoadmapItems and relationship indexes only. Preserve real ancestors as context without cloning/mutating nodes. Capture one pre-filter UI snapshot and do not replace it on subsequent Apply operations.
- Consequence: incomplete R07 diagnostics remain unavailable as facets rather than guessed. Full restoration/camera/browser testing and large-data performance remain tracked as pending verification; no business-data persistence or additional runtime dependency.

## D-008 — R09.1 unique deliverable semantics and explicit milestone scopes
- Date: 2026-12-20
- Decision: progress counts stable-ID terminal work items, not all Roadmap records. Legacy terminal Task nodes are deliverables; other terminal types require explicit `workKind`. Structural ownership defines project work; relationships never duplicate tasks.
- Decision: recurring and informational work are explicit exclusions from one-time delivery. A milestone's existing `scopeIds` remain its only scope source. Default dynamic scope follows container descendants; fixed scope lists explicit terminal work IDs.
- Decision: computed scope completion is independent from authored Roadmap Status and optional approval state. Missing scope/approval is never inferred as zero/complete/pending/approved business state.
- Rationale: preserve current data compatibility, avoid double counting and keep source control authoritative. No formal milestone scopes or work classification changes were added to production roadmap data.

## D-016 — Readiness remains a pure derived view over the existing work and relationship sources
- Date: 2026-12-20
- Decision: Preserve `RoadmapItem.dependencies` as the only hard Required dependency source; Recommended, related, integration, asset references, structural ownership and milestone membership do not become blockers. Readiness uses R09.1 actionable unique work IDs and keeps authored status unchanged.
- Decision: Aggregate prerequisite completion is evaluated from its non-empty unique actionable structural leaves. Empty/unsupported targets and invalid dependencies do not silently pass. Dependency inheritance and parent execution propagation require explicit `dependencyScope: "descendants"` / `executionPolicy: "descendants"`; defaults are self-only.
- Consequence: Search, filtering, Inspector, Overview and Asset Production should read the shared selector. Current implementation is partial; no automatic task/status mutation, external reasoning service, or inferred dependency is allowed.

## D-017 — R10.1 establishes measurements before performance refactoring
- Date: 2026-12-20
- Decision: Stress datasets use deterministic `BENCH-` IDs, exact target counts, fixed seed, actual `RoadmapItem` types, and remain isolated under `benchmarks/` and `tests/`.
- Decision: Record Node pure-data algorithms separately from browser startup/render/FPS/DOM/heap. A synthetic fallback-cache measurement must not be presented as production warmed-cache latency.
- Consequence: No React Flow/layout rewrite or speculative memoization in R10.1. Browser profiling is pending because the execution environment has no browser automation executable/package. Follow-up R10.2/R10.3 work must capture browser evidence and compare against the preserved R10.1 JSON baseline.
