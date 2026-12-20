# R08.2 — Filter Engine (implemented scope)

This filter layer is transient UI state over the source-authored `RoadmapItem` graph. It never writes node metadata, alters hierarchy, or persists conditions as project data.

## Current architecture

- `src/lib/filter-engine.ts` owns the typed `FilterState`, field definitions, preset registry, projection, unique match/context sets and facet calculation.
- `src/lib/roadmap-search.ts` owns the structured query predicates. `matchesStructuredFilters` is shared by search and filters; the Filter UI does not re-encode predicates as query strings.
- `src/lib/roadmap-filters.ts` adapts that projection for the existing App/layout contracts.
- `RoadmapFilters.tsx` maintains draft state while the dialog is open. Apply commits it; Radix close/Escape discards the draft because opening reinitializes from committed state. Reset draft only clears the draft.
- `RoadmapCanvas.tsx` displays active conditions/counts and supports removing a field group or clearing all. Existing `App.tsx` snapshots the pre-filter expansion set once, preserves it across subsequent applies and restores it on clear. App's separate Focus snapshot also retains filter/expanded state.
- No package dependency was added.

## Combination and normalization

Conditions use the R08.1 shape `{ key, value, negative }`. Same-key positive categorical values are OR (including `type`, `status`, `priority`, `stage`, `version`, `category`, `acquisition`, `production-method`, `license`, `lifecycle`, `asset-version`, `family`). Different keys are AND. `is:` and `has:` are independent predicates and therefore combine with AND. A negative condition excludes a node that matches its predicate. Empty condition arrays mean no restriction. Missing values are separate `unassigned` checks only on supported fields; no default P3 is inferred.

Search and Filter share NFKC/case/dash normalization and field match predicates. Structured query results and the Filter Engine use the same node-level evaluation; matching result IDs are covered by tests. Search's ordinary text terms remain search-only and are not converted into Filter conditions.

## Fields presently exposed

| Field | Data source / semantics | Search form | Missing / scope |
|---|---|---|---|
| Node type | actual node type registry; Root excluded from business match set | `type:` | only types registered in current presentation model |
| Status | `RoadmapItem.status`, status labels | `status:` | manually authored state; no completion inference |
| Priority | `RoadmapItem.priority` | `priority:` | explicit `unassigned`; never P3 |
| Development stage | structural `getSectionId` and real Stage nodes | `stage:` | explicit Unassigned currently matches milestone nodes without a stage section; visual placement does not assign a stage |
| Target game version | `RoadmapItem.version` | `version:` | includes unassigned; distinct from Asset Version |
| Asset category | `asset.category` | `category:` | only Asset nodes; unassigned option |
| Acquisition | `asset.acquisitionMethod` plus legacy `asset.acquisition` values | `acquisition:` | only Asset nodes; legacy labels may not be normalized into a canonical enum |
| Production method | `asset.productionMethod` | `production-method:` | only Asset nodes; unassigned option |
| Asset lifecycle | `asset.lifecycle` | `lifecycle:` | only Asset nodes; unassigned option |
| Asset family | `asset.lifecycleData.family.id/title` | `family:` | only Asset nodes; unassigned option |
| License state | adopted/applicable source/component license records and existing missing-license semantics | `license:` | only Asset nodes; candidate-only sources excluded; does not yet expose all provenance issue categories |
| Asset predicates | actual placeholder, unique recorded consumer count, authored reusability, deprecated/archived status | `is:` | only predicates currently supported by R08.1 |
| Has relationships/content | resources; required/recommended dependencies separately; dependents; referenced assets; children; related/integration/milestone-scope relations; replacements | `has:` | exact current selector semantics; no structural parent is misclassified as dependency |
| Specific references | existing dependency, asset-use and related relationship indexes | `depends-on:`, `uses:`, `related:` | accepts stable IDs; compact target picker is not implemented |

Asset-specific technical review, full pricing, obligation/review facets, replacement/migration state, maintenance due, favorite-only, explicit usage state, milestone scope and technical QA diagnostics are **not exposed as Filter fields yet**. The underlying R07 modules remain authoritative; this phase does not invent data for them. Current source contains sparse/no fully authored Asset records, so many Asset facets can correctly have zero matches.

## Facets

`getFilterFacetOptions` evaluates other active fields and removes positive conditions for the facet's own field before testing each option. The field's negative exclusions remain active. Counts are unique RoadmapItem IDs. A multi-valued condition can make option counts overlap; counts are not expected to sum to total matches. Currently this uses shared predicates and scans the current in-memory node list when the panel renders; no 500/1k/2k benchmark has been performed.

## Projection and layout

Projection returns unique `matchedIds`, required structural `contextIds`, `projectedIds`, expanded ancestor IDs, and matching/context counts. A match is never reclassified as context. Context consists of real ancestors only; unrelated descendants and relation endpoints are not added. Root is excluded from match counts and is a canvas scaffold. Milestone scope is not inferred from version or proximity. Existing recursive layout receives the projected ID set, so hidden branches are omitted and geometry compacts. `hiddenMatches` is currently a reserved zero; current App auto-expands required ancestors, but does not yet model per-branch hidden-match counts or a dedicated Reveal All Matches action.

When filtering within Focus Branch, `filterRoadmap` scopes matches to the real focus root and its descendants. Relationship Explorer keeps its own local relation view and is not reinterpreted by this structural projection.

## Presets currently registered

| ID | Label | Conditions |
|---|---|---|
| `all` | All nodes | none; selecting returns to unfiltered projection |
| `incomplete` | Incomplete work | status OR: not_started, in_progress, review, testing, blocked, on_hold |
| `in-progress` | In progress | status=in_progress |
| `critical` | Critical priority | priority=P0 |
| `blocked` | Blocked nodes | status=blocked; does not imply dependency waiting |
| `review-testing` | Review and testing | status=review OR testing |
| `current-stage` | Current stage | configured `projectConfig.currentStageId` |
| `all-assets` | All assets | type=asset |
| `custom-assets` | Custom assets | type=asset AND acquisition=custom |
| `external-assets` | External assets | type=asset AND acquisition=external |
| `placeholders` | Placeholder assets | `is:placeholder` |
| `shared-assets` | Shared assets | `is:shared` (at least two unique recorded consumer IDs) |
| `license-review` | License review | `license:missing OR unverified OR pending` |
| `deprecated-assets` | Deprecated assets | lifecycle=deprecated |
| `unassigned-priority` | Unassigned priority | priority=unassigned |
| `with-dependencies` | Nodes with dependencies | `has:dependencies` |

The UI currently surfaces a compact subset of these presets, not every registered entry. Selecting a preset replaces Draft conditions. Modifying a preset does not yet label it “Custom/Modified”. Presets relying on sparse asset records may produce zero matches.

## Developer examples (real exported types)

```ts
import { FILTER_FIELDS, setFilterValue, applyFilterPreset, evaluateFilterState, convertSearchFilters } from "@/lib/filter-engine";
import type { FilterState } from "@/lib/filter-engine";
import { parseSearchQuery } from "@/lib/search-query";

// A. Select a real status enum value; UI labels are sourced from statusLabels.
let state: FilterState = { conditions: [] };
state = setFilterValue(state, "status", "blocked");

// B. Select a real Asset Category (use a value present in FILTER_FIELDS).
const categories = FILTER_FIELDS.find(field => field.id === "category")!.values;
state = setFilterValue(state, "category", categories[0]);

// C. Use a predicate already backed by existing provenance/index semantics.
state = setFilterValue(state, "license", "unverified");

// D. Presets are ordinary condition states and replace, rather than append.
state = applyFilterPreset("license-review");

// E. Convert only structured conditions; refuse queries with text/errors.
const parsed = parseSearchQuery("type:asset acquisition:external");
if (!parsed.errors.length && !parsed.incomplete && parsed.terms.length === 0) {
  const converted = convertSearchFilters(parsed.filters);
  if (converted) state = converted;
}
const projection = evaluateFilterState(state);

// F. Add a lifecycle/category enum only when backed by actual source data and
// a shared predicate in roadmap-search.ts; register its options in filter-engine.ts.
```

## Session/restoration contract and limitations

Committed and Draft states are separate. Apply invokes the existing App projection path. The existing one-session `previousExpanded` snapshot is captured on the first transition into active filtering and is not replaced on later applies; clearing restores expansion. Existing focus navigation snapshots also preserve their filter state. **The filter session does not yet capture/restore exact viewport, selected node, Inspector tab, all manual expansion overrides or view-depth state itself.** Existing App navigation may clear filters when explicitly locating an outside result; a dedicated “Clear filters and locate” confirmation/reveal distinction is pending. Search can still query the full search index independent of canvas projection.

No filter state is persisted to local storage, and no R08.3 history/deep-link serialization is implemented.
