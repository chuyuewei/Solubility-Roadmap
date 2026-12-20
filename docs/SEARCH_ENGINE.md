# Global Search Engine — R08.1

## What it is

`src/lib/roadmap-search.ts` builds one static derived document per real Roadmap node at module initialization. It extracts fields explicitly from the Roadmap and R07 metadata; it does not stringify nodes, fetch external pages, index private evidence or call remote services. The existing Header search entry, Ctrl/Cmd+K shortcut, Radix Dialog, recent-node list, category tabs and 60-result paging are reused. Asset Discovery remains a separate external-site keyword composer.

Each indexed segment keeps original text, NFKC/case-normalized text, a descriptive field label, relevance weight and target Inspector tab. Multiple hits are combined into one result per node, while matching sections remain in result metadata. Family, variant and replacement associations are preindexed; relationship metadata is gathered once when the static index is built.

## Searchable fields

| Fields | Coverage | Target |
|---|---|---|
| ID, title, short title, aliases, keywords, node type, status, priority, target game version, path | Implemented | Overview |
| Description, objectives, requirements, implementation, acceptance criteria, notes | Implemented | Overview |
| Resource title/description and safe URL hostname | Implemented; represented by owner node, not a standalone resource result | Resources |
| Asset category, tags, target platform, legacy source labels, adopted source names/authors/platform/IDs/license label/restrictions | Implemented | Overview / Resources |
| Asset keywords, technical specs, production instructions, configured phases/tools/metrics/deliverables | Implemented from explicit records; generic workflow suggestions are not indexed | Sources / Production |
| License name/identifier/family/version and permission status/conditions; reviewed attribution; component names; modification titles/descriptions | Implemented; private evidence, free-form license/source notes, and candidate-only sources excluded | Sources |
| Reuse/family/current and historical version/replacement/variant/maintenance/limitation records | Implemented from lifecycle records | Lifecycle |
| Direct relationship counterpart titles | Implemented at low weight | Related |

The ordinary Roadmap Node model currently offers a small set of documentation arrays; no separate architecture, troubleshooting, resource registry, favorite, or formal alias dictionary exists. Add `searchAliases?: string[]` on a node for deliberately authored bilingual synonyms. The current code does not index a standalone Resource identity and cannot directly scroll to a matching subsection/record.

## Normalization and ranking

`src/lib/search-query.ts` contains pure NFKC normalization, lowercasing, whitespace folding, dash normalization and quote-aware tokenization. It intentionally retains punctuation needed by IDs, versions, `C++`, `C#`, `.NET`, `UI/UX` and license identifiers. Chinese is matched as continuous substrings; no tokenizer/translation model is used. Plain positive terms use AND across a node's field segments. Quoted phrases must occur in one segment. Explicit aliases are ordinary field segments with a distinct label. No fuzzy matching is implemented.

Exact ID and exact title receive the highest deterministic boosts; title prefix and field weights follow. Ties use source roadmap order, then stable ID. Duplicate node hits remain a single node result. Snippets are cut around the first normalized match in the original segment; Unicode normalization can change code-unit positions, so complex full-width-to-original highlight mapping remains a limitation.

## Structured syntax supported now

The parser and matcher share `SEARCH_QUALIFIERS`. Unsupported qualifiers and incomplete values produce diagnostics and no broad fallback result.

| Qualifier | Current semantics |
|---|---|
| `type:` | Exact Roadmap type: root/project, stage, system, task, asset, milestone, operations |
| `status:` | Exact source status; supports underscore and hyphen spellings |
| `priority:` | P0–P3 or unassigned |
| `stage:` | Actual stage ID/title/number; stage membership from the Roadmap index |
| `version:` | Exact `RoadmapItem.version` (game target version) |
| `id:` | Exact node ID |
| `category:` | Exact Asset category |
| `acquisition:` | Exact Asset acquisition method or legacy acquisition value |
| `production-method:` | Exact Asset production method |
| `license:` | `missing`, pending, unverified, verified (all matching adopted-applicable records), restricted, rejected; based on existing provenance records, not a legal determination |
| `lifecycle:` | Exact Asset lifecycle |
| `asset-version:` | Exact explicit current asset version, with legacy `assetVersion` fallback |
| `family:` | Exact family ID or title |
| `uses:` | Returns consumer nodes referencing the supplied Asset ID |
| `depends-on:` | Returns nodes whose direct required prerequisite is the supplied ID |
| `related:` | Nodes with a declared Related relationship to the supplied ID |
| `is:` | placeholder, shared (two or more unique direct consumers), reusable, deprecated, archived |
| `has:` | resources, dependencies (required or recommended declaration), required-dependencies, recommended-dependencies, dependents, assets (valid direct refs), children, related, integrations, milestone-membership, replacement |

Across different qualifier keys, filters combine with AND. Repeated values for categorical qualifiers (type/status/priority/stage/version/id/category/acquisition/production-method/license/lifecycle/asset-version/family) combine with OR. Negative conditions exclude matching records. `is:` and `has:` conditions combine with AND. Ordinary terms can be combined with filters. A quoted phrase is matched within one segment. Suggestions derive supported values from actual data where applicable. The current UI offers click/Enter-to-insert qualifier/value suggestions for incomplete qualifiers and a compact syntax-help panel; it does not yet provide full cursor-aware token replacement or arrow-key autocomplete navigation.

## Navigation

A result exposes node, best match label, all matching labels and a target Inspector tab. Selecting it uses the existing App navigation/reveal path, which expands ancestors and follows the existing viewport/focus/filter behavior; it opens the node and selects Overview, Production/Tasks, Sources/Resources, Lifecycle or Related as appropriate. The Inspector remembers a tab per node. Subsection expansion, record targeting, scroll positioning and temporary highlight are not implemented. Resource records target their owning node's Resources tab; external URLs are never opened by Enter.

## Data authoring

```ts
import type { RoadmapItem } from "../src/types/roadmap";

const system: RoadmapItem = {
  id: "SYS-EXAMPLE-DOOR", title: "Example Door System",
  shortTitle: "Door Access", searchAliases: ["门禁系统", "Access Control"],
  description: "Fictional test wording only.", type: "system", status: "not_started",
  requirements: ["记录门禁权限验证要求。"],
};
```

Use only deliberate aliases; there is no automatic translation. New index fields must be explicit allowlisted strings with a human-readable label and a real Inspector tab. New qualifier behavior belongs in the typed parser/registry and matcher, with tests and docs updated together. Do not include private evidence, receipts, personal data, credentials, signed URLs or private notes in the static project.

## R08.2/R08.3 extension points and limitations

R08.2 now imports the shared qualifier and predicate layer through `src/lib/filter-engine.ts`; it provides typed conditions, field facets and a `convertSearchFilters` guard for structured-only queries. Filter conditions are source-derived and read-only. Search text terms are never dropped or silently converted. The result target `{item, targetTab}` is a minimum future navigation interface; R08.3 can extend it with section/record IDs and restoration semantics. Favorites are not present in the inspected current project, so `is:favorite` is deliberately not advertised. Resource standalone results, remote search, fuzzy matching, robust Unicode source-offset mapping, cursor-aware completion, project-specific bilingual taxonomy, full alias registration UI, current-view scope and 500–2000-node realistic performance fixtures remain unavailable or pending.
