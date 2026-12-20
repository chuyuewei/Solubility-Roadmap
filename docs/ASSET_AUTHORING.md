# Unified Asset Authoring Guide

R07 data is source-controlled in TypeScript. One Asset is one `RoadmapItem` with a stable ID, referenced by consumers; do not clone it for different systems. Existing fields remain optional for legacy assets.

## Data responsibility map

| Concern | Source field / guide | Notes |
|---|---|---|
| Identity, category, acquisition, price, production method | `RoadmapItem.id`, `asset.category`, `acquisitionMethod`, `price`, `productionMethod` | Separate dimensions; price never implies rights. |
| Technical specifications / workflow / real tasks | `asset.technical`, `asset.production`, structural `children` | Only actual task nodes count as tasks/progress. |
| Discovery | `keywords`, `keywordGroups`, platform references | R07.2 search links are allowlisted; no scraping. |
| Sources, license, permissions, review, attribution | `asset.sources`, `asset.provenance` | R07.4 human-maintained, not legal decisions. |
| Reuse and consumers | `asset.reusability`, consumer `assetIds` or `assetUsages` | Consumer references are authoritative; reverse Used By is derived. |
| Family/version/replacement/migration/maintenance | `asset.lifecycleData` | Optional records, detailed in `ASSET_LIFECYCLE.md`. |
| Game version vs asset version | `RoadmapItem.version` vs `asset.assetVersion` / lifecycle history | Do not conflate. |

`assetIds` remains the compact compatibility path. For detailed roles, use `assetUsages`; when a consumer declares structured entries for an asset, do not duplicate that same asset in the consumer's `assetIds`. `state: "referenced"` is not actual installation. Record integrated and validated states only from explicit evidence in project source data.

Real task references, operation references, license reviews and migration scopes require stable IDs and independent records. The application can diagnose missing references but must not invent targets, statuses, source facts, permissions, review results, version history, maintenance dates or physical instance counts. Unknown stays unknown. No business state is stored in localStorage.

For complete typed lifecycle and consumer samples, see `ASSET_LIFECYCLE.md`; for discovery, production and provenance details see `ASSET_DISCOVERY.md`, `ASSET_PRODUCTION.md` and `ASSET_LICENSING.md`.
