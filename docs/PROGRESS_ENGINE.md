# Progress Engine and workload authoring

The roadmap's TypeScript is the business-data source of truth. Progress selectors are pure/read-only and do not write status, approval, or project data to localStorage.

## Work semantics and compatibility

`RoadmapItem.workKind` optionally overrides workload classification:

- `deliverable`: count a terminal Roadmap node as one one-time task, even if its type is `system`, `asset`, or `operations`.
- `recurring`: report its stable ID separately; exclude it from one-time delivery progress.
- `informational`: exclude it from tracked work.

Legacy default is conservative: terminal `type: "task"` with no override counts as a deliverable. Any node with children is an aggregate container, not another task. A terminal `stage`, `system`, `asset`, `milestone`, `operations`, or `root` is not implicitly work. Empty containers therefore add nothing. Explicit `workKind: "deliverable"` is the supported route for standalone work of another type. A container also marked deliverable is diagnosed as contradictory; its children remain counted, and the parent does not double-count.

Only structural `children` define ownership. Required/recommended dependencies, `assetIds`/usage, Related, Integration, asset family/version/replacement, migration records, resources and milestone membership never add tasks to a consumer. A shared Asset stays counted under its structural owner exactly once. Production phase records refer to stable Roadmap Task IDs; templates, checklists, metrics, deliverables, licenses, sources and usage records are not automatically tasks.

## Aggregation and statuses

`createWorkAnalysis` iteratively indexes the canonical structural roots and records duplicate IDs, repeated/cyclic object references, unknown statuses and authored parent Completed/incomplete-child inconsistencies. It retains the first stable ID for safe lookup and does not rewrite business status. `getActionableTaskIds(nodeId, index)` returns unique countable terminal descendants; `getProgressSummary(ids, index)` deduplicates IDs and returns task IDs, total, completed, remaining, exact ratio and mutually exclusive status counts. Unknown states remain incomplete and are visible in `unknown`; `remaining = total - completed`. Only `completed` is completed. No partial status weights are invented.

Equal-weight ratio is `completed / unique task count`; no parent is counted in addition to descendants, and sub-system percentages are never averaged. `formatProgressPercent` is the common display formatter; incomplete work cannot round up to 100%, and nonzero values below the displayed precision use `<1%`/`<0.1%`. Empty task scope is represented by a `null` ratio and UI context such as “No tasks configured” or “—”; no 0/0 percentage bar is rendered. These are tasks completed, not estimated development time.

Global Project / Stage totals come from TypeScript structural data, never canvas projection or DOM. Expand/collapse, filter, Focus, pan/zoom, search, Explorer and Inspector do not mutate the business index or global progress. `src/lib/roadmap-progress.ts` builds one analysis and bottom-up cached summary per source node; milestone union uses sets. Workload summaries are not rebuilt for each card render.

## Operations and version ranges

A recurring node is an activity record, not a generated calendar occurrence; the project can list its stable ID but does not fabricate execution counts/schedules. One-time tools/features within Live Operations are included if authored as task leaves or explicit deliverables. The formal data currently has no recurring records.

The type-checked example in `src/data/examples/progress-authoring.example.ts` demonstrates a nested System, Work Tasks, a real Asset production task tree, two consumers, a dynamic milestone, a fixed milestone, a one-time Live Operations tool and a recurring operation. It is isolated and not imported into formal data.

## Local synthetic smoke benchmark

`npm run test:progress-engine` runs generated flat groups at 100/500/1000 total nodes with nested aggregate roots and unique Task leaves; a local Node v22.22.3 run measured 0.29 ms, 2.16 ms and 5.80 ms respectively for analysis + task-ID collection + status summary. These are one-run local smoke timings, not browser/render, Milestone-scale, production performance guarantees or R10 acceptance results. The same suite separately verifies a 2,500-level structure without recursion overflow.
