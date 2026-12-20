# Data Validation & Authoring Contract

This is the current repository contract, not a second schema. Canonical TypeScript definitions are in `src/types/roadmap.ts`; project metadata is `src/config/project.ts`; Stages are `src/data/stages/*.ts`, assembled by `src/data/roadmap.ts`; Milestones are `src/data/milestones/`; assets are `RoadmapItem` records with `asset` metadata in roadmap data. Search platform configuration and resource links should follow existing types and modules; there is no project-level health policy registry for authors yet.

## Core fields

`RoadmapStatus` and `RoadmapPriority` are defined in the type module. A normal item has a stable unique `id`, non-empty `title`, `description`, `type`, and valid `status`; optional `priority` is P0–P3. `children` represents exclusive structural ownership, not a reference. Use `dependencies` only for Required prerequisites; `recommendedDependencies` is advisory. `relatedIds`, `integrationIds`, asset references, and milestone scopes are not hard prerequisites. Aggregate prerequisite completion uses the R09.1 unique actionable descendants.

```ts
import type { RoadmapItem } from "@/types/roadmap";
export const prerequisite: RoadmapItem = {
  id: "EX-PREREQ", title: "Prepare shared interface", type: "task",
  status: "not_started", description: "Define the interface contract.", priority: "P1",
};
export const feature: RoadmapItem = {
  id: "EX-FEATURE", title: "Door interaction", type: "feature",
  status: "not_started", description: "Implement authorized door interaction.",
  dependencies: [prerequisite.id], recommendedDependencies: ["EX-OPTIONAL-HINT"],
  children: [{ id: "EX-API", title: "Implement interaction API", type: "task", status: "not_started", description: "Add the interaction contract." },
    { id: "EX-UI", title: "Implement interaction prompt", type: "task", status: "not_started", description: "Show the prompt; may proceed in parallel." }],
};
```

Do not reuse a child under multiple parents. To express a shared asset, refer to its ID in the consumer's asset reference metadata rather than placing the asset structurally under multiple parents. A Milestone uses its `scopeIds` and optional `scopeMode` according to `src/lib/milestone-progress.ts`; fixed scope should name terminal actionable task IDs. Scope completion is distinct from approval.

## Assets, production, provenance, technical and lifecycle records

Asset, provenance, production, lifecycle, migration and maintenance types are documented inline in `src/types/roadmap.ts` (`AssetMetadata`, `AssetProductionMetadata`, `AssetSource`, `AssetLicenseRecord`, `AssetPermission`, `AssetUsageRecord`, `AssetVersionRecord`, `AssetReplacementRecord`, `AssetMigrationRecord`, `AssetMaintenancePolicy`, `AssetMaintenanceRecord`). Production phase `taskIds` must point to real roadmap work. Example metric shape: `{ id: "triangles", label: "Triangle count", unit: "triangles", comparison: "max", target: 3000, actual: 0 }`; zero is a numeric value, while omitted `actual` is unmeasured. Permission values are explicit `allowed`, `conditional`, `restricted`, `prohibited`, `unknown`, `not_applicable`; do not infer permission from `free` or a URL. Replacement and migration are separate; migration records retain explicit consumer IDs.

Resource URL schemas vary by record and existing UI; use only HTTP(S) for external links, never put credentials in URLs. Internal navigation IDs are not external URLs. No automatic remote reachability check occurs.

## Examples and outstanding contract work

`src/data/examples/readiness-authoring.example.ts` is a typechecked isolated dependency example; `src/data/examples/progress-authoring.example.ts` covers progress. Neither is formal project data. A complete single author fixture spanning a Stage, nested Feature, shared Production Asset, third-party source, metric, and Milestone has not yet been added. No per-type documentation policy is currently configured; missing optional prose is not treated as an issue.

For a missing Required target, edit the owning node's `dependencies` to a valid unique ID (or remove only after confirming it is no longer required), then run build/readiness/health tests. To avoid double counting, place a deliverable under one structural parent and use explicit cross-references for shared use. Keep migration scope fixed in lifecycle data; never infer completion from a shrinking consumer list. See `docs/DEPENDENCY_AUTHORING.md`, `docs/MILESTONE_AUTHORING.md`, and `docs/READINESS_ENGINE.md` for detailed existing semantics.
