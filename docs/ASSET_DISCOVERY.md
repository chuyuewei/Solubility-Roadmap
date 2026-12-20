# R07.2 Discovery configuration

`src/lib/asset-discovery.ts` is the single registry for stable platform IDs, official entry URLs, intents, capabilities and query builders. Add platforms there; keep website-only entries explicitly `capability: "website"`. Only use `buildSearch` after externally verifying the real query route. The current routes are implemented but **not externally verified in this environment**; see `DEVELOPMENT_STATUS.md`. URL construction rejects non-HTTPS URLs, credentials, and hosts outside the configured official host. Unknown IDs fail closed in the builder and resolve to Google only for safe UI display.

`keywords: string[]` stays supported. Optional `asset.keywordGroups` add groups with the IDs `general`, `specific`, `style`, `optimized`, `roblox`, `reference` and `tutorial`. Duplicate comparison uses NFKC, whitespace folding and case-insensitive comparison while preserving the first configured spelling. Discovery intent, selected platform, recent IDs, custom text and modifiers are temporary UI/preferences; none is exported as source data except configured keywords in the Development Brief.

Example compatible source record (illustrative, not inserted into the roadmap):

```ts
const asset = {
  id: "AST-EXAMPLE-001",
  title: "Example Industrial Prop",
  description: "Source-owned description.",
  type: "asset",
  status: "not_started",
  keywords: ["industrial prop"], // legacy remains supported
  asset: {
    category: "Model",
    keywordGroups: [
      { id: "specific", keywords: ["wall mounted industrial prop"] },
      { id: "reference", keywords: ["industrial access panel reference"] },
      { id: "tutorial", keywords: ["Blender prop modeling workflow"] },
    ],
  },
} satisfies import("@/types/roadmap").RoadmapItem;
```

Ordinary nodes use the same `keywords`, registry and URL builders; the UI limits their options to documentation/tutorial platforms. Example only:

```ts
const system = {
  id: "SYS-EXAMPLE-001",
  title: "Example System",
  description: "Source-owned description.",
  type: "system",
  status: "not_started",
  keywords: ["Roblox server authoritative system", "Roblox state replication"],
} satisfies import("@/types/roadmap").RoadmapItem;
```

No request is made until a user clicks a search action. Direct-search routes are not a guarantee of provider uptime or support; website-only entries expose a clear homepage fallback. Search results are not stored as selected sources; add an actual source record separately in source code after human review.
