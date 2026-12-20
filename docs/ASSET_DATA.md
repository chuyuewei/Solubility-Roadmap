# Asset data maintenance (R07.1 foundation)

Assets are ordinary `RoadmapItem` records with `type: "asset"` and a stable unique ID in the source roadmap hierarchy. Keep one authoritative record; reference it from consumers with their `assetIds: ["AST-…"]`. The shared roadmap/relationship indexes resolve references and derive consumers (`getAssetConsumers` / `getUsedByIds`). Do not duplicate asset objects or author reverse consumer lists.

Optional `asset` metadata is backward-compatible. It contains category/subcategory/tags, acquisition and price status, production method, reusability, placeholder policy, lifecycle, asset-specific version, sources, license facts and typed technical fields. `RoadmapItem.version` remains the target game version. Only record observed/decided facts; unknown license status remains `unverified`, and a free price does not imply usage rights.

Production tasks are ordinary structural children. They contribute only under the existing task-leaf progress rules; references and metadata do not create progress. `assetIds` are references, not hard blockers; use `dependencies` only when the asset is an actual prerequisite. Replacement references retain their independent relation semantics.

Use `resources` and `keywords` for currently supported links/discovery terms. Sources metadata records selected provenance, not a search result catalogue. URLs are displayed only when HTTP(S). No external assets are downloaded or executed by the application.

Example schema fragment (illustrative, not project roadmap data):

```ts
{
  id: "AST-…",
  type: "asset",
  asset: {
    category: "Model",
    acquisitionMethod: "custom",
    reusability: "reusable",
    placeholderPolicy: "unspecified",
    technical: { productionTool: "Blender", triangleBudget: 3000 },
  },
}
```
