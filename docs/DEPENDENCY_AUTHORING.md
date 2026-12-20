# Dependency Authoring Guide

The compile-checked fictional examples live in `src/data/examples/readiness-authoring.example.ts` (included in the strict app TypeScript check and never imported into production). Snippets below use the actual `RoadmapItem` type and existing fields. IDs are fictional documentation examples only; do not copy them into the production roadmap without confirming real ownership and intent. Dependencies are authored on the dependent work item, and list prerequisite node IDs. `status` values are the actual `RoadmapStatus` enum strings. Asset references and Required dependencies are intentionally distinct.

```ts
import type { RoadmapItem } from "@/types/roadmap";

// A. Atomic work with no configured prerequisites.
const setup: RoadmapItem = {
  id: "EX-SETUP", title: "Project Setup", description: "Example only.",
  type: "task", status: "not_started", priority: "P0",
};

// B/C. One or multiple hard prerequisites.
const interaction: RoadmapItem = {
  id: "EX-INTERACTION", title: "Door Interaction", description: "Example only.",
  type: "task", status: "not_started", dependencies: ["EX-SETUP", "EX-PERMISSION"],
};

// D. Recommended references never gate readiness.
const audio: RoadmapItem = {
  id: "EX-AUDIO", title: "Door Audio", description: "Example only.",
  type: "task", status: "not_started",
};
const interactionWithRecommendation: RoadmapItem = {
  ...interaction, id: "EX-INTERACTION-2", dependencies: ["EX-SETUP"],
  recommendedDependencies: [audio.id], relatedIds: ["EX-LOCKDOWN"],
};

// E/F. Explicitly propagate a System's prerequisites to all descendant work,
// or leave the default self-only scope so parallel children remain independent.
const inheritedSystem: RoadmapItem = {
  id: "EX-DOOR-SYSTEM", title: "Door System", description: "Container example.",
  type: "system", status: "not_started", dependencies: ["EX-SETUP"],
  dependencyScope: "descendants", children: [interaction, audio],
};
const parallelSystem: RoadmapItem = {
  id: "EX-PARALLEL", title: "Parallel Work", description: "Container example.",
  type: "system", status: "not_started", children: [setup, audio],
};

// G. Aggregate prerequisite: effective completion means every unique actionable
// structural descendant is Completed; parent status alone does not satisfy it.
const framework: RoadmapItem = {
  id: "EX-FRAMEWORK", title: "Framework", description: "Aggregate example.",
  type: "system", status: "not_started", children: [
    { id: "EX-F1", title: "Framework Part 1", description: "Example only.", type: "task", status: "completed" },
    { id: "EX-F2", title: "Framework Part 2", description: "Example only.", type: "task", status: "not_started" },
  ],
};
const consumer: RoadmapItem = {
  id: "EX-CONSUMER", title: "Consumer", description: "Example only.",
  type: "task", status: "not_started", dependencies: [framework.id],
};

// H. An Asset used as a hard prerequisite must be explicitly named in dependencies.
const keycard: RoadmapItem = {
  id: "EX-KEYCARD", title: "Keycard Reader", description: "Asset example.",
  type: "asset", status: "not_started", workKind: "deliverable",
};
const keycardIntegration: RoadmapItem = {
  id: "EX-KEYCARD-INTEGRATION", title: "Integrate Keycard Reader", description: "Example only.",
  type: "task", status: "not_started", dependencies: [keycard.id],
};

// I. assetIds documents use, but does not block.
const referenceOnly: RoadmapItem = {
  id: "EX-REFERENCE-ONLY", title: "Prototype with placeholder", description: "Example only.",
  type: "task", status: "not_started", assetIds: [keycard.id],
};

// J/K. Authored blockers and pauses are not inferred from dependencies.
const blocked: RoadmapItem = {
  id: "EX-BLOCKED", title: "Waiting for decision", description: "Example only.",
  type: "task", status: "blocked",
};
const paused: RoadmapItem = {
  id: "EX-PAUSED", title: "Deferred feature", description: "Example only.",
  type: "task", status: "on_hold",
};

// L/M. Dependencies can cross Stage ownership; milestone membership is not a gate.
const crossStageTask: RoadmapItem = {
  id: "EX-CROSS-STAGE", title: "Cross-stage integration", description: "Example only.",
  type: "task", status: "not_started", dependencies: ["EX-SETUP"],
};
const milestone: RoadmapItem = {
  id: "EX-MILESTONE", title: "Example milestone", description: "Example only.",
  type: "milestone", status: "not_started", scopeIds: ["EX-CROSS-STAGE"], scopeMode: "fixed",
};

void [interactionWithRecommendation, inheritedSystem, parallelSystem, consumer,
  keycardIntegration, referenceOnly, blocked, paused, crossStageTask, milestone];
```

## Semantics and guardrails

- `dependencies` is the sole existing hard prerequisite field. `recommendedDependencies` is informational, never hard-blocking.
- `dependencyScope` defaults to `self`. Set `"descendants"` on a structural container only when every descendant deliverable genuinely needs every dependency declared there. Inherited and direct duplicate targets are counted once, with both source IDs retained in analysis.
- `executionPolicy: "descendants"` is an explicit optional policy for propagating the ancestor's authored `blocked` or `on_hold` status; without it, ordinary container status does not block child work.
- Dependencies can reference an Asset only when that Asset is explicitly modeled as actionable work under R09.1. An asset reference (`assetIds` / `assetUsages`) alone never creates a dependency. Current engine treats required Asset work as ordinary completion; production/import/license/validation are not separate dependency modes.
- An aggregate dependency uses R09.1 unique actionable leaves. Empty or unsupported targets are Invalid, not silently satisfied. A Milestone cannot currently be used as a Required dependency; approval, scope completion and release gates are distinct and unsupported as dependency modes.
- Stage order, production phase order, related/integration relationships, and milestone membership never create hard edges.
- Never write computed readiness back to `status`. No production records are added or modified by this guide.
