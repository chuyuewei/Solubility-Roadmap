# R10.1 — Performance Baseline & Stress Testing

**Status: baseline and pure-data stress harness implemented; browser/runtime baseline pending.** No R10.2/R10.3 optimization has been started. This baseline records current source revision `e8ada88` (the harness is uncommitted follow-up work on the same workspace branch); regenerate after code changes rather than overwriting historical results.

## Actual architecture audit

- React / React DOM 19.1-compatible installed tree: 19.3.1; TypeScript 5.7.3; Vite 6.4.6; Tailwind 4.3.5; `@xyflow/react` 12.12.1; Radix Dialog 1.3.6, Slot 1.5.1, Tooltip 1.5.1; Lucide React 0.475.0.
- Bootstrap: `src/main.tsx`, `createRoot`, React `StrictMode`; no client router. Formal roadmap imports are static TypeScript data; no backend or async data service.
- State: React `useState`, `useMemo`, `useRef`, component/context state; preference hook uses browser storage. No Redux/Zustand.
- Index/selectors are module singletons: `roadmapIndex`, Relationship Index, `roadmapReadiness`, `roadmapWorkAnalysis`, Search documents, Filter registries, and Project Health are initialized at module evaluation or module scope. This is an architectural startup-risk finding from static inspection; browser startup cost was not measured.
- Layout: pure deterministic tree geometry in `src/lib/layout-engine.ts`, projected by `src/lib/layout.ts`; size-aware side lanes, measured subtree heights, structural edges. `RoadmapCanvas` has module-level stable node/edge types and uses React Flow `onlyRenderVisibleElements`; MiniMap is supported. There is no mounted-node / visible-node performance counter.
- Rendering uses React Flow, custom RoadmapNode/RoadmapEdge and semantic display mode. `useAnimatedLayout` animates only when target length ≤160; reduced-motion is respected. This observation is code inspection, not rendered FPS evidence.
- Search documents are built eagerly from formal `allItems`; filtering is memoized by `filters` and `focusRootId` in App, but the standalone filter selector's fixture fallback can rebuild documents for IDs outside the formal singleton.
- No browser automation package or browser executable was available in the environment. No browser / DOM / React Profiler / frame / heap measurement was performed. The benchmark does not pretend pure Node timings are browser performance.

## Generator and commands

`benchmarks/stress-dataset.ts` exports `generateStressDataset({ totalNodes, seed, profile, documentation, dependencyDensity, dependencyFanOut, sharedAssetFanOut })`. It emits exact-size, stable `BENCH-` IDs and real `RoadmapItem` types; synthetic Root is excluded from `totalNodes`. Profiles: `mixed`, `balanced`, `unbalanced`, `deep` (up to 12 nested System levels), `wide`, and deliberately invalid dependency fixture `invalid`. Documentation profiles are light/normal/heavy. Dependency modes are sparse/normal/dense with explicit high-fanout and shared-asset knobs. Type is checked by app build; tests validate exact counts, references, DAG, repeated deterministic output, production phase ownership and layout coordinate finiteness.

```sh
npm run test:stress-dataset
npm run benchmark:engines -- --sizes=100,250,500,1000,1500,2000 --runs=5
node --experimental-strip-types --experimental-loader ./tests/search-alias-loader.mjs benchmarks/run.ts --sizes=3000,5000 --runs=1
```

The benchmark excludes data generation from engine timings (but reports generation duration), performs one warm-up and the requested measured repetitions, summarizes minimum/median/mean/p95/max (nearest-rank p95). At 5 samples p95 is descriptive only, not a reliable tail estimate. Results are saved as `benchmarks/results/baseline.json` (100–2000, five runs) and `extended.json` (3000/5000, one run). These JSONs contain no generated node payloads or local filesystem paths.

## Environment and limits

- Node v22.22.3, Linux x64 (`uname`: Linux kernel 6.1.158, environment host e2b.local); 2 logical processors reported; Node heap total observed at end of process, not total machine RAM. CPU model, available RAM, browser, DPR, viewport, refresh rate, GPU acceleration and browser zoom: unavailable.
- Pure-data benchmark profile: `mixed`, seed `202601`, normal bilingual documentation, exact node sizes. Synthetic data serialization size is UTF-8 JSON of generated business roots. Searchable character count sums generated ID/title/description/keywords (not all asset metadata fields).
- Node counts include 10 Stages and 5 Milestones; no synthetic Root. Maximum mixed tree depth is 8; maximum branch width 36. Production phase IDs reference real task children of each synthetic Asset. Production task count is a subset of unique Tasks, not extra nodes.
- All timings are Node process measurements on this constrained environment; they are not portable thresholds and have only five runs for core sizes.

## Mixed data composition

| Dataset | Total | Stage | Milestone | System | Asset | Task | Operations | Required / Recommended | Asset refs | Production task refs | Max depth / width | JSON MB | Search chars M |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mixed-100 | 100 | 10 | 5 | 3 | 2 | 80 | 0 | 26 / 11 | 29 | 2 | 3 / 35 | 0.19 | 0.12 |
| Mixed-250 | 250 | 10 | 5 | 7 | 5 | 221 | 2 | 73 / 31 | 62 | 5 | 8 / 36 | 0.53 | 0.34 |
| Mixed-500 | 500 | 10 | 5 | 14 | 11 | 456 | 4 | 151 / 65 | 141 | 11 | 8 / 36 | 1.09 | 0.70 |
| Mixed-1000 | 1000 | 10 | 5 | 28 | 24 | 924 | 9 | 307 / 131 | 300 | 24 | 8 / 36 | 2.21 | 1.42 |
| Mixed-1500 | 1500 | 10 | 5 | 42 | 35 | 1394 | 14 | 464 / 199 | 457 | 35 | 8 / 36 | 3.33 | 2.15 |
| Mixed-2000 | 2000 | 10 | 5 | 56 | 47 | 1863 | 19 | 620 / 266 | 616 | 47 | 8 / 36 | 4.45 | 2.87 |
| Mixed-3000 | 3000 | 10 | 5 | 83 | 70 | 2803 | 29 | 934 / 400 | 932 | 70 | 8 / 36 | 6.69 | 4.32 |
| Mixed-5000 | 5000 | 10 | 5 | 139 | 118 | 4681 | 47 | 1560 / 668 | 1570 | 118 | 8 / 36 | 11.17 | 7.22 |

`Operations` are recurring records. Status counts, relation counts, source/metric/resource counts, searchable text, exact options and individual run samples are in the JSON result files.

## Pure data / algorithm timings

Median milliseconds; five measured samples for 100–2000, one sample for 3000/5000. Layout means pure `layoutRoadmapTree` with all generated parents expanded; no React Flow, route decoration, DOM or paint. `progressAnalysis` includes work-index creation and summary; `readinessAndRecommendations` includes readiness and recommendation sorting. `rawPreflight` is the Health structural preflight only, not all Health Rules. `searchDocumentBuild` constructs per-item documents; `searchQuery` searches those generated documents. **`filterEvaluation` is not the production warmed-cache path**: generated IDs are absent from the formal singleton document Map, so `matchesStructuredFilters` exercises its rebuild fallback. Treat it as a synthetic fixture fallback cost, not normal UI filter latency.

| Dataset | Preflight | Relationship Index | Work index + progress | Readiness + recs | Layout all expanded | Search doc build | Search query | Filter fixture fallback |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 0.115 | 0.585 | 0.210 | 0.651 | 0.290 | 12.386 | 2.482 | 13.130 |
| 250 | 0.269 | 1.100 | 0.518 | 2.757 | 0.864 | 41.534 | 6.435 | 36.117 |
| 500 | 0.547 | 2.086 | 1.110 | 2.766 | 1.987 | 77.028 | 13.156 | 73.382 |
| 1000 | 1.101 | 4.782 | 1.297 | 8.170 | 1.601 | 139.072 | 25.376 | 160.929 |
| 1500 | 1.182 | 5.957 | 2.609 | 10.507 | 3.951 | 250.287 | 40.195 | 224.699 |
| 2000 | 0.977 | 6.283 | 2.265 | 13.232 | 3.198 | 314.122 | 48.669 | 358.062 |
| 3000* | 11.408 | 21.116 | 10.453 | 45.063 | 17.339 | 500.999 | 82.010 | 496.704 |
| 5000* | 12.488 | 43.374 | 21.439 | 44.370 | 14.470 | 821.425 | 121.442 | 888.769 |

`*` One run only; highly sensitive to host noise and JIT/GC. Full raw summaries are retained in JSON. Milestone scope expansion and full `analyzeProjectHealth` on synthetic data were not separately measurable because current selectors are coupled to formal singletons; no 0ms values are implied.

## Build bundle baseline

Production `npm run build` succeeded. `dist` occupied 1.2 MB on disk (rounded `du`). Vite emitted:

| Resource | Raw bytes | gzip bytes |
|---|---:|---:|
| Main JS | 346,407 | 98,366 |
| React vendor JS | 245,947 | 77,880 |
| Canvas JS | 186,061 | 60,729 |
| Radix UI JS | 63,764 | 21,457 |
| Icons JS | 25,964 | 5,284 |
| Initial JS total (entry + modulepreloads) | 868,143 | 263,716 |
| CSS total | 144,800 | 24,150 |
| Initial JS + CSS | 1,012,943 | 287,866 |

Fonts and favicon are additional; this is build artifact size/gzip calculation, not measured browser transfer or deployed CDN payload. Production build scan found no `BENCH-` or generator marker strings in `dist`.

## Findings and optimization priorities

### Confirmed measurements (Node-only)

| Priority | Finding | Evidence | Recommendation | Target |
|---|---|---|---|---|
| P2 | Search document construction scales into hundreds of ms for synthetic long descriptions. | 2000: median 314.122 ms; 5000: single 821.425 ms. | Profile actual eager document initialization and field extraction in browser; consider incremental/lazy document fields only if browser trace confirms user-visible startup cost. | R10.3 |
| P2 | Broad mixed-text query over generated prebuilt docs increases with corpus size. | 2000: 48.669 ms median; 5000 single 121.442 ms. | Trace actual input-to-result and ranking on target browser; only then optimize normalization/matching or defer broad results. | R10.3 |
| P2* | Filter fixture fallback rebuild cost is high. | 2000: 358.062 ms median, but generated IDs miss production `documentById` cache. | Benchmark a real injected search/filter index before changing production code; do not treat these numbers as confirmed UI latency. | R10.3 measurement follow-up |

No browser-confirmed bottleneck exists. Layout engine times on this test are small, but they do not prove rendering is fast. No memory leak evidence was collected. No optimization was applied based on these measurements.

### Static architecture risks (not measured bottlenecks)

- Search documents and several analysis selectors are eager module-scope computations; measure cold/warm production startup and determine whether Project Health/Readiness are required before first paint.
- Layout is recomputed as a pure projection when its caller dependencies change; no browser instrumentation currently proves which interactions trigger it or how costly React reconciliation is.
- React Flow visible-element rendering is enabled, but mounted node/edge counts and pan/zoom frame-time metrics are unavailable.
- `buildLayout` and filter/search selectors use formal global singleton data; benchmark fixture injection is incomplete for warmed search/filter, Milestone, asset and full Health adapters.

## Browser and correctness status

No Chromium/Firefox/Playwright executable or package was found. Browser version, OS browser runtime, viewport/DPR, zoom, GPU, React Profiler commits, mounted nodes/edges, FPS/frame time, long tasks, startup FCP/LCP/interactive, Inspector/Explorer interaction duration, heap and memory leak checks are **Pending Verification**. No screenshots were captured. Existing automated tests validate generator repeatability, exact node counts, valid references/DAG, real production task ownership, finite all-expanded layout positions, and invalid-profile diagnostics; they do not substitute for browser acceptance.

## R10.2 / R10.3 next measurements

- **R10.2:** Add browser automation/Profiler baseline before touching rendering; measure actual `Shown/In View/Mounted` counts, React commits and rAF frame intervals at semantic zoom boundaries, high-width branch expansion and edge-layer modes. Then isolate any measured layout/routing or DOM bottleneck.
- **R10.3:** Add injectable data-index factories for search/filter/progress/readiness/Health benchmarks or isolate selectors from formal singletons; measure startup eager work, warmed/cold query, facet/filter, milestone overlap, high fanout, Health issue-heavy and full Asset selectors. Add cache invalidation and memory/history observations.

These are proposed follow-up measurements, not claims of user-facing performance improvement.
