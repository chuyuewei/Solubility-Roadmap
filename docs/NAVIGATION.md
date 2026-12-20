# Navigation, history and deep links (R08.3)

## Current supported behavior

Node links use the legacy-compatible hash format `#node=<stable-id>`; an optional Inspector tab is `&tab=overview|tasks|resources|lifecycle|related`. Overview is omitted when generating canonical links. IDs and tab names are validated, unknown parameters/duplicates are rejected, and unknown roadmap IDs are ignored rather than dereferenced. Lifecycle is rendered only for asset nodes. Existing Inspector copy-direct-link remains node-only; `getNodeDirectLink(id, tab?)` can also generate a tab link. No record/section anchors are advertised because the current Inspector has no stable section-anchor registry.

Explicit node navigation updates an in-memory bounded history (40 entries) and the URL. Consecutive identical node+tab contexts are coalesced; navigating after Back truncates the forward branch. Header Back/Forward controls expose this application history. URL hash changes and browser popstate are observed, so old `#node=` links continue to work. This history contains stable node/tab identifiers only and is not persisted.

## Scope and limitations

This implementation replaces the former 100-entry ID-only Inspector stack and adds typed canonical links and visible global controls. Each entry can carry a bounded in-memory workspace snapshot (selection, active node, Inspector tab/scroll, expansion, filters and filter-return state, Focus root/stack/suspended return and viewport). A navigation from Overview into a Stage/Milestone/task stores the origin context on the current entry; Back restores it without pushing a second navigation. Snapshot objects are small stable-ID/UI-state records and are not persisted. Ordinary tab selection replaces the current URL state without adding an entry. Browser popstate/hash navigation and App Back/Forward share entry IDs where available; cross-browser rendering and interaction still require manual validation. Dialog open/close is not a history entry. Explorer has no confirmed implementation in this project, so no Explorer snapshot is claimed. No stable Inspector section/record anchors exist.

Recents remain a separate stable-ID preference, Favorites remain independent. No business data, backend, account data, or private content is added to URLs/history. Preference reads/writes are guarded against malformed JSON and unavailable localStorage.

## Verification

`npm run test:navigation-history` covers canonical/legacy parsing, invalid inputs, bounded history, duplicate suppression and forward-branch truncation. `npm run build` and all existing registered suites passed in this implementation pass. Browser interaction, refresh fidelity, responsive controls and screen-reader behavior require manual verification and are not claimed by unit tests.
