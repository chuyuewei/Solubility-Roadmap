

## R05.3 — Context Menu & Keyboard Interaction (partial implementation)
- [x] Audited project brief, architecture, design system, status, decisions, QA checklist, existing context menu, shortcut dialog, keyboard helper, roadmap/relationship indexes, preferences, and R05.2 actual state.
- [x] Existing node context menu and Escape/arrow-key navigation were present before this task. R05.2 is partial: Overview/Local minimap, viewport history, zoom menu, fit selection, and safe-area integration are absent; existing MiniMap pannable/zoomable, base controls, Fit View, branch fit, and latest-request viewport controller exist.
- [x] Added pure local Markdown Development Brief formatter using real node fields, structural ancestors, direct children, indexed relationship summaries, and safe HTTP(S) resource links. Added focused tests.
- [x] Expanded node menu metadata and Copy ID/Title/Direct Link/Breadcrumb/Development Brief actions; clipboard errors are reported rather than silently reported as success; menu clamps to viewport after measuring and scrolls at short heights.
- [x] Build, all existing automated suites, new canvas-navigation and development-brief tests, and whitespace check passed.
- [ ] Unified command registry, canvas context menu, favorites/Sidebar group, shortcut unification/dialog generated from registry, all-mode/type-aware menu actions, full clipboard fallback, and complete R05.3 acceptance matrix remain unimplemented.
- [ ] Browser verification, screenshots, touch, clipboard permission-denied browser testing, menu placement interaction testing — Pending; not performed.
