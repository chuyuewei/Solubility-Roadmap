# SOLUBILITY — Development Roadmap | Project Brief

## Product intent
Build a dedicated, static, read-only, interactive development roadmap workspace for the solo development of **Solubility**, a Roblox semi-serious facility / military / containment roleplay game. This is a private-purpose project tool, not a SaaS, public marketing site, or generic project manager. The roadmap must help plan work from pre-production through release and ongoing live operations. Do not create lore, story, or fiction-writing content.

## Confirmed project facts
- Roblox / Roblox Studio / Luau; roleplay; facility, military, containment themes.
- Development has not started; game version is `v0.0.0`; developer is Solo + AI.
- References (SCPRP, SSRP, CLFR) inform feature completeness and RP experience only; do not copy their designs.
- Undecided: avatar rig, camera restrictions, device targets, server capacity, departments, entities, economy, monetization, budget, schedule. Represent these as open decisions, never settled facts.

## Core product constraints
- One project, one static roadmap; data lives in TypeScript source and is deployed from GitHub to Netlify.
- No authentication, accounts, roles, database, backend/API, SaaS, collaboration, online editing, AI chat/API, comments, or unrelated dashboard/Kanban.
- Local storage may retain UI preferences only (sidebar, inspector size, grid/minimap, recent nodes, etc.). Roadmap content and completion status are source-controlled data.
- No credentials or secrets in frontend. Add noindex/nofollow, but never imply this provides access control.
- Build: `npm run build`, publish `dist`, Node 22. Keep `node_modules` out of source control.

## Experience and design
Desktop-first full-screen dark workspace inspired by Linear, Vercel, Figma, shadcn and developer tools. Restrained surfaces, fine borders, strong hierarchy and high information density. Avoid gradients, neon/glow, excessive glass, gratuitous animation, giant marketing headings, emoji icons and fake controls. English UI and node titles, Chinese explanations, English technical terms/keywords; Geist + system Chinese fonts.

Workspace areas: compact header; collapsible project/sidebar navigation; roadmap canvas; resizable right Inspector; concise status bar. Provide project summary, computed progress, stages and milestone navigation, global search, filters, canvas controls and project overview without turning overview into a separate dashboard.

## Roadmap engine
The canvas is the central feature. Support pan, zoom, fit/reset, zoom controls, minimap, grid, fullscreen, auto-layout, focus/reveal node, expand/collapse, stage-only view, dependency visibility and semantic zoom. It is a viewer, not a graph editor: users cannot persistently rearrange nodes. Support deeply nested nodes and DAG dependencies; keep layout readable, non-overlapping and suitable for hundreds/thousands of nodes. Main hierarchy edges differ from dependency edges; selected-node relationships should be emphasized without overwhelming the graph.

Node types include root, stage, system/subsystem/feature/task, asset, milestone, operations, documentation and testing (may be consolidated). Statuses: not_started, in_progress, review, testing, completed, blocked, on_hold. Priorities P0–P3. Cards show concise title/type/status/priority/version/progress; detailed content belongs in Inspector.

## Inspector and navigation
Clicking a node opens its details in-place. Support Overview, Tasks, Resources and Related views (asset-specific production/source details when applicable), breadcrumb, history, copy ID/link, direct-link deep linking, resize and internal scrolling. A direct URL such as `#node=SYS-...` must expand ancestors, focus/select the node and open Inspector. Only render sections with configured content. Related references should navigate to their target nodes.

## Search, filters, overview
Global Ctrl/Cmd+K search over titles, IDs, Chinese descriptions, keywords, versions, types, tasks and resources. Keyboard navigation, Escape, recent nodes and reveal selection; avoid shortcut handling while typing/IME composition. Filters combine status, priority, type, stage, version and useful quick filters; retain ancestors as context and restore previous expansion on clear.

Project overview should compute actual progress, next ready tasks, milestone scope completion and dependency health. Diagnostics should detect duplicate/missing IDs or references, self/circular dependencies, malformed URLs, invalid asset references and inconsistent parent/child completion. Findings navigate to the affected node. No fabricated stats or progress.

## Assets and dependencies
Assets are first-class nodes integrated into the same roadmap, each with one stable ID. Model category, acquisition method, license/verification, source/author, specs, tools/formats, search terms/platforms, production pipeline, integration and maintenance as optional, category-appropriate fields. Acquisition (custom/search/free/paid/modify/commission/AI-assisted/placeholder/reuse) must not be confused with license permissions. Provide useful platform search links only when real/stable; safely encode search terms, allow keyword copying, never assume free means licensed, and never crawl or download assets.

Use IDs for dependencies and asset links; compute reverse dependents/used-by links. Distinguish hard dependencies from related resources; allow prototypes with placeholder assets. Detect cycles and invalid references. Avoid serializing unrelated work into a single chain.

## Progress and milestones
Compute progress from unique leaf tasks; aggregate parent progress without double counting. Keep recurring live-operations tasks outside release completion. Milestones reference existing IDs rather than duplicate task records. An unscoped milestone explicitly says “Scope not configured”; do not invent a percentage. Ready-task recommendations account for status, priority and dependencies.

## Data and delivery
Keep types/data separate from view components and organize stage data modularly. IDs must be stable and all relations resolvable. The current implementation phase should use representative test data (nested levels, statuses, priorities, assets, cross-stage dependencies, long Chinese copy, links and empty states), not prematurely claim a complete, approved game plan. Avoid locking in undecided design choices.

Deliver a complete runnable React + TypeScript + Vite application using React Flow (`@xyflow/react`), Radix/shadcn-style primitives and Lucide. Include `package.json`, TypeScript/Vite/Tailwind setup, Netlify config, `.gitignore`, README and deployment/data-editing guidance. Validate the production build and fix errors; all visible controls must perform real actions. Respect reduced motion and responsive layouts; prioritize desktop while keeping mobile usable.

## Acceptance
- `npm run build` succeeds; no missing imports or invalid dependencies.
- Workspace renders without blank screen; navigation, canvas, Inspector, links, search and filters work.
- Computed progress and diagnostics derive from real source data.
- No dead-end controls, fake metrics, login/backend, or claims of privacy from noindex.
- Repository contains no `node_modules` or generated build artifacts.

## Phase 00 guardrail — current repository data is provisional
The existing repository already contains ten stage modules and milestone drafts. Their presence does not mean the owner approved the full game roadmap. Until a later explicitly scoped roadmap-authoring phase, treat the existing material as provisional/test content; do not expand it into a supposedly final game plan or resolve undecided product questions on the owner's behalf.

## Specification tensions and working interpretation
- **Personal/private intent vs static Netlify:** a static Netlify URL is public by default; noindex is not privacy protection. Never include secrets; any real access restriction must be handled by hosting controls outside this app and explicitly approved.
- **Formal roadmap deferred vs existing stage/milestone data:** preserve the current source but classify it as provisional. Do not bulk-fill or claim owner approval before a specific future authoring task.
- **Stage path vs parallel work:** stages communicate navigation/order only. Explicit dependency IDs—not stage adjacency—determine blockers.
- **Progress vs continuous operations:** recurring live-ops work must not keep initial release progress permanently incomplete; calculate release and operational scopes separately when implemented.
- **Milestone visibility vs valid completion:** milestones need explicit task-ID scope before progress is meaningful; absent scope must read “Scope not configured.”
- **Large interactive graph vs predictable layout/performance:** correctness/readability and sensible collapsed views take precedence over showing every node at once; validate with deep and large generated data before claiming scale.
- **Requested UI kit vs current primitives:** use Radix and local shadcn-style components where they fit; the presence of `components.json` does not mean shadcn CLI or every shadcn component is installed. Avoid adding packages without need.

## Persistent development rules
- Preserve existing functionality and inspect impacted modules before changing them.
- Do not widen TypeScript types, disable checks, or remove features to hide failures.
- Do not make unrelated broad refactors or add dependencies without a demonstrated need and a recorded decision.
- Report implementation separately from build/runtime/browser verification; only state tests that were actually executed.
- At the end of each requested phase, update `DEVELOPMENT_STATUS.md` and relevant records; keep implementation modular across data, UI, business logic, layout, search and config.
