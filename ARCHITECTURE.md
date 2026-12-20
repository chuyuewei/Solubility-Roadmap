# Architecture — Solubility Roadmap

Last reviewed: 2026-12-20. This describes the repository as it exists; items marked **planned** are not claims of implementation.

## Runtime and build
- React 19 + TypeScript (strict) + Vite 6; `npm run build` checks both app and Vite config (`tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json`) before `vite build`.
- `@xyflow/react` 12 is the canvas/viewport engine; Tailwind CSS 4 is integrated through the Vite plugin; app styling is primarily authored CSS.
- Radix Dialog/Tooltip/Slot primitives and local shadcn-style components; Lucide icons; Geist variable fonts.
- Netlify: Node 22, build `npm run build`, publish `dist`; security headers and noindex are configured in `netlify.toml`.
- No backend, database, API, auth or remote data source.

## Asset provenance (R07.4 foundation)
- Asset provenance extends the existing `RoadmapItem.asset.sources` collection; it does not create a second source database. Optional typed records include explicit source role/adoption, license identities and permission matrix, components, modification notes, attribution and human-authored review items.
- `src/lib/asset-provenance.ts` provides deterministic selectors and diagnostics for URL/evidence display safety, source/license references, permission issues, date validity, component cycles, review counts and credits. It never checks real license terms or files.
- Candidate and reference sources are not treated as adopted sources. Credits require explicit `intendedScopes`; credits and review records never become roadmap tasks or affect progress. Private evidence belongs outside the static bundle.

## R07.5 lifecycle foundation
- Extends existing Asset metadata optionally (`lifecycleData`) and consumer declarations (`assetUsages` alongside legacy `assetIds`). There is one Asset node identity; reverse usage is derived by `src/lib/asset-lifecycle.ts`.
- Family membership is declared on actual member Assets by stable family ID; member and variant navigation is derived, not inserted into hierarchy. Version history uses explicit `currentVersionId`; target game version stays on `RoadmapItem.version`.
- Replacement records preserve original → target direction, with legacy `replacesId` normalized. Migration progress is computed only from configured stable scope, and validation requires explicit `validated` items.
- `src/lib/asset-lifecycle.ts` holds pure usage, version, replacement-chain, migration, impact, maintenance-date and diagnostic selectors. Diagnostics do not mutate status/progress. Maintenance requires explicit dates.
- `InspectorLifecycle` is the Asset-only Lifecycle tab; Related adds a limited potential-impact view. This is a foundation, not a complete R07.5 suite: full lifecycle dashboard, robust migration consistency diagnostics, browser testing and expanded fixtures remain outstanding.

## R08.1 global search foundation
- Existing Header/shortcut/Radix search dialog is retained; `src/lib/search-query.ts` provides NFKC normalization and quote-aware query parsing, while `src/lib/roadmap-search.ts` builds one explicit, field-labelled node document index at module load and scores exact ID/title before lower-weight metadata/context.
- Search docs are derived from typed Roadmap/R07 fields; sensitive evidence and candidate-only source records are excluded. `assetIds`/detailed usages, family/version/lifecycle and actual production metadata reuse the current indexes. Asset Discovery's external platform composer is separate.
- Structured filters and result target tabs are reusable for R08.2 and R08.3. Search selection routes through `App.revealNode`, expands ancestors and applies the requested Inspector tab. Navigation history stores UI-only workspace snapshots (stable IDs, expansion/filter/focus/viewport/tab/scroll), never roadmap business objects; browser and app history share entry IDs when available. Browser acceptance remains pending. Fine-grained section/record anchors and resource standalone results remain unimplemented.
- Search index and relationship-derived metadata are static and initialized outside render. No user query is transmitted or persisted.

## Current source map
- `src/App.tsx`: workspace composition and top-level UI state: panel visibility, selection, active node, filters, expansion, focus, and preference hooks.
- `src/components/layout/`: header, sidebar, status bar, keyboard shortcut dialog.
- `src/components/roadmap/`: React Flow canvas, controls, custom edges, filters and search.
- `src/components/nodes/`: roadmap node rendering, status, progress.
- `src/components/inspector/`: selected-node detail, overview/tasks/resources/related sections.
- `src/components/overview/`: computed project overview dialog.
- `src/components/ui/`: reusable button/input/search-input/badge/status/priority/separator/progress/empty-state/keyboard-shortcut/dialog/tooltip primitives; `DesignSystemPreview.tsx` is only dynamically loaded by a Vite development query switch.
- `src/config/`: project-wide display and roadmap settings. `project.ts` keeps `gameVersion`, `gameStatus` and `websiteVersion` separately; site build metadata is also in `package.json`.
- `src/data/stages/`, `src/data/milestones/`, `src/data/roadmap.ts`: source-controlled roadmap inputs and sequence assembly.
- `src/types/roadmap.ts`: current node/resource/asset TS types.
- `src/lib/`: index/reference resolution, layout, progress, filtering, search, presentation and utility functions.
- `src/hooks/`: local UI preferences, fullscreen, recent nodes, inspector history/deep links.
- `src/styles/`, `src/index.css`: global and feature styles. `index.css` owns semantic CSS variables, the Tailwind 4 theme aliases, type scale, spacing/radius/motion/elevation/z tokens and base UI component recipes; feature CSS consumes those tokens.

## Data flow
1. Stage and milestone modules export immutable-at-runtime TypeScript objects.
2. `src/lib/roadmap-index.ts` assembles root + main sequence, traverses the hierarchy and builds lookup maps (ID, parent, section, depth, dependents), expandable IDs and dependency warnings.
3. Progress/search/filter/layout helpers derive view data from source nodes. No roadmap completion data is written to local storage.
4. `App` owns interaction state and passes callbacks/data to canvas, sidebar, search and inspector.
5. `RoadmapCanvas` memoizes a layout from current expanded/filter/dependency state, then renders visible React Flow nodes/edges; controls update the viewport or App state.
6. `usePreference` and `useRecentNodes` persist interface state/recent IDs only. The data source remains TypeScript.

## Algorithms and constraints (current vs target)
- Recursive indexing and dependency cycle detection exist in `roadmap-index.ts`; layout is in `lib/layout.ts`; progress uses leaf tasks in `lib/progress.ts`; search/filter are separate helpers.
- Layout is recomputed from visible/expanded state; node and edge rendering is delegated to React Flow. `onlyRenderVisibleElements` is enabled.
- Existing dependency index includes forward references and reverse dependents, but diagnostics, typed hard-vs-related links, complete asset reverse relations and milestone scope analysis remain incomplete/planned.
- Current item union is smaller than the full desired node taxonomy; extend through compatible, explicit types rather than UI conditionals proliferating.
- Current data files resemble a draft roadmap. They are not approved canonical game requirements; use representative validation data until a later explicit phase approves formal content.

## Project configuration and asset pipeline
- `vite.config.ts`: React and Tailwind Vite plugins, `@` alias, host binding, restricted `.e2b.app` preview allow-list, and manual vendor chunks.
- `tsconfig.app.json` is strict for application source and defines the `@/*` alias; `tsconfig.node.json` checks the Vite config under strict mode. `tsconfig.json` references both.
- `src/main.tsx` loads Geist/Geist Mono font packages, `@xyflow/react` base CSS and `src/index.css`; Tailwind 4 is imported by CSS and compiled by its Vite plugin. In Vite development only, `?design-system-preview=1` dynamically mounts the component specimen instead of the workspace. The preview module is tree-shaken from production output.
- `index.html` is an English UTF-8 single-page entry, with viewport, title, favicon and noindex metadata.
- `components.json` records shadcn-style conventions. UI primitives are local Radix-backed components; there is no shadcn runtime package or CLI requirement.
- Netlify build is environment-variable-free and publishes `dist`; SPA state is hash-based, so no server rewrite is currently required.

## State ownership
- Source-controlled: node content, status, dependencies, asset/resource metadata, milestone scope.
- Ephemeral React state: selected node, open tabs/dialogs, canvas focus/filter and expanded state.
- Local storage: interface preference/recent-history state only.

## Dependency direction
`config/types/data → lib → components → App composition` (data and algorithms must not depend on React UI). Shared UI primitives must remain reusable. Avoid importing one page-level feature into another to share business logic; move shared logic to `lib/` or typed subcomponents.

## Known architectural follow-ups
- Centralize design tokens and formalize data validation APIs.
- Model milestone task scopes with IDs and validate them.
- Make asset usage links resolvable in both directions, without duplicate asset records.
- Evaluate layout behavior and rendering using generated large/deep test graphs before asserting scale readiness.
- Keep route-map data modular; avoid growing `App.tsx` and individual stage modules into monoliths.

## Phase 03 workspace shell
- `App.tsx` composes Header, Sidebar, React Flow canvas, conditional Inspector, StatusBar and dialogs. The document shell is viewport-bound; the canvas and panels own their scrolling.
- Sidebar General actions distinguish roadmap-root canvas navigation from the existing Project Overview dialog. `Sidebar.tsx` continues to consume project configuration and indexed stage/milestone data rather than duplicating roadmap labels.
- `usePreference` safely falls back to in-memory state when localStorage is absent or throws. Sidebar/group preferences remain UI-only.
- `useFullscreen` tracks external `fullscreenchange` events and exposes unsupported/rejected operation feedback; shortcut handling ignores editable targets and IME composition and is disabled while dialogs are active.
- Status counts are derived from source data and current canvas visibility. “Read only” means no online editing; it is not an authorization mechanism.
- Inspector remains the existing node-detail implementation, not a new Phase 03 business layer; it reallocates desktop width and overlays at narrower breakpoints.

## R03.2B focus branch and structural navigation (implemented; browser verification pending)
- `App` owns focus as view state: an optional stable-ID `focusRootId`, an eight-entry `FocusSnapshot` stack, and a suspended-focus snapshot when global navigation leaves a focused subtree. Snapshots preserve expanded IDs, filters, stages-only mode, selected/active IDs, Inspector tab, previous filter expansion state and exact viewport. Return-to-Master restores the oldest entry; nested back restores one level. Invalid snapshot IDs fall back to Master rather than changing data.
- `buildLayout({focusRoot})` supplies exactly the selected source item/subtree to the existing layout engine; it omits the synthetic project Root and all unrelated main-sequence items, preserving the node's original semantic type/ID. Only currently expanded descendants have positions/edges; Fit Branch computes bounds from current visible descendant node rectangles without hiding nodes or expanding collapsed content. Local fit on entering Focus applies to local bounds only.
- Context menu on node right-click provides Open Details, Focus Branch, Fit Branch, Expand Children/All Descendants, Collapse Branch/Other Branches, Copy ID and Copy Direct Link. It supports Escape, Up/Down/Home/End and native button focus; a selected-node Focus Branch toolbar action is the touch/keyboard alternative. Nodes without children do not offer focus/expand actions.
- Depth menu is root-relative: Master Stages Only (Root + stages + milestones), Levels 1–4 (expand nodes through that relative depth), Expand All, Collapse All; Focus adds Level 0 and measures depth from its focused node. Exact matching of the current `expanded` set derives the preset indicator; manual edits show Custom. Stage-only is a display mode and leaves expansion state intact.
- Branch actions use stable hierarchy IDs only. Focus-mode local progress counts unique recursive task leaves and excludes assets/dependencies; global progress remains the existing all-project calculation. Logical external dependencies remain in original data and Inspector; no out-of-subtree endpoint is rendered. Navigating a global search/related link outside Focus temporarily returns to Master and offers Return to the suspended branch.
- Focus layout traverses only that branch; global roadmap/dependency/progress indexes are reused, no source data is copied or mutated, and expansion does not touch task status. Branch IDs are collected iteratively and focus history is bounded to eight entries.
- Synthetic tests validate relative depth and local leaf-task counting; layout tests validate local subtree-only geometry and no external edge endpoints. Browser menu/Focus/restore interaction is pending. See `R03.2B-IMPLEMENTATION-NOTES.md`.

## R03.2A smart viewport and navigation (implemented; visual verification pending)
- Camera operations are routed through `ViewportController` in `lib/viewport-controller.ts`, used inside the canvas's React Flow provider. Navigation outranks Fit, Fit outranks zoom, then layout compensation and resize correction. New requests supersede stale same-priority requests; user pointer/wheel input invalidates automatic transitions. Navigation waits for React Flow initialization and the current synchronous layout, not a guessed timeout.
- Default viewport is a readable configured 0.90 focus composition around Root and the opening spine; it does not Fit the whole graph. Existing `#node=<id>` direct links enter the same reveal/ancestor expansion/filter-clearing flow and supersede the initial request. No saved viewport restoration is implemented.
- Navigation paths (Sidebar, Search, Related, Inspector, Project Overview, current stage, history and direct link) share `App.revealNode` and `focusId/focusKey`; ordinary node click only selects/opens Inspector. Focus keeps current zoom if readable and raises <0.55 to 0.95 when a non-visible target must be brought into view. Fit uses visible layout bounds and 16% padding. Configured min/max zoom: 0.08 / 2.0.
- Expand/collapse captures the clicked anchor and current viewport. Once structural geometry changes, a single zoom-preserving translation keeps the anchor fixed only if its logical position changed. No auto-fit. R03.1's stable full-tree branch assignment remains in force.
- ResizeObserver uses the actual canvas container size; it applies only minimal translation if the active node is clipped after Sidebar/Inspector resize. A visible node is not moved. Camera controls and keyboard shortcuts route through the same arbiter; reduced motion uses zero-duration transitions.
- Semantic modes: Detailed ≥0.85, Compact 0.55–0.85, Overview 0.25–0.55, Structure <0.25; 0.025 hysteresis prevents threshold chatter. An imperative throttled zoom style compensates title size in overview without React Flow layout recomputation; Structure hides unreadable microtext, retains silhouettes/type/status/selection and native title hover label. Node geometry remains unchanged.
- Automated verification: `npm run test:viewport` (3 pure tests), `npm run test:layout` (13 geometry tests), production build and whitespace check pass. Dev HTTP smoke returned 200. Browser screenshots/interactions are pending; see `R03.2A-IMPLEMENTATION-NOTES.md`.

## R03.1 layout engine (implemented)
- `src/lib/layout-engine.ts` is a pure geometry layer. It validates the complete structural source forest (duplicate IDs, cycles, finite positive per-node dimensions), computes full-tree potential subtree heights for stable side assignment, and separately measures visible expanded geometry bottom-up. Main children are packed into left/right lanes by cumulative subtree height (excluding sibling-gap overhead from the balancing score); nested children retain their assigned outward side and stack by measured height. Main sequence order remains linear on the shared vertical spine.
- Collapse removes descendants and their edges from positions/render output and reclaims visible height. Full-data subtree measurements retain side assignment across collapse/expand. Source objects and logical references are not mutated. The recursion follows child arrays only; dependencies/asset usage/reverse links are separate metadata.
- `src/lib/layout.ts` passes source trees plus expansion/filter sets to the engine, materializes visible React Flow nodes and structural edges, and overlays active-node/dependency decoration separately. `decorateLayout` does not rerun geometry. Memoization excludes selection, hover, dependency visibility, callbacks, pan, normal zoom and Inspector state; structural visibility/filter/view-mode changes are layout dependencies.
- All semantic card types use the same 288×148 logical box, matching the React Flow node dimensions and CSS `width/height: 100%`; semantic zoom changes content visibility/typography, not geometry. Spacing: 88 main gap, 80 branch gap, 40 sibling gap, 96 horizontal boundary gap. Root-to-first-main vertical offset is root height + main gap. The spine x-coordinate is the cards' shared left edge (centerline is left edge + 144 px).
- Per-node dimensions are supported by the engine API (`getSize` or node width/height); `positions` and `bounds` remain logical canvas coordinates. `bounds` is calculated from actual rendered-box sizes. Structural edges carry per-source width for direction-aware edge rendering.
- Expansion/filter/visibility changes recalculate the structural layout; selection/dependencies decorate only. HOTFIX 01 click/selection interaction configuration is untouched by this layout pass.
- Known limits: runtime recursion uses the JavaScript call stack, so “arbitrary depth” means no application-defined depth cap, not unbounded safe recursion; unusually deep/cyclic input is validated but a sufficiently extreme acyclic chain can still exceed the runtime stack. Main spine gaps are fixed configuration rather than data-dependent; branch subtree heights are dynamic. No browser visual inspection was performed for R03.1.
- Deterministic isolated fixture validations: `tests/layout-engine.test.mjs` (12 tests): 7/24 children, nested multi-level branches, depth 12, unbalanced and three-stage expansions, mixed dimensions, 500/1000 nodes, cross-links, collapse/re-expand, duplicate/cycle/invalid size and filtering. Every geometry fixture runs actual pairwise rectangle overlap checks and edge endpoint checks. Recent local core timing: 500 nodes 5.06 ms; 1000 nodes 15.45 ms (single Node 22 run; includes engine work only, not React render). `npm run build` passed; visual 1440×900 checks remain unperformed. No layout dependency added.

## R04.2 business relationships (implemented, browser-pending)
- `RoadmapItem.dependencies` remains the backward-compatible source field for hard required prerequisites. Optional `recommendedDependencies`, `assetIds`, `integrationIds`, `relatedIds`, `scopeIds` (on milestone), and `replacesId` are single-direction declarations; no duplicate reverse data is authored.
- `src/lib/relationship-index.ts` normalizes these declarations into stable typed relationships, reverse indexes, invalid-reference diagnostics and required-only cycle diagnostics. `roadmapIndex.relationships` is shared by readiness, Inspector, and canvas decoration. Structural parent-child edges remain exclusively generated from `children` and layout.
- Canvas visibility preferences are local-only under `connection-settings`; categories default to required only and scope defaults to selected node. Edges are generated only when both endpoints exist in the current layout. Pan/zoom and option changes do not call the structural layout engine.
- `RoadmapEdge.tsx` renders logic relations as separate Bezier paths with type-specific dashed styles and SVG title descriptions; structural edges stay orthogonal. Relationship edge hover hit-testing is not enabled yet.
- This phase adds no production relationship fixture data; sample relationship cases live only in `tests/relationship-index.test.mjs`.

## R05.1 workspace shell refinements
- The app remains a single `100dvh` flex shell with fixed header/status rows, independently scrollable sidebar navigation and a min-size-constrained workspace/canvas. The canvas uses a `ResizeObserver` to compensate an active node when panel/container dimensions change; fullscreen state is sourced from the Fullscreen API's `fullscreenchange` event.
- Sidebar stage/milestone items use source data and shared task-only `getProgress`; Radix tooltip portals expose stage progress/version and milestone scope only when configured. Current stage is read from `projectConfig.currentStageId`; viewed stage is separately derived from the active node's section ID.
- The status bar reports shared full-project task progress, indexed node/stage/milestone totals, layout Shown Nodes, selected ID and read-only status. It does not claim viewport or DOM counts.
- Responsive CSS progressively hides lower-priority status fields and simplifies search/breadcrumbs at narrow widths. Real-device/browser sizing remains pending.
- R04.3 audit: a basic Selected Path ancestor highlight exists. A Relationship Explorer, Explore from Here, depth controls and explorer exit restoration do not exist in the current source. R04.2 relationship types and iterative dependency-cycle diagnostics exist; no browser verification has been performed for those interactions.

## R08.2 filter engine (partial implementation)
- `src/lib/filter-engine.ts` provides a typed `FilterState` over R08.1 `SearchQualifier` keys, real source-derived option definitions, a preset registry, facets and a projection of unique matches plus structural ancestor context. `roadmap-search.ts` exports the actual common structured predicate; `convertSearchFilters` only accepts registered fields.
- `RoadmapFilters.tsx` stages Draft edits; Apply commits. The Canvas retains the pre-filter expansion/selection/viewport snapshot in App for the session, shows field chips, and removes a whole field group on chip removal. Filter geometry uses existing `buildLayout`; filtered nodes remain real RoadmapItems. No canonical source data or global progress is mutated.
- Scope is Master or the active Focus Branch. Relationship Explorer retains its own relation projection. Search remains global and can apply only structured conditions with no text terms and registered keys.
- Current limitation: facets scan current in-memory items through shared predicates when rendered; performance at 500/1k/2k is unmeasured. Filter-session restoration is verified only in pure logic/TypeScript, not browser; exact viewport, focus transitions, every temporary expansion override and hidden-match counts remain incomplete.

## R09.1 progress and milestone accounting
- `src/types/roadmap.ts` adds optional `workKind` (`deliverable`, `recurring`, `informational`), `scopeMode` (`dynamic`, `fixed`), and author-owned `approvalState`, without changing stable IDs or formal node statuses.
- `src/lib/progress.ts` is the shared pure task/status engine. Legacy terminal Task nodes count by default; other terminal types require explicit deliverable semantics. Containers aggregate descendants and relationships do not contribute work. It provides duplicate/cycle/status/parent inconsistency diagnostics and a shared non-rounding-to-complete percentage formatter.
- `src/lib/roadmap-progress.ts` analyzes canonical structural roots once and builds bottom-up per-node progress summaries plus global Stage/project selectors. Canvas presentation, Sidebar, Status Bar, Inspector and Project Overview use compatible leaf-task semantics. Milestone scope resolution is centralized in `src/lib/milestone-progress.ts`; `scopeIds` remains the only scope source, with dynamic recursive and fixed explicit terminal-task semantics.
- Project Overview was an existing Radix Dialog; it now presents source-derived project summary/status counts, all configured stages and milestone scope/approval states. It retains the pre-existing basic unblocked-task list and data-health diagnostics, while omitting unimplemented Dependencies/Health tabs. Existing milestones have no authored scope; no scopes or approvals were invented.
- `src/components/inspector/InspectorMilestoneScope.tsx` adds a Scope view inside the shared Inspector shell. Asset production retains its existing phase organization; its terminal task recognition now uses shared workload semantics. `src/data/examples/progress-authoring.example.ts` is typechecked but not imported into production data.
- Limits: app history does not preserve complete Project Overview-origin scope/filter state; no live browser/layout verification, large scale benchmark, complete R09.2 readiness logic or R09.3 health UI is claimed. See `docs/PROGRESS_ENGINE.md` and `docs/MILESTONE_AUTHORING.md`.

## R09.2 — Readiness foundation (partial; acceptance pending)
- `src/lib/readiness.ts` is the pure shared layer over `createWorkAnalysis` / R09.1 actionable leaf IDs. It keeps authored status separate from computed readiness, expands aggregate Required targets to their unique task leaves, diagnoses invalid references and required cycles, and exposes direct dependents, counterfactual immediate unlocks, and unique transitive impact. Only per-task impact counts are retained globally; full affected IDs are computed on demand.
- Required dependency inheritance is opt-in through `dependencyScope: "descendants"`; ancestor execution propagation is opt-in through `executionPolicy: "descendants"`. Default container state/dependencies do not block children. Direct/inherited duplicate targets are deduplicated and source IDs retained.
- Project Overview now has Overview, Next Tasks and Dependencies tabs with project/stage/milestone scope selection. Ordinary Inspector Overview shows readiness and navigable unresolved prerequisite targets. `roadmap-search.ts` and `filter-engine.ts` share computed readiness predicates. Asset Production Next Action consults shared readiness for formal task IDs and does not infer dependencies from workflow phase order.
- No Relationship Explorer exists in current repository, so no Explorer integration is claimed. Full requested chains, rich drill-down, menu actions, milestone target ordering, exhaustive diagnostics and browser acceptance remain incomplete. R09.3 has not started.

## R10.1 — measured performance baseline (browser pending)
- Runtime versions and the current React/React Flow/layout/index architecture are recorded in `docs/PERFORMANCE_BASELINE.md`. The existing canvas uses stable module-level node/edge maps and React Flow `onlyRenderVisibleElements`; the layout engine is pure and deterministic. React Strict Mode is active. State remains component hooks/context and local preferences; no global state package is installed.
- `benchmarks/stress-dataset.ts` generates exact-sized, deterministic RoadmapItem fixtures isolated from formal data. `benchmarks/run.ts` measures raw preflight, Relationship Index, Work/Progress, Readiness/recommendations, pure layout, search-document construction, query matching and fixture filter projection. Baseline results are retained in `benchmarks/results/`.
- Search documents, readiness and some Health selectors are module-level/eager by source inspection; no browser startup/FPS/render/heap baseline is claimed. The synthetic filter path can rebuild document fields for unknown fixture IDs and is explicitly not production warmed-cache performance.
- R10.1 did not change layout/render strategy. No stress data enters production app imports or the production build.
