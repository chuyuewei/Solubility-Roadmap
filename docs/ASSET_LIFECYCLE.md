# Asset Lifecycle Records — R07.5 foundation

This static, read-only layer adds optional lifecycle metadata to the existing unique `RoadmapItem` Asset. It does not create files, task nodes, a backend, or a second ownership/usage graph. All records are authored in TypeScript. The current source has 15 nodes with `type: "asset"`, but structured R07 lifecycle records are sparse; isolated examples remain test/documentation fixtures and are not promoted into project data.

## Authoritative records

- Consumers declare legacy references with `assetIds`, or richer slots with `assetUsages`. For a given consumer and asset, structured slots replace that consumer's legacy reference for normalization; do not repeat one slot in both sources.
- `asset.lifecycleData.family` identifies family membership and descriptor. Family members are discovered from assets declaring the same family ID; this does not alter parent/child hierarchy. Canonical ID is explicit, never inferred.
- Version records live in `lifecycleData.versions`; `currentVersionId` is the sole authority. Legacy `assetVersion` remains displayable where history is absent. Game version is `RoadmapItem.version`.
- Replacement direction is original → target. Legacy `replacesId` normalizes to that direction. Migration scope is an explicit stable snapshot, not a live query of current consumers.
- Maintenance policies/history are optional records and never create or complete Tasks. Policies without an explicit next review date do not get a fabricated due date.
- Diagnostics are derived and never mutate source records, node status, license checks or project progress.

## Type-compatible authoring fragment

```ts
import type { RoadmapItem } from "../src/types/roadmap";

export const keycardReader: RoadmapItem = {
  id: "AST-EXAMPLE-READER", title: "Example Keycard Reader",
  description: "Isolated fictional lifecycle fixture.", type: "asset", status: "not_started",
  asset: {
    category: "Model", reusability: "reusable", assetVersion: "1.2.0",
    lifecycleData: {
      family: { id: "FAM-EXAMPLE-ACCESS", title: "Example Access Control", role: "canonical" },
      currentVersionId: "reader-v1-2",
      versions: [
        { id: "reader-v1-0", version: "1.0.0", title: "Initial", order: 1, changes: ["initial_release"], compatibility: "unknown" },
        { id: "reader-v1-2", version: "1.2.0", title: "Material revision", order: 2, changes: ["material_update"], metrics: { triangles: { value: 3100, unit: "triangles" } } },
      ],
      reuseGuidelines: ["Example guidance only; validate requirements for the actual game."],
      maintenancePolicies: [{ id: "policy-example", triggers: ["after_platform_update"], checks: ["Review recorded compatibility notes."] }],
    },
  },
};
export const exampleConsumer: RoadmapItem = {
  id: "SYS-EXAMPLE-DOOR", title: "Example Door System", description: "Isolated consumer.",
  type: "system", status: "not_started", assetUsages: [
    { id: "entry-reader", assetId: "AST-EXAMPLE-READER", role: "Entry Reader", state: "referenced" },
    { id: "exit-reader", assetId: "AST-EXAMPLE-READER", role: "Exit Reader", state: "referenced" },
  ],
};
```

`assetUsages` records explicit use slots; neither one record nor two slots imply Roblox installation counts. `referenced` is not integration. An explicit validated/integrated state is maintained by human source data.

## R07 data authoring guide

1. Create one stable Asset Node; choose category, acquisition, price and production method independently. Price is not permission.
2. Add technical specifications, production workflow and real task references only where task nodes exist. Asset metadata never counts as project tasks.
3. Configure search keywords/platforms through R07.2. Candidate discovery remains distinct from an adopted original source.
4. Record license permissions, evidence-safe references, third-party review and attribution through R07.4. Unknown remains unknown; version changes do not inherit review approval automatically.
5. Set reusability separately from actual consumer declarations. Add `assetUsages` for stable purpose-specific slots or retain `assetIds` for simple references.
6. Add family descriptors with stable family IDs. Declare family membership once on each actual member. `variantOf` is directional base → variant when resolved. Avoid duplicate Assets and never use family membership as a structural parent.
7. Add version snapshots only when real records exist. Explicitly point `currentVersionId` at one record; never derive current from array order. Keep game target version on the roadmap node separate.
8. Add replacement records for asset-to-asset changes, then separately snapshot migration scope and maintain per-consumer/slot migration states. Replacement is not migration completion.
9. Configure maintenance triggers and dates only when decided; link only real task/operation IDs. Add actual maintenance records after review.
10. Keep known limitations and deprecation notes factual. Archived means retained historical roadmap record, not proof of deletion from a Roblox project.
11. Read `docs/ASSET_DATA.md`, `ASSET_DISCOVERY.md`, `ASSET_PRODUCTION.md`, and `ASSET_LICENSING.md` for prior R07 responsibilities. Source-owned fields are business facts; usage indexes, progress summaries and diagnostics are derived; templates are suggestions; only real task nodes affect task progress.

## Current coverage and limitations

The lifecycle foundation currently supports usage normalization, family descriptors/navigation, variants by base ID, explicit version history/current pointer, lightweight comparison data, replacement chains, explicit migration scope/progress, basic maintenance date checks and diagnostics. UI currently presents lifecycle records in the asset Inspector. There is no complete multi-asset dashboard, full impact propagation engine, migration task workflow editor, full retirement audit, exhaustive validation, or browser-verified sample Asset experience. Do not treat absence of a record as proof about the real Roblox project. These limitations are tracked in `DEVELOPMENT_STATUS.md`.
