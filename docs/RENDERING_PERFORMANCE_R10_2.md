# R10.2 — Rendering, Viewport & Interaction Performance

## Status

R10.2 implementation is limited to a stable viewport-ref callback at the `App` → `RoadmapCanvas` boundary. Build and automated tests are the verification target for this change. Browser rendering and interaction verification remain **Pending Verification**: this environment has no Chromium, Firefox, Playwright, or Puppeteer installation. No browser measurements are claimed.

## Scope and data integrity

This phase preserves the R10.1 generator, deterministic seed, historical `benchmarks/results/baseline.json` and `extended.json`, and production roadmap data/preferences. No stress fixture is injected into production. No rendering benchmark app was added: the static-index and app-wide state coupling would make a canvas-only substitute misleading. R10.1 algorithm timings are not browser rendering measurements and are not repeated here.

## Change

`App` now passes a `useCallback`-stable `onViewportChange` handler to `RoadmapCanvas`. The handler still writes only the current viewport to the existing ref; it does not alter viewport persistence or product state. This prevents the callback identity changing on unrelated parent renders, which otherwise invalidates effects depending on `onViewportChange`. This is a source-level stability improvement, not a measured FPS or latency gain.

`decorateLayout` currently maps all layout nodes and creates new node/data objects whenever its dependencies change. That is a static code observation only. Without browser/React profiler evidence, no broad memoization, culling, virtualization, or graph rewrite was attempted.

## Verification

- Build and existing automated test suites: record results from this R10.2 run below.
- Browser baseline, DOM/SVG counts, visible/mounted nodes and edges, frame time/FPS, React commits, interaction latency, memory, screenshots: **Pending Verification**.
- HOTFIX 01 node-click behavior and browser interaction matrix: **Pending Verification** in a real browser.
- Mixed-2000 consistency across canvas, navigation, search/filter, Inspector, Overview, and indexes: **Pending Verification**; no isolated benchmark workspace was created because it would not exercise the complete application data context safely.

## Follow-up

When a supported browser and React profiling workflow are available, establish reproducible real-browser baselines before considering node/edge identity optimization, viewport culling, or any larger rendering changes. Keep viewport-rendered counts distinct from full business/layout/search/progress/dependency/asset/health universes. R10.3 search engine work remains out of scope.
