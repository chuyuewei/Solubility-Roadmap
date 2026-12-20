# Milestone authoring

Use the existing `RoadmapItem` milestone records in `src/data/milestones/index.ts`. `scopeIds` is the single source for scope; `scopeMode` is optional; `version` is the target Game Version; `acceptanceCriteria` is already supported; and optional `approvalState` is independent from the existing authored roadmap `status`.

```ts
import type { RoadmapItem } from "@/types/roadmap";
const milestone: RoadmapItem = {
  id: "MS-EXAMPLE", title: "Playable Prototype", type: "milestone",
  status: "not_started", version: "v0.3.0", description: "Example only.",
  scopeMode: "dynamic", scopeIds: ["SYS-DOOR", "ASSET-KEYCARD", "TASK-TEST"],
  approvalState: "not_assessed",
  acceptanceCriteria: ["Record an authored, verifiable criterion."],
};
```

Dynamic is the compatibility default: a Stage/System/Asset/Operations container in `scopeIds` resolves its current structural deliverable descendants. This is appropriate only where later-added descendants should affect this milestone. Direct Task IDs and multiple containers are unioned/deduplicated; overlapping parents and child task IDs do not double count. Dependency, usage, related, family, replacement, migration and resource links do not expand scope.

For a historically stable release, use `scopeMode: "fixed"` and enumerate terminal countable task IDs explicitly. Fixed mode does not recursively expand a parent; a non-task/container reference is diagnosed as invalid. Add future version tasks to current project structure without changing these explicit IDs. This is source-controlled range curation, not an online freeze feature.

A missing `scopeIds` means “Scope not configured”; an explicitly empty array is configured but has no applicable tasks. Missing/unsupported IDs are shown as unresolved and prevent a complete-scope claim even if known work is complete. Scope progress does not auto-approve/release the milestone, modify Game Version/current Stage, or alter task statuses. `approvalState` values are `not_assessed`, `pending_review`, `approved`, and `rejected`; absent state is displayed as Not assessed. Existing `status` stays the authored roadmap state. Acceptance criteria remain source-authored information, not automatic evidence that criteria passed.

Formal current milestones have no authored scope, so they correctly report Scope not configured. See the type-checked, isolated `src/data/examples/progress-authoring.example.ts` for System/Asset/Task, consumers, production references, dynamic and fixed scopes, operations deliverable and recurring examples. The example does not contribute to actual project metrics. Milestone Inspector Scope tab distinguishes Direct Scope Entries from the deduplicated Effective Unique Tasks list; unresolved IDs are diagnostics rather than fake links. The Project Overview “View Scope” action opens that tab using the existing navigation callback.
