# Asset production workflow data (R07.3)

Production state remains source-owned, read-only roadmap data. Define each production task once as a real structural child of its Asset (`RoadmapItem.children`); phase groups contain only those stable task IDs. Task progress is computed from unique task leaves using the existing completion rule. Templates are guidance and never create Task records or count toward project progress. A production reference to a missing ID is shown as a configuration issue, not silently counted as completed.

`src/lib/asset-production.ts` contains the current template registry, tool registry, selectors, metric validator and production brief formatter. Templates currently cover custom 3D model, external acquisition, material/texture, audio and generic fallback. These are references, not production records. The current roadmap has 15 nodes typed `asset`, with production metadata present only on some records. Examples below are typed authoring patterns and are deliberately not inserted in production data.

## Model Asset with real task children and phases

```ts
import type { RoadmapItem } from "@/types/roadmap";
export const sampleModel: RoadmapItem = {
  id: "AST-EXAMPLE-MODEL", title: "Example Model", type: "asset", status: "not_started",
  description: "Source-maintained design description.", version: "v0.2.0",
  children: [
    { id: "TASK-EXAMPLE-REF", title: "Reference collection", type: "task", status: "not_started", description: "Collect approved reference material." },
    { id: "TASK-EXAMPLE-MESH", title: "Mesh modeling", type: "task", status: "not_started", description: "Create and review the source mesh." },
  ],
  asset: { category: "Model", acquisitionMethod: "custom", productionMethod: "manual", assetVersion: "1.0.0",
    production: { workflowId: "custom-model", productionTools: [{ toolId: "blender", role: "Modeling and UV" }],
      phases: [{ id: "prep", title: "Preparation", taskIds: ["TASK-EXAMPLE-REF"] }, { id: "model", title: "Modeling", taskIds: ["TASK-EXAMPLE-MESH"] }],
      metrics: [{ id: "triangles", label: "Triangle count", unit: " tris", target: 3000, actual: 2400, comparison: "max" }],
      deliverables: [{ id: "source", title: "Source model", category: "source", suggestedFilename: "ExampleModel.blend" }],
      importRequirements: ["Validate scale and pivot in the target project."], integrationRequirements: ["Verify placement in the owning system."],
      testingNotes: ["Inspect geometry and visual appearance."], acceptanceCriteria: ["Recorded actual count remains within the configured budget."] } }
};
```

## External asset / unverified license

```ts
const externalAsset: RoadmapItem = {
  id: "AST-EXAMPLE-EXT", title: "External Example", type: "asset", status: "not_started", description: "External candidate under review.",
  asset: { category: "Model", acquisitionMethod: "external", sources: [{ platform: "Provider", name: "Candidate", licenseStatus: "unverified" }],
    production: { workflowId: "external-asset", phases: [{ id: "review", title: "Verification", taskIds: ["TASK-EXAMPLE-REVIEW"] }] } },
  children: [{ id: "TASK-EXAMPLE-REVIEW", title: "Review source and rights", type: "task", status: "not_started", description: "Review source and terms before use." }],
};
```

## Audio metadata

```ts
const audio: RoadmapItem = {
  id: "AST-EXAMPLE-AUDIO", title: "Example Sound", type: "asset", status: "not_started", description: "Audio asset requirements.",
  asset: { category: "Sound Effect", production: { workflowId: "audio", metrics: [{ id: "duration", label: "Duration", unit: " s", maximum: 3, actual: 2.2, comparison: "max" }], integrationRequirements: ["Validate playback in context."] } },
};
```

## Legacy Asset without workflow metadata

```ts
const legacy: RoadmapItem = {
  id: "AST-LEGACY", title: "Legacy asset", type: "asset", status: "not_started", description: "Existing description.",
  children: [{ id: "TASK-LEGACY", title: "Existing work", type: "task", status: "not_started", description: "Existing task." }],
};
```

Its real children remain available as ungrouped tasks. No template steps are inserted.

## Template authoring

Add a `WorkflowTemplate` in `WORKFLOW_TEMPLATES` with a stable `id`, display `label`, matching category strings and suggested phase guidance. Template phase entries do not have task IDs. To create real phased workflow data, first author real children under the Asset, then reference their exact IDs from `asset.production.phases`. Avoid repeated/overlapping task references; diagnostics are surfaced. `PRODUCTION_TOOLS` IDs are referenced from `productionTools`; links are presentation only and do not launch or install tools.

`metrics` distinguish target/budget from actual measurements. Missing actual is “Not measured”; invalid negative/non-finite values and reversed ranges are flagged. Validation is a local numeric comparison, not automatic Blender/Studio inspection. Deliverable `recordedStatus` is a manually authored fact and does not create a task or prove file existence unless a maintainer has verified it.

No webpage action changes task status. `Copy Production Brief` exports real phases/tasks, progress, technical values, deliverables and configured requirements; suggested workflow content is explicitly marked as template guidance when no tasks are configured.
