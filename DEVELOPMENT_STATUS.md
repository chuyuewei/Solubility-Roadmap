# Development Status

Last updated: 2026-12-20 · Phase 02 — Design System

## Current stage
Phase 02 Design System implementation is complete. Stop here until the next scoped phase/task. No complete workspace redesign or new roadmap feature was undertaken in this phase.

## Implemented
- Added semantic CSS variables for graphite surfaces, foreground hierarchy, borders, accent/status/type colors, plus spacing, typography, radii, motion, focus, shadow and z-layer tokens in `src/index.css`.
- Connected semantic tokens and font families to Tailwind CSS 4 through `@theme inline`.
- Migrated feature CSS and node/status presentation colors to semantic variables, reducing dispersed hex/RGBA palette values.
- Rebuilt shared Button variants and added Input, Badge/StatusBadge/PriorityBadge, Separator, Progress, EmptyState, KeyboardShortcut and Radix Dialog primitives; retained and tokenized Tooltip/Hint.
- Added a developer-only Design System Preview with color swatches, type hierarchy, controls, statuses/priorities, progress, tooltip, dialog and empty state. It is dynamically loaded only with Vite dev mode and `?design-system-preview=1`; production bundle contains no preview references.
- Added accessible names/focus styles in specimen controls, reduced-motion handling and visible low-profile global scrollbars.
- No dependencies added.

## Main files
- `src/index.css`
- `src/components/ui/button.tsx`, `input.tsx`, `search-input.tsx`, `badge.tsx`, `separator.tsx`, `progress.tsx`, `empty-state.tsx`, `keyboard-shortcut.tsx`, `dialog.tsx`, `DesignSystemPreview.tsx`, `design-system-preview.css`
- `src/main.tsx`
- Semantic color/font migrations: `src/styles/*.css`, `src/components/overview/overview.css`, `src/components/nodes/NodeStatus.tsx`, `src/lib/node-presentation.ts`, canvas/edge and icon usage in existing components.
- Docs: `DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `DEVELOPMENT_STATUS.md`, `QA_CHECKLIST.md`.

## Verified
- `npm run build`: passed app TypeScript check, Vite config TypeScript check and Vite production build.
- Production output includes Geist and Geist Mono font assets.
- Preview request plus dynamic preview JS/CSS endpoints returned HTTP 200 using the permitted generated Arena Host header.
- Production output grep found no `DesignSystemPreview` or `design-system-preview` references.
- Source CSS/component grep found no component-local hexadecimal palette values outside the central `src/index.css` tokens and no CSS gradients in feature styles.
- `git diff --check`: passed.

## Pending Verification
- No browser executable/automation tool is available in this workspace; no screenshot, visual font rendering or console inspection was performed.
- Dialog open/close/focus trap, tooltip timing, button/input states and responsive preview layout require real browser review. HTTP delivery is not visual or interaction verification.
- Contrast ratios were computed from token hex values for representative foreground/background pairs; rendered contrast and small text still need visual/accessibility audit.
- Netlify cloud build remains untested.

## Known limitations / follow-up
- Design preview is developer-only; open the active Vite preview at `?design-system-preview=1`. It is not a product route.
- Shared tabs, popover, dropdown, select, scroll area and collapsible are deferred until demanded by actual use.
- Existing feature CSS uses the unified color/font tokens; continued spacing/radius normalization and a full rendered visual audit can happen in a later visual polish pass without changing functionality.
- `App.tsx` remains a substantial pre-existing workspace orchestrator; no broad application refactor is in scope here.

## Next gate
Design tokens and practical shared primitives are implemented, and strict checks/build pass. Visual/browser and Netlify verification are pending. Do not begin Phase 03 or expand the application until the user supplies the next phase scope.

# Phase 03 — Application Workspace (2026-12-20)

## Implemented
- Kept the existing full-viewport shell, canvas, sidebar, search, shortcut dialog and resizable Inspector; clarified sidebar General navigation so Master Roadmap returns to the canvas root while Project Overview opens the summary dialog.
- General project platform label is configuration-backed; footer communicates Internal Development. Added descriptive General heading, and replaced “Ready” with a truthful workspace label.
- Status bar adds source-indexed node count and clarifies Read only as absence of online editing, not access control. Existing visible node count remains computed from canvas visibility.
- Global shortcuts are suppressed while dialogs are open; shortcut modifier labels now adapt to macOS. Added a roadmap-root navigation action and isolated project-overview action.
- Fullscreen hook reports unsupported/rejected requests as an error state rather than logging; existing browser fullscreenchange synchronization remains.
- Responsive footer/sidebar tweaks use existing tokens; no dependencies added. Existing Inspector provides resize, independent scrolling and responsive overlay behavior.

## Verified
- `npm run build` passed strict app/config TypeScript checks and Vite production build (1752 modules before the final status wording-only adjustment).
- No browser/screenshot/interaction check was performed; do not interpret this as visual verification.

## Pending Verification
- Re-run build and `git diff --check` after final adjustments.
- Browser checks for viewport targets, mobile drawers, group persistence, shortcuts, Fullscreen API permission/rejection, Inspector resize/history and screen-reader behavior.
- Inspector remains wired to current node details; no business-detail work was intentionally added in this phase.

# R01 — Existing Implementation Audit & CSS Repair (2026-12-20)

This inventory is based on the current source/build, not inferred from earlier phase notes. Verification means source/build validation unless a runtime test is explicitly named.

## Functional inventory

| Area | Current implementation status | Evidence / limits |
|---|---|---|
| React/Vite entry, strict TS, React 19 | Implemented and Verified | `src/main.tsx`, `vite.config.ts`, package manifest; strict build passes. |
| CSS imports and React Flow base stylesheet | Implemented and Verified | `main.tsx` imports `@xyflow/react/dist/style.css` then `index.css`; App imports workspace/canvas/search CSS, Inspector and overview import feature CSS. Production build succeeds. |
| Tailwind v4 + Vite plugin/theme aliases | Implemented and Verified | `@tailwindcss/vite`, Tailwind CSS v4 declarations and `@theme inline`; JSX source is statically scanned. No dynamic utility concatenation found in the node markup. |
| Semantic tokens | Implemented and Verified | CSS variable reference scan found no unresolved custom-property names in source CSS. |
| Workspace/sidebar/header/status bar | Implemented but Unverified | Existing shell and breakpoint rules present; no browser bounding-box/runtime checks. Viewport-mode resize state was corrected to track live media query changes. |
| React Flow node/edge registration | Implemented and Verified (source/build) | `roadmap` and `roadmapEdge` registered; nodes provide explicit 280×124 dimensions, non-draggable/non-selectable; build passes. Browser DOM measurement remains unverified. |
| Node cards and content hierarchy | Repaired; Implemented but Unverified | Found component skin selectors absent altogether. Added card, background, border, metadata/title/status/footer layouts. Need browser computed-style and image review. |
| Root card | Repaired; Implemented but Unverified | Root now gets same measured card envelope with dedicated centered brand treatment. Browser result unverified. |
| Expand controls / stage percentage | Repaired; Implemented but Unverified | Expand footer is in card flow; status row has explicit gap and tabular percentage layout. Browser result unverified. |
| Inspector status row | Repaired; Implemented but Unverified | Added `.slb-node-status` inline-flex and icon/label alignment rules; imported Inspector CSS still styles metadata row. Browser result unverified. |
| Node progress primitive | Partially Implemented | Accessible `NodeProgress` exists and its styling was absent; added track/indicator styles. It is used by Inspector, not inserted into roadmap nodes. |
| Auto layout / React Flow geometry | Partially Implemented | Custom deterministic tree layout and explicit node dimensions exist; not a production auto-layout engine, no measured-size calibration or collision/browser test. |
| Search, filter, navigation/history, Inspector tabs/resources/related | Implemented but Unverified | Source modules and callbacks exist. No regression interaction test performed in this phase. |
| Progress/dependency engines | Implemented but Unverified | Source-derived leaf task progress and dependency indexing/traversal present; data correctness not comprehensively audited. |
| Project Overview | Implemented but Unverified | Dialog and data-derived summary components present; no browser interactions checked. |
| Responsive layout | Partially Implemented | CSS breakpoints exist at 1200/1100/1000/900/650/600/360px; dynamic viewport mode bug repaired. All requested viewport sizes remain browser-unverified. |
| Automated tests / browser visual regression | Not Implemented | No test script or browser automation/deployed screenshot capability found in workspace. |
| Formal approved game roadmap / online editing | Not Implemented | Intentionally out of scope; existing stage/milestone content remains provisional and static/read-only. |

## Root cause findings and repairs
- Critical cause confirmed: `.diagram-node`, `.node-main`, `.node-metadata`, `.node-title`, `.node-status`, `.node-expand`, `.root-content`, `.root-title`, and `.root-subtitle` had no actual component skin declarations anywhere under `src/**/*.css`. CSS existed only for a transparent React Flow wrapper and generic width/height constraints, so browser default button/text layout rendered as disconnected content. Added explicit scoped CSS for all of these.
- Wrapper and child card both claim the 280×124 geometry. Fixed the card to `display:flex; flex-direction:column`, assigned the main button remaining space, and put expand control in a dedicated 26px footer; retained the engine's 280×124 dimensions.
- Status row lacked its own flex/gap rule; added explicit display, alignment, gap, fixed dot sizing, and stable metadata/percentage spacing.
- Inspector status primitive had no shared base display rule, allowing baseline inline formatting. Added inline-flex alignment and non-shrinking icon rules.
- NodeProgress component had no `.slb-node-progress*` declarations; added accessible track/indicator styles.
- `App` sampled `innerWidth` only once at mount, causing CSS overlays and event behavior to diverge after viewport resize. Now listens to `(max-width: 900px)` changes and closes the transient mobile drawer on transition into mobile mode.
- Source scan found all `var(--...)` references in CSS have a definition. Main import graph includes React Flow base, global tokens and feature CSS. No evidence of missing feature stylesheet imports.
- CSS specificity check: repaired styles use canvas-scoped selectors; existing semantic palette and active/dependency rules are retained. No global button rule in `index.css` removes display/layout; button font/color inheritance only. No `!important` added for the repair.
- Root cause not verified in browser: final computed display/background/border/rect/transform/overflow values; CSS cascade in running browser; Tailwind generated output interaction; actual zoom-scale readability; target viewport overflows.

## R01 validation status
- Implemented and Verified: source audit, missing node skin confirmed by grep, all CSS custom property references resolved by static scan, layout dimensions agree at 280×124 in source, production TypeScript/build.
- Implemented but Unverified: visual node/Inspector repairs and live responsive mode correction.
- Not performed: screenshots or browser inspection at 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 600×640, 390×844. No browser executable or Playwright/Puppeteer package was available in this environment.

# R02 — Premium Roadmap Node Redesign (2026-12-20)

## Implemented
- Replaced disconnected generic node content with consistent dark graphite cards for Root, Stage, System, Task, Asset, Milestone and Operations. Cards use 1px borders, 9px radius, opaque surfaces and restrained elevation/type accents.
- Single geometry source is `LAYOUT` in `src/lib/layout.ts`: fixed 288×148 for every node, including Root. React Flow nodes receive those dimensions and card surfaces fill the wrapper; child spacing/layout math uses the same constants. No geometry changes across zoom levels.
- Root presents the existing ProjectMark, product title, roadmap subtitle, configured game version, and source-derived overall progress.
- Stage shows type and ID, version, Current marker when configured, title, shared status icon/label, source-derived leaf-task percentage/progress, completed/total leaf tasks and direct-child count. Direct items and recursive task leaves are labeled separately.
- System shows type, priority, title, status, optional version, real child-derived progress and dependency count where present. Task stays compact. Asset reveals category/acquisition/resource count only from existing metadata. Milestone without child scope says “Scope not configured”.
- Shared `NodeStatus` is reused by nodes and Inspector; priority uses compact semantic badges. Expand/collapse is a dedicated keyboard-focusable button with aria-label, state, direct-child context, `nodrag`/`nopan`, and no node-inspection click path.
- Semantic zoom uses existing mode helper with thresholds revised to Detailed ≥0.80, Compact ≥0.45, Overview <0.45. Mode is updated on React Flow `onMoveEnd`; unchanged mode is referentially stable and node geometry never changes. No update/re-render is requested for each zoom pixel. Node summaries use the existing WeakMap-cached statistics helper rather than each component repeatedly traversing the full data tree.
- Long titles are constrained to two lines with ellipsis/overflow wrapping and native title tooltip; footers remain allocated within the fixed card box.
- Added the development-only synthetic gallery at `/?node-visual-preview=1` for all seven node types, representative statuses and long-title samples. It is dynamically imported only in Vite development and absent from production output; it was not browser-rendered in this environment.

## Verified
- `npm run build` passed after the node/zoom/layout implementation (strict app and Vite config TypeScript checks plus production Vite build).
- `git diff --check` passed. Production output scan confirmed no `NodeVisualPreview`/gallery route references.
- Source confirms the geometry source and React Flow node dimensions match; no browser DOM measurements were available.

## Pending verification / limits
- Browser screenshot/computed styles, zoom 100/90/68/50/25%, long-title examples, hover/keyboard interaction and all viewport rendering remain Pending Verification: this environment has no browser executable or Playwright/Puppeteer package.
- The canonical project dataset was not modified for the visual gallery. The dev-only sample gallery exists but was not visually checked or screenshotted. Existing content remains provisional, not approved production roadmap data.
- Compact/overview styles trade secondary details for title/type/status/structure. Physical glyphs still scale with React Flow's viewport transform; semantic hiding improves information selection but cannot guarantee readable pixel font size at extreme zoom without a viewport-scaled overlay.

# R03.2B — Focus Branch & Structural Navigation (2026-12-20)

- Implemented Focus Branch as temporary view state, not data edits or a separate route. The canvas reuses `buildLayout`/the existing engine with one source subtree root; unrelated main-sequence nodes are omitted and actual node type/ID remains unchanged. Focus entry expands the target's immediate children and fits only visible local bounds.
- Added bounded eight-entry FocusSnapshot history preserving expansion IDs, filters, stage-only view, active/selected IDs, Inspector tab, pre-filter expansion state and exact viewport. Nested focus restores one parent level; Back to Master restores the oldest snapshot; invalid IDs safely fall back. Global Search/Related/Inspector navigation outside focus suspends the current Focus snapshot and displays a Return to Focus action.
- Added focus breadcrumb (Master Roadmap, ancestor navigation, truncation, local task progress), context menu for right-click node actions (details, focus/fit branch, expand/collapse, copy ID/link), and selected-node Focus Branch toolbar entry as keyboard/touch alternative.
- Added Stages Only, Collapse All, Level 1–4, Expand All depth menu; Focus mode adds Level 0 and computes levels relative to focused node. Preset reflects exact expansion state or Custom. Stage-only hides children while retaining expansion state.
- Branch operations mutate only the expansion Set; local progress counts unique task leaves only. Dependencies/assets remain original/global and are not pulled into local geometry. Navigating to an external dependency keeps links and offers return to the prior focus. Local layout uses only the requested subtree.
- Verification: synthetic structural-navigation tests 3/3, viewport tests 3/3, geometry tests 14/14; production build and `git diff --check` pass. No external dependencies added.
- Browser interaction/visual verification of context menu, focus/restore, filters/search, Inspector, branch progress and mobile touch alternative remains Pending. Full notes: `R03.2B-IMPLEMENTATION-NOTES.md`.

# R03.2A — Smart Viewport & Navigation Engine (2026-12-20)

- Audit found camera commands split across focus `setCenter`, Fit `fitBounds`, shortcuts, and Zoom Controls; initial `(0,0,0.9)` was followed by a hardcoded Root focus. No resize compensation existed. Navigation already funnels through `revealNode` for ancestor expansion/filter clearing, and direct links use `#node=<id>`.
- Centralized camera requests in `ViewportController`: explicit navigation > Fit > zoom > layout compensation > resize. Latest same-priority request supersedes stale requests; user pointer/wheel cancels active camera animation. All manual zoom controls/shortcuts route through the arbiter.
- Initial readable view remains 90%, framing Root/opening spine with top room; it does not fit the whole roadmap. Direct node links supersede initial focus. No viewport restoration is implemented.
- Navigation waits for React Flow initialization and synchronous current layout, keeps a target already visible at current zoom, otherwise centers it and raises zoom below 55% to 95%. Ordinary node click remains Inspector-only. Fit uses visible layout bounds with 16% padding. Configured zoom limits are now 8%–200%.
- Expand/collapse preserves clicked node's logical origin using one post-layout translation only when its origin changes; it never zooms or fits. ResizeObserver observes actual canvas size and compensates only enough to keep a clipped active node visible after Sidebar/Inspector sizing changes.
- Semantic zoom: Detailed ≥85%, Compact ≥55%, Overview ≥25%, Structure <25%, with 2.5-point hysteresis. Overview title text gets bounded CSS compensation without changing card dimensions or running layout; Structure hides microtext while retaining type/status/selection silhouettes and necessary stage labels/expand affordance.
- Added pure viewport/semantic tests and branch-side stability regression. Verification: `npm run test:viewport` 3/3, `npm run test:layout` 13/13, `npm run build` passed, `git diff --check` passed. Dev server HTTP smoke returned 200; this is not browser verification.
- Browser screenshot/1440×900 rendering, node click/Inspector, wheel/pan, anchor stability, resize compensation, direct-link sequencing, semantic text at 26%, reduced-motion rendering and mobile behavior remain Pending Verification. Details in `R03.2A-IMPLEMENTATION-NOTES.md`.

# R03.1 — Roadmap Layout Engine & Structural Architecture (2026-12-20)

## Audit and architecture
- Existing pure layout engine supported recursion, bottom-up height measurement and stable source order, but allocated only by visible subtree height. Collapsing branches could shift side assignments, arbitrary dimensions were not configurable, and main/root vertical extent calculations assumed a universal card. Existing overlap coverage was limited and the previous stage-pairing expectation no longer described the new lane model.
- Kept the project’s own pure engine; no graph-layout dependency added. `mainSequence` defines the ordered spine (Root, stages/milestones and Operations); parent/child arrays exclusively define branch structure. Dependencies, shared asset usage and reverse links remain separate and are added only in decoration/metadata layers.
- Full structural tree is validated for duplicate IDs and cycles. Potential full-source subtree heights allocate each main node's children deterministically to whichever side has lower accumulated height; sibling-gap overhead is excluded from the balance score. These side assignments do not depend on expanded state. Visible expanded subtree heights are measured separately, collapsed descendants have no geometry/edge, and their space is reclaimed.
- Children of a branch continue outward on that branch's side and stack in source order by measured subtree height. Main items retain their original ordered spine position; expansion changes downstream vertical positions but does not relocate unrelated main items horizontally.
- `layoutRoadmapTree` accepts node-specific `getSize` or width/height and returns sizes with logical canvas positions/bounds. The product currently uses a central uniform 288×148 size for every node type, matching React Flow node dimensions and CSS 100%-fill wrapper. Zoom changes content/semantic mode, not logical geometry. Root-to-first-stage gap derives from Root height + configured main gap.
- Main dimensions/spacing: 288×148 node; 88 main gap; 80 branch gap; 40 sibling gap; 96 boundary-to-boundary horizontal gap. Shared spine’s left edge is x=0 (visual centerline x=144). Spacing is dynamic relative to configured actual node widths.
- Layout should run on structural data/visibility, expanded state, filter and stages-only view changes. Selection, dependencies, hover, pointer move, pan/normal zoom, tooltips and Inspector presentation decorate or operate on viewport without changing geometry. Existing canvas memoization and HOTFIX 01 click/selection handling are preserved. Existing collapse handling changes selection to a visible ancestor when needed.
- Engine uses recursive JS functions (no hard-coded depth limit); sufficiently extreme acyclic depth remains limited by the runtime call stack. Source objects/relations/progress are not mutated.

## Isolated synthetic QA
- `tests/layout-engine.test.mjs`: 12 deterministic Node tests, no production roadmap fixture edits or added dependencies.
- Scenarios: collapsed/expanded trees, 7 and 24 child wide branches, nested systems with multiple descendants, depth 12, highly unbalanced branches, three expanded main stages, mixed dimensions, repeatable 500/1000 nodes, and cross-stage/shared/reverse dependency relations.
- Validation checks actual pairwise axis-aligned rectangle overlap in all geometry scenarios, finite/missing/duplicate IDs and dimensions, bounds containment, edge endpoints, cycle failure, collapse space reclamation, stable expand/collapse/re-expand geometry, filter visibility and spine order.
- Most recent R03.1 suite run: 13/13 passed after adding branch-side stability regression. Latest sampled core timing in that run: 500 nodes 3.73 ms, 1,000 nodes 3.08 ms (Node v22.22.3; excludes React render; timing varies and is not a benchmark claim).

## Verified / not performed
- `npm run test:layout`: 13/13 passed.
- `npm run build`: strict TypeScript checks and Vite production build passed.
- `git diff --check`: passed after final check (confirm again before handoff).
- No browser visual verification was performed. 1440×900 collapsed, one-stage, deep, three-stage, unbalanced, 500/1000-node screenshots and rendered DOM sizing remain unverified. No actual React Flow browser rectangles or edge appearance are claimed.
- The tree engine is recursive; tested depth is 7 and width is 1,000, not thousands of nesting levels. Truly pathological depth could reach JavaScript call-stack limits.
- Expand/collapse animation moves all impacted nodes for graphs ≤160; large graphs switch immediately. No browser frame-time test or worker offload was run. Performance remains synchronous, and >1,000 nodes have not been timed here.
- Right/left branch grouping is deterministic greedy height balancing, not a global optimum. Children of an already branched subtree extend outward in its assigned direction to avoid crossing the trunk; extremely asymmetric deep trees can still be visually wide/tall.

# HOTFIX 01 — Critical Node Interaction Repair (2026-12-20)

## Reproduction and root cause
- Real-browser reproduction, pointer event recording, `elementFromPoint`, computed-style inspection and Inspector screenshots could not be performed: no browser executable or browser automation/DOM package is installed here.
- Source-level cause is directly confirmed against installed `@xyflow/react` **12.12.1** (manifest range `^12.4.4`): React Flow's `NodeWrapper` sets inline `pointerEvents` to `all` only if the node is selectable, draggable, or the React Flow wrapper has a registered click/mouse callback; otherwise it sets `none`. Before this hotfix the app set node and global selectable/draggable flags false, disabled focus, and did not register `onNodeClick` / node hover callbacks. The custom node's *internal* button `onClick` does not count in that wrapper predicate. Thus the wrapper source path yields `pointer-events: none`, preventing the internal handler and causing clicks to reach the canvas underneath. Computed browser value remains Pending Verification.

## Repair
- Registered a typed React Flow `onNodeClick` handler in `RoadmapCanvas`; it sends `node.data.item` through the existing `onInspect` → App selection/Inspector path.
- Removed custom node main-button click callbacks to avoid duplicate selection/Inspector opens; native buttons remain keyboard-operable, and their click bubbles to the single React Flow handler.
- Added React Flow's recognized `nopan` class to each node wrapper (including Root) so pointerdown anywhere on the card is not interpreted as canvas pan. Node positions remain non-draggable, connections disabled, and edge reconnect disabled.
- Expand remains a separate sibling button; it stops propagation, has its own callback, and wrapper `nopan` prevents canvas pan. It cannot open the Inspector.
- Kept `elementsSelectable={false}` and node `selectable={false}`; app-owned active/selected styling remains the selection model. No CSS pointer-events override or broad event suppression was added.
- The dev-only node preview registers its own React Flow click callback too.

## Hotfix validation
- `npm run build`: passed strict app/config type checks and production build.
- `npm run test:layout`: 13/13 geometry tests passed; these do not simulate pointer events.
- `git diff --check`: passed.
- Manual browser cases 1–11, 50/68/100/125% zoom, pointerdown/up/click observation, DOM hit testing, computed `pointer-events`, Inspector appearance, overlay behavior, and pan-vs-click remain **Pending Manual Browser Verification**. Do not report the critical interaction as runtime-verified until directly clicking Pre-Production and its expand button in a browser.

## R04.2 — Relationship Engine (current workspace)
Implemented: optional one-way relation declarations and normalized reverse indexes; required-only readiness/cycle checks; filtered canvas logic edges and persisted Connections controls; Related Inspector sections; Compact Focus Root title-space adjustment; named side ports for nested structure paths. No production game relationship records or dependencies were added.

Verified in this workspace: `npm run build`; `node --experimental-strip-types --test tests/relationship-index.test.mjs` (4); `npm run test:layout` (14); `npm run test:viewport` (3); `npm run test:navigation` (3). 500/1000 node timing logs belong to existing structural-layout tests and are not a relationship-rendering benchmark.

Pending: actual browser checks at 50/54/55/56/59/60/65/100%, visual edge routing and screenshots; menu outside-click/Escape behavior in browser; hover tooltips and precise geometry remain unverified. Relationship hover interaction, path obstacle avoidance, and shared logic-edge consolidation are not implemented.

## R05.1 — Professional Workspace Refinement (current)
Implemented: source-derived stage/milestone sidebar tooltips; separate Current Development Stage and Viewed Stage indicators; selection-aware sidebar navigation scrolling and group reveal; project overview active state; responsive status hierarchy; focus-return behavior for the mobile sidebar; disabled/failure feedback for fullscreen; compact shell rules for low-height and narrow viewports. Global task progress now counts unique task leaves rather than all leaf node types. Fullscreen uses the browser API and canvas container resize is observed.

R04.3 audit result: basic structural Selected Path ancestor highlighting is implemented. Relationship Explorer, Explore from Here, Explorer Depth, and Explorer Exit Restoration are absent. Inspector selection/navigation and R04.2 relationship-type indexes are implemented. Dependency cycle diagnostics use iterative traversal. None of those R04.2/R04.3 UI behaviors has been browser-verified here.

Verified: production build and automated suites are listed in the current delivery response. Dev server returned HTTP 200. No browser rendering, screenshots, console, fullscreen-permission, or responsive viewport automation was performed. The optional Netlify badge was not found in application source/config; a preview overlay outside the app cannot be controlled by repository code.
