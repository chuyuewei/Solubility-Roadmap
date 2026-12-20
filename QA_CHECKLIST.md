# QA Checklist

Status vocabulary: **Implemented** = code appears present; **Verified** = check was actually executed and passed; **Pending Verification** = not yet tested; **Blocked** = cannot proceed. Do not equate implementation with verification.

## Phase 00 — Initialization
- [x] Inspect repository structure, current source, dependencies, build/deploy configuration.
- [x] Read and preserve existing `PROJECT_BRIEF.md` and working-tree changes.
- [x] Record project boundaries and undecided game facts.
- [x] Record architecture, design direction, current status, decisions and QA baseline.
- [x] Identify content/privacy/performance scope conflicts and deferred features.
- [x] Execute production build in this phase — Verified: `npm run build` passed on 2026-12-20.
- [ ] Browser visual/interaction test — Pending Verification.

## Phase 01 — Project Architecture
- [x] Keep the compatible React 19 / Vite 6 / Tailwind 4 / `@xyflow/react` 12 stack; verify installed dependency tree with `npm ls --depth=0`.
- [x] Build performs strict app TS check, strict Vite-config TS check and Vite production build.
- [x] Project/game version and state are explicitly distinct from website version.
- [x] Vite server binds to `0.0.0.0`; scoped Arena preview host accepted with an HTTP request.
- [x] Verify HTML entry title, UTF-8 and viewport; request dev HTML and transformed entry successfully (HTTP 200).
- [x] Production build emitted Geist and Geist Mono assets.
- [x] Verify Netlify Node 22/dist configuration, Tailwind CSS import/plugin, Radix local primitives, shadcn configuration, favicon and ignore rules by inspection.
- [ ] Browser-rendered CSS/font/icon/controls and console check — Pending Verification (HTTP-only checks do not verify rendering).
- [ ] Netlify cloud build/deploy — Pending Verification.

## Phase 02 — Design System
- [x] Semantic dark-theme color tokens, font/type scales, spacing, radii, shadows, motion and z-layers exist in one global token source.
- [x] Tailwind 4 semantic aliases map to CSS variables.
- [x] Shared token-backed Button, Input/SearchInput, Badge/Status/Priority, Separator, Progress, EmptyState, KeyboardShortcut and Radix Dialog foundations exist.
- [x] Existing Radix Tooltip/Hint uses the tokenized workspace style; icon-only specimen controls have accessible labels.
- [x] Developer-only token/component specimen can be loaded with Vite dev `?design-system-preview=1`; production output was checked for absence of preview code.
- [x] Reduced-motion and visible scrollbar rules are present; component/feature palette no longer uses local literal hex values.
- [x] TypeScript app + Vite config checks and production build passed.
- [x] Dev document and preview module/CSS endpoints returned HTTP 200 via preview Host.
- [ ] Browser visual review, live interaction/focus test, and actual rendered contrast validation — Pending Verification (no browser tool available).
- [ ] Netlify cloud build — Pending Verification.

## Product boundary regression checks
- [ ] App opens into workspace; no landing page.
- [ ] No login/register, account, database/backend, admin, SaaS, collaboration, online editor, AI chat/API or unrelated Kanban.
- [ ] Roadmap status/content/dependencies come from TypeScript source.
- [ ] LocalStorage contains UI preferences/recents only, not canonical task state.
- [ ] No secrets in frontend; noindex is not described as access protection.
- [ ] Official game facts and open design questions are not fabricated.

## Workspace and canvas
- [ ] Header, sidebar, canvas, Inspector, status bar fit supported desktop sizes.
- [ ] Sidebar collapse, overview and stage navigation work.
- [ ] Pan, scroll/pinch zoom, fit, zoom +/-/reset, minimap, grid and fullscreen work.
- [ ] Expand/collapse, expand/collapse-all, stage-only, dependency visibility work.
- [ ] Nodes are non-editable and non-draggable; layout is non-overlapping.
- [ ] Deep links select node, expand ancestors and open Inspector.
- [ ] Large/deep graph benchmark and semantic zoom pass.

## Inspector, assets and links
- [ ] All configured details render; absent optional sections do not create filler.
- [ ] Tabs, resize, close, history, copy ID/link and related-node navigation work.
- [ ] External URLs are validated and opened safely.
- [ ] Asset license, acquisition and attribution are distinct; unverified license is visible.
- [ ] Platform searches safely encode keywords and have valid destinations.
- [ ] Asset reverse-usage and dependency impact navigation work.

## Search and filters
- [ ] Search titles, IDs, Chinese text, keywords, descriptions, types and versions.
- [ ] Keyboard selection, Escape, recent nodes and clearing recents work.
- [ ] IME composition and focused input do not trigger global shortcuts incorrectly.
- [ ] Combined filters preserve parent context, show counts, clear and restore expansions.

## Data intelligence
- [ ] Progress counts unique leaf tasks and excludes milestone/recurring operations scope as intended.
- [ ] Ready-task computation respects dependencies, status and priorities.
- [ ] Milestones reference task IDs and do not duplicate task records.
- [ ] Missing/duplicate IDs/references, self/circular dependencies, invalid URLs/assets and inconsistent parent states are diagnosed.
- [ ] Diagnostics lead to the affected node.
- [ ] No hardcoded/fabricated progress or summary counts.

## Accessibility, responsiveness and delivery
- [ ] Keyboard focus/shortcuts, semantics, labels and contrast are usable.
- [ ] Reduced-motion preference is respected.
- [ ] Tablet/mobile drawer/Inspector behavior works without page-level horizontal overflow.
- [x] TypeScript strict check and `npm run build` pass (Phase 02 run).
- [x] Netlify config specifies Node 22, build command and `dist` publish directory (inspected; cloud build not run).
- [x] `node_modules`, build output, secrets and personal configuration are ignored by repository rules.
- [ ] Browser console and regression checks are clear — Pending Verification.

## Phase 00 result
- Implemented: documentation and inventory only.
- Verified: workspace/config/source inspection and production build at Phase 00.
- Pending Verification: browser checks.

## Phase 01 result
- Verified: dependency tree, strict application/config typechecks, production build, dev HTTP requests and permitted preview Host.
- Pending Verification: browser rendering and Netlify cloud build.

## Phase 02 result
- Implemented: centralized tokens, reusable base components and dev-only design preview.
- Verified: typechecks/build, tokenized source checks, Vite preview HTTP delivery and no preview code in production output.
- Pending Verification: screenshot/browser interaction, rendered contrast, and Netlify cloud build.

## Phase 03 — Application Workspace
- [x] Shell uses viewport-bound flex layout with independently scrollable canvas/panels (source inspection).
- [x] Master Roadmap navigates canvas root; Project Overview opens the overview dialog.
- [x] Source-derived stage/milestone/node/task counts; Read only label clarified.
- [x] Sidebar preferences tolerate localStorage failures (existing hook inspection).
- [x] Fullscreen state follows native change event; unsupported/rejected path captured in hook state.
- [x] Shortcuts avoid editable controls and IME composition; dialog state blocks global shortcuts.
- [ ] Verify responsive breakpoints, interaction/focus, fullscreen and visual rendering in browser — Pending Verification (browser unavailable).
- [ ] Check no horizontal overflow at target sizes and confirm independent scrolling — Pending Verification.

## R02 — Premium Roadmap Node Redesign
- [x] Shared fixed node geometry comes from `LAYOUT`: 288×148; Root, Stage and all other type cards fill the same React Flow dimensions.
- [x] Root/Stage/System/Task/Asset/Milestone/Operations use shared card component and tokenized status/progress helpers; conditional metadata avoids invented fields.
- [x] Stage task progress and footer counts are data-derived; recursive leaf tasks are separately labeled from direct children.
- [x] Expand action is a dedicated button with keyboard focus, aria-label/state and `nodrag`/`nopan`; no children means no control.
- [x] Semantic zoom switches at 0.80 / 0.45 only at viewport move-end, retaining geometry.
- [x] Development-only visual sample gallery added at `?node-visual-preview=1`; production output excludes gallery code.
- [x] Strict TypeScript and production build pass; `git diff --check` passes.
- [ ] Browser screenshot/computed style, 100/90/68/50/25% zoom, interaction and long-title inspection — Pending Verification (no browser automation/executable available).

## R03.2B — Focus Branch & Structural Navigation
- [x] Focus Branch is view state with bounded eight-entry restoration of expansion, filters, stage-only state, selection/active, Inspector tab, prior expansion cache and viewport.
- [x] Local layout receives one actual subtree; unrelated nodes and structural edges are absent, with original node types/IDs/data retained.
- [x] Context menu provides details, Focus/Fit Branch, expand/collapse operations, copy ID/direct link; keyboard Escape/arrows and toolbar Focus action provide accessible/touch entry.
- [x] Breadcrumb supports Master restore and ancestor focus; local progress counts task leaves only; global project progress remains unchanged.
- [x] Depth menu supports Stages Only, Level 0 in Focus, Levels 1–4, Expand All, Collapse All and Custom; stage-only retains expansion state.
- [x] External global navigation from Focus suspends and can return; dependencies remain on source item/Inspector and are not included as duplicate geometry endpoints.
- [x] `npm run test:navigation` 3/3, `npm run test:viewport` 3/3, `npm run test:layout` 14/14; build and whitespace check passed.
- [ ] Browser Focus/restore, context menu, filter/search, Inspector, external dependency navigation, mobile touch and visual validation — Pending; not performed.

## R03.2A — Smart Viewport & Navigation Engine
- [x] Camera commands consolidated behind latest-request-wins controller; user pointer/wheel cancels automatic camera work.
- [x] Initial view configured at 90%, Root/opening spine composition; no automatic full-roadmap fit; node hash links route through shared navigation.
- [x] Navigation preserves zoom when readable/target visible; hidden deep targets reveal ancestors and clear obstructing filters through existing App navigation.
- [x] Expand/collapse stores anchor + viewport and applies only bounded single translation if anchor position changes; no auto-fit/zoom.
- [x] Actual canvas `ResizeObserver` minimally compensates a clipped active node after sidebar/Inspector resize.
- [x] Fit uses current visible layout bounds with padding; min/max zoom 8%/200%; controls support zoom out, live percentage, reset 100%, zoom in, Fit.
- [x] Four semantic levels: Detailed ≥85%, Compact ≥55%, Overview ≥25%, Structure <25%, with 2.5-point hysteresis and unchanged logical node dimensions.
- [x] `npm run test:viewport` 3/3; `npm run test:layout` 13/13, including branch-side stability.
- [x] `npm run build` and `git diff --check` pass; dev HTML and transformed App returned HTTP 200 (smoke only).
- [ ] Screenshot/DOM and real interaction validation at 1440×900 and 100/60/26/15%, Inspect/Sidebar resize, rapid navigation, pan/zoom, expand/collapse, mobile overlay and reduced-motion — Pending, not performed.

## R03.1 — Roadmap Layout Engine & Structural Architecture
- [x] Main sequence uses a shared centerline and ordered spine; structural parent/child is separate from dependency/asset/reverse relations.
- [x] Recursive measured subtree geometry, stable full-data side assignment, subtree-height balancing, outward nested placement, unique IDs/cycle validation and exact logical bounds.
- [x] Collapse/filter-hidden descendants and edges are excluded from visible geometry; hidden space is reclaimed; expansion preferences/source data remain intact.
- [x] Per-node size API exists; product cards consistently use 288×148 engine/React Flow dimensions; semantic zoom does not scale logical canvas geometry.
- [x] Layout memo is gated on expanded/filter/stages-only structure; selection/dependency decoration remains outside geometry. HOTFIX 01 interaction config retained.
- [x] Synthetic independent fixtures cover 7/24 branches, nested/multi-stage/depth-12/unbalanced/mixed dimensions and 500/1000 nodes; actual rectangle-overlap and edge endpoint validation runs per geometry case.
- [x] Collapse/re-expand determinism, hidden geometry, duplicate/cycle/invalid sizes, filters, cross-link separation and stable branch-side assignments verified.
- [x] `npm run test:layout`: 13/13 pass; latest sampled core time 500 nodes 5.06 ms, 1000 nodes 15.45 ms (single local Node 22 run only).
- [x] `npm run build` passes; `git diff --check` passes after final check.
- [ ] 1440×900 browser visuals for collapsed/expanded/deep/three-stage/unbalanced/500/1000 nodes, real React Flow bounds and edge appearance — Pending; not performed.
- [ ] Extremely deep acyclic input beyond JS call-stack capacity — Known runtime recursion limit; no application depth cap, but not unbounded.

## HOTFIX 01 — Critical Node Interaction Repair
- [x] Installed React Flow source inspected: v12.12.1 wrapper pointer-events depend on selectability, draggability or registered wrapper event callbacks.
- [x] Canvas registers `onNodeClick` and routes node data to existing Inspector selection callback.
- [x] Node wrappers receive `nopan`; positions remain non-draggable, connections/reconnects remain disabled.
- [x] Expand button stops click propagation and uses its independent toggle callback.
- [x] `npm run build`, layout regression tests (13/13), and `git diff --check` pass.
- [ ] Browser click/expand reproduction, DOM `elementFromPoint`, computed style and Inspector behavior — Pending Manual Browser Verification (browser tooling unavailable here).

## R04.2 — Relationship Engine
- [x] Relationship normalization and reverse indexes: Verified by 4 focused node tests.
- [x] Required-only cycle detection; integration cycles excluded: Verified in focused tests.
- [x] Missing/self/duplicate relationship references retain diagnostics without throwing: Verified in focused tests.
- [x] Required readiness derives Waiting without mutating authored status: implementation present; integration-level status tests pending.
- [x] Selected/branch/all-visible canvas scopes and relationship switches implemented; hidden endpoints excluded by layout node IDs.
- [x] Connections preference reset/default and local-storage wiring implemented.
- [x] Inspector Related uses normalized index and supports navigation links.
- [x] Compact focus root title receives more space; nested handles use lateral sides.
- [x] Build and layout/viewport/navigation suites passed in workspace.
- [ ] Browser acceptance at requested zooms, Release Preparation and other long titles — Pending Verification.
- [ ] Browser test nested side ports, focus/filter/collapse relationship visibility and all Connections settings — Pending Verification.
- [ ] Logic-edge collision/obstacle avoidance, shared-path consolidation, 10%-zoom density, edge hover tooltip — Not implemented / Pending.
- [ ] Screenshot evidence — Not captured.

## R05.1 — Professional Workspace Refinement
- [x] Inspect Project Brief, Architecture, Design System, Development Status, Decisions and QA docs.
- [x] Inspect shell, header, sidebar, status bar, theme, fullscreen, progress and navigation source.
- [x] Preserve one full-height application shell and existing panel/canvas structure.
- [x] Source-driven stage/milestone rows, collapsed group ARIA state, rich portal tooltips and selection-driven sidebar scrolling implemented.
- [x] Current configured stage and viewed section are independent; no navigation action changes `currentStageId`.
- [x] Task progress filters to unique task leaves; non-task leaf nodes no longer inflate task totals.
- [x] Fullscreen error/unsupported feedback and mobile drawer focus return implemented.
- [x] R04.3 audit: basic selected structural ancestor path present; Explorer features absent, not marked verified.
- [ ] Browser interaction/visual checks at requested desktop, short-height, tablet/mobile sizes — Pending Verification.
- [ ] Screenshot matrix and rendered overflow/scroll behavior — Pending Verification.
- [ ] Browser fullscreen API permission/iframe limitation verification — Pending Verification.
- [x] Source search found no project-controlled Netlify badge injection. External preview overlay ownership remains outside repository control.

## R07.4 — Asset provenance and third-party review
- [x] Existing old Asset source fields remain optional/compatible; no source records or fictional licenses inserted into production data.
- [x] Provenance tests — 6/6 passed (Node test run).
- [ ] Browser verification for Sources, Overview, Production warnings, Credits dialog, keyboard/focus, clipboard and responsive layouts — Pending Verification (15 Asset-typed nodes exist, but structured Asset records are sparse).
- [ ] External source/license URLs and legal facts — Not verified; no external platform checks performed.

## R07.5 — Asset reuse, replacement and maintenance
- [x] Unit coverage for legacy/detailed use normalization and slot counts, version sorting/current pointer/comparison, replacement cycle guard, fixed-scope migration denominator, injected-reference-date maintenance checks, diamond impact dedup and lifecycle diagnostics — 59 `.test.mjs` tests passed; named suites below passed as well.
- [x] Strict TypeScript production build and legacy data optionality — verified by build.
- [ ] Full family/variant edge cases, all migration conflict cases, retirement and source-license interactions — Pending Verification / partial implementation.
- [ ] Lifecycle Inspector browser navigation, five-tab fit, narrow/mobile, keyboard/focus, actual Asset rendering and cross-tab back/forward restoration — Pending Verification.
- [ ] R04.3 Relationship Explorer: not present in inspected source; not added in R07.5.

## R08.1 — Advanced global search (partial foundation)
- [x] Pure query tests cover NFKC/full-width/dash normalization, punctuation retention, quoted phrase/qualifier tokenizer, AND/negative token handling, malformed/incomplete qualifiers — Verified: 5 tests.
- [x] Real-roadmap and isolated-fixture integration tests cover Chinese/English implementation search, exact ID priority, type/status/stage filters, alias field indexing, one-result-per-node, target tabs, and invalid/incomplete query behavior — Verified: 6 tests.
- [x] Base `tests/*.test.mjs` run — 64/64 passed; separate search command — 11/11 passed; layout 14/14, viewport 3/3, navigation 3/3, relationships 8/8, progress 2/2; strict production build passed. No remote search/dependency.
- [ ] Browser interaction, IME, responsive dialog, focus, active filters/focus navigation, section scroll and real Asset source/lifecycle queries — Pending Verification.
- [ ] 500/1k/2k realistic long-document performance and standalone Resource results/fuzzy matching — Pending Verification / not implemented.

## R08.2 — Advanced filtering and presets
- [x] Typed FilterState uses the R08.1 query qualifier vocabulary, shared structured predicates and OR-key definition. Different keys AND; `is`/`has` predicate values are independently ANDed; negations and unassigned priority are covered.
- [x] Draft/apply separation, source-derived options, category/asset/current-version/license/reference fields, presets, own-field-excluding facets, unique match/context projection and focus-scope support are implemented.
- [x] Active condition chips remove field groups; search offers structured-only filter conversion; first filter session restores expanded IDs, stages-only mode, selected node, active node, Inspector tab and saved viewport through existing camera controller hooks.
- [x] Filter engine tests — 5/5 passed within `npm run test:search` (includes OR/AND, unassigned priority, facet counts, context, negative conditions, preset and Search ID parity).
- [x] Full native tests: `node --experimental-strip-types --test tests/*.test.mjs` — 64/64 passed. Named suites: layout 14/14; viewport 3/3; navigation 3/3; relationships 8/8; progress 2/2. Strict production build passed; `git diff --check` passed.
- [ ] Browser and responsive verification (desktop and narrow layouts), keyboard/IME/focus restoration, manual branch collapse, filtered MiniMap/edges, Focus/Explorer transitions, and search outside-filter UX — Pending Verification.
- [ ] 500/1k/2k realistic filter/facet performance benchmark — Pending Verification. No lint script is defined.
- [ ] Advanced R07 diagnostic filters (full obligations/review, technical QA, migration/maintenance, Favorites, reliable Ready/Waiting, milestone scope, explicit usage state), hidden-match counts and exact full-session restoration are not implemented. Current source has 15 `type: asset` nodes, with sparse structured Asset metadata; zero matches for absent fields are legitimate.

## R09.1 Progress & Milestones — implementation checks
- [x] Progress Engine fixtures verify exact unique-task sets, status counts, parent aggregation and no percentage averaging.
- [x] Shared-asset references do not multiply structural task scope; Milestone scope union deduplicates parent/task overlap and reports unresolved IDs.
- [x] Recurring work is excluded from one-time progress; Operations-branch one-time work remains counted.
- [x] Empty ranges, percent display boundaries, unknown statuses, parent inconsistency, duplicate IDs, cyclic objects and deep nesting have isolated tests.
- [x] Project Overview uses existing Radix dialog and reports source-only Project/Stage/Milestone values; Milestone Scope uses same Inspector shell. Examples are typechecked and excluded from production data.
- [ ] Browser verification at requested viewport sizes, dialog focus/escape, canvas click/keyboard interactions, tab/scroll restoration, R08 navigation history, filter/focus invariance, and mobile overflow — Pending Verification; no browser executable/tool in this environment.
- [ ] 100/500/1000/2000 progress analysis timing and cache/pan-zoom instrumentation — Pending Verification; no benchmark claimed.
- [ ] Production Data status/scope approval authored by project owner — Not configured; no source facts inferred.

## R09.2 readiness implementation checks (partial)
- [x] Isolated tests cover authored/computed separation, seven mutually exclusive readiness states, required versus recommended/related/assets, repeated and ambiguous IDs, missing/self/unsupported targets, aggregate completion, direct versus immediate unlock versus downstream, diamonds/cycles, bounded dependency chain, explicit inheritance and ancestor On Hold, Search/Filter semantics, Brief output, and recommendation sorting.
- [x] `npm run build`, readiness (12), progress-engine (11), search/filter (16), navigation-history (3), and asset-production (4) tests pass after current changes.
- [ ] Still needs isolated coverage for invalid Active cross-states, blocked/hold unlock counterfactuals, aggregate extra acceptance gate, inheritance-generated cycles, multiple SCC evidence, milestone scope/out-of-scope references, and full formal asset Next Action/UI parity.
- [ ] Verify no R08 search/filter regressions for computed readiness presets on actual roadmap and containers.
- [ ] Run browser acceptance scenarios A–F, the full viewport/accessibility/keyboard matrix, and capture requested screenshots — Pending Verification; not performed.
- [ ] Run 100/500/1000/2000 readiness graph benchmark including cycles, aggregation, shared dependencies and repeat-call/cache observations — Pending Verification; no performance claim.
- [ ] Ensure Relationship Explorer integration only after a real Explorer implementation is available; current source audit found none.

## R09.3 Project Health — partial verification
- [x] Isolated preflight verifies duplicate IDs preserve both structural paths; malformed IDs/titles/status and child structure are diagnosable; health issue IDs/order are deterministic.
- [x] Health adapter verifies current formal required-target errors and deterministic report formatting; provenance, lifecycle, production, and technical metric diagnostics are adapted from existing selectors.
- [ ] Full per-category fixture matrix, exact in-Inspector tab/section/record navigation, issue history restoration, browser interaction, screenshots, and responsive/accessibility matrix remain pending.

## R10.1 baseline checks (partial)
- [x] Stress generator deterministic exact counts; mixed 2000 fixture includes real nested RoadmapItem structure, 8-level branch, assets, source/license metadata, production task children, requirements and fixed milestone task scopes.
- [x] Tests validate unique IDs, references, acyclic valid profile, high fan-out, shared-asset consumer load, deep/wide/unbalanced profiles, finite layout coordinates and isolated invalid references.
- [x] Pure data benchmarks recorded 100–2000 (5 runs each) and 3000/5000 (1 run each), fixed seed 202601; bundle inspected for accidental stress fixture inclusion.
- [ ] Browser / React Profiler / FPS / mount counts / memory / viewport matrix / screenshots — Pending Verification (browser unavailable). Lint script is not configured.
