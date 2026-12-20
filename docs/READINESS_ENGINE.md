# R09.2 Readiness Engine (implementation status: partial)

Readiness is a read-only computation over the same TypeScript roadmap and the R09.1 stable leaf-work rule. It does not write or modify authored status. `src/lib/readiness.ts` exports `analyzeReadiness`, `readinessCounts`, and `recommendReadyTasks`; analysis is built once by the current Project Overview, Search, and Asset Production modules. There is no external service or new dependency.

## Authored status versus computed readiness

Authored `RoadmapItem.status` remains source-controlled (`not_started`, `in_progress`, `review`, `testing`, `completed`, `blocked`, `on_hold`). Computed states are mutually exclusive: `completed`, `blocked`, `on_hold`, `invalid`, `active`, `waiting`, and `ready`. Active is also retained as `isActive`, so an active task with bad dependency configuration remains visible as active while its primary state can be Invalid. Completed keeps its authored meaning even if diagnostics exist.

Priority order: Completed → own/explicit ancestor Blocked → own/explicit ancestor On Hold → Invalid configuration/cycle → Active → Waiting (not started with unmet Required) → Ready. Unknown non-completed statuses do not become Ready. Waiting is not Blocked. Ready means only that configured hard prerequisites pass; it is not a claim of technical, asset-license, or release validation.

## Work and relationships

Only R09.1 actionable terminal work items enter the primary classification; recurring and informational records, containers, and relation-only references do not. Required `dependencies` affect readiness. `recommendedDependencies`, `relatedIds`, `integrationIds`, asset references, milestone membership, and structural ownership do not.

Dependencies may target a real actionable work item or a non-empty aggregate with actionable descendants. An aggregate is satisfied only when its unique actionable descendants are Completed; the aggregate's own status cannot substitute for incomplete children. Empty/unsupported targets, missing IDs, self-dependencies, and required cycles are diagnostics and prevent Ready. Repeated required references are deduplicated while repeated authoring is diagnosed. Current milestone-specific gates, formal approval modes, and asset validation gates are not supported.

Optional `dependencyScope: "descendants"` on an aggregate explicitly makes its required dependencies effective for descendant work. Default/self scope does not inherit. Duplicate direct and inherited targets count once and preserve source IDs in `dependencySources`. Optional `executionPolicy: "descendants"` explicitly propagates an ancestor's Blocked or On Hold state; ordinary incomplete parents have no such effect. No current business data was changed to author these policies.

## Impact definitions

- **Direct dependents**: unique tasks directly affected by the effective task-level Required graph (aggregate dependencies are expanded to their real actionable leaves).
- **Immediate unlocks**: currently Waiting, Not Started dependents whose sole unresolved condition is the queried task, with no invalidity. It is a one-change counterfactual and does not mutate data. It excludes currently Ready, Active, Completed, Blocked, On Hold, and Invalid work.
- **Downstream impact**: unique transitive task dependents, including completed history; it is not a count of tasks currently blocked or immediately unlockable. Scalar counts are retained for sort order; full reachable IDs are materialized on demand rather than stored per task.

Cycles use iterative traversal to avoid recursion overflow. Direct cycle members are diagnosed; tasks downstream of a cycle are Invalid because a required prerequisite is invalid, but are not themselves reported as cycle members.

## Recommendation ordering

Only computed Ready actionable work is eligible. Deterministic ordering is priority P0→P1→P2→P3→unassigned, current stage, immediate unlock count, remaining downstream count, authored structural order, then stable ID. No dates, effort, cost, or opaque scores are inferred. Reasons currently exposed in the UI are concise factual summaries of priority/status and impact counts; richer reason-detail menus and target milestone ranking are not implemented.

## Scope, integration, limitations

Project Overview offers project, stage, and milestone scope plus priority filtering. Readiness for any selected item continues to evaluate full-project prerequisites; milestone scope uses R09.1 effective unique task IDs and displays unconfigured or partially unresolved scope explicitly. Waiting details show effective task prerequisites, completion state, direct/inherited source, and outside-selected-scope labels. A bounded chain preview is expandable per waiting row; it is not a full graph/Explorer. Project Overview has Next Tasks and Dependencies panels, plus a readiness summary in ordinary Inspector. Search supports `is:ready`, `is:waiting`, `is:active`, `is:blocked`, `is:on-hold`, `is:completed`, `is:invalid`, `is:has-unresolved-dependencies`, and `has:unresolved-dependencies`; `status:not-started` remains authored status. Advanced filter facets include computed readiness predicates.

Asset Production Next Action now consults the shared readiness records for formal roadmap task IDs, prioritizes Active work, then Ready work. A local fallback is retained for isolated callers/fixtures and uses only explicit required links. Phase order is not treated as a dependency.

This is not the complete R09.2 scope: the bounded chain preview does not replace a full relationship graph or Explorer, Project Overview command menus are absent, formal Current Target Milestone is not configured, section-level deep-link targeting is absent, aggregate-parent extra approval/blocker gates are not modeled, and the full fixture/performance matrix (only linear-chain readiness was smoke-measured) remains incomplete. Browser acceptance, screenshot matrix, and responsive/accessibility verification remain pending. Duplicate IDs are diagnosed by the readiness analyzer and invalidate ambiguous references. R09.3 is not started.

## Preliminary local performance smoke (not acceptance benchmark)
One local Node v22.22.3 run with synthetic linear required-dependency chains measured analysis at 100/500/1000/2000 actionable nodes: 3.1/22.0/68.8/261.5 ms. Readiness counts plus recommendation sorting took 0.4/0.2/0.4/0.9 ms. Full downstream IDs are materialized on demand; only scalar counts are retained for every node. This does not cover high fanout, deep aggregate expansion, render/pan/zoom, memory growth, or browser performance; it is not an R10 performance claim.
