# Asset provenance, licensing and review (R07.4)

This document describes source-maintained metadata only. The UI does not give legal advice or verify source terms. Do not place receipts, private contracts/messages, credentials, personal emails, signed/private links or local absolute paths in code shipped to the static frontend. Store sensitive evidence separately. `safePublicUrl` permits HTTPS without embedded credentials or common credential query keys; this is a display safety check, not proof a URL is publicly safe.

`RoadmapItem.asset.sources` is the single source-record collection (legacy fields remain optional). Give each record a stable `id`, set `role`, and explicitly set `adopted: true` only when the source is actually used. Candidate/reference records remain unadopted. The app never selects the first candidate automatically. `asset.provenance.licenses` stores one record per distinct license and links source/component IDs; permissions remain separate from verification and price. `provenance.components` records embedded/adopted components, or links the canonical Asset node via `assetId`. Review items are human-authored and do not become Roadmap Tasks or alter progress. Credits only include explicitly adopted sources whose asset scope includes `public_release`.

## Typed authoring examples

All values below are **fictional test placeholders**, not source claims or production roadmap records. Never copy placeholder author names or URLs into production data without checking the real source.

```ts
import type { RoadmapItem } from "@/types/roadmap";

// A. Internal original: no external source means no purchase/license record is invented.
export const internalModel = {
  id: "AST-TEST-INTERNAL", title: "Test Internal Model", description: "Fictional fixture.",
  type: "asset", status: "not_started", asset: { category: "Model", acquisitionMethod: "custom", productionMethod: "manual",
    provenance: { intendedScopes: ["internal_development"] } },
} satisfies RoadmapItem;

// B. External source: unknown rights remain unknown; Free never implies permission.
export const externalModel = {
  id: "AST-TEST-EXTERNAL", title: "Test External Model", description: "Fictional fixture.",
  type: "asset", status: "not_started", asset: { category: "Model", acquisitionMethod: "external",
    sources: [{ id: "SRC-EXT", role: "original", adopted: true, name: "Fictional test source", author: "Fixture creator", platform: "Test platform", externalId: "string-id-01", url: "https://example.invalid/asset", price: { model: "free" }, availability: "unknown" }],
    provenance: { intendedScopes: ["in_game", "public_release"], licenses: [{ id: "LIC-EXT", name: "Unknown", sourceIds: ["SRC-EXT"], verification: "unverified", permissions: { commercialUse: { status: "unknown" }, modification: { status: "unknown" }, embeddedDistribution: { status: "unknown" }, robloxUsage: { status: "unknown" } } }] } },
} satisfies RoadmapItem;

// C. Fictional audio record with explicit reviewed test attribution and review results.
export const testAudio = {
  id: "AST-TEST-AUDIO", title: "Test Audio", description: "Fictional fixture.", type: "asset", status: "not_started",
  asset: { category: "Sound Effect", acquisitionMethod: "external",
    sources: [{ id: "SRC-AUDIO", role: "acquired", adopted: true, name: "Fixture audio", authors: ["Fixture author"], url: "https://example.invalid/audio" }],
    provenance: { intendedScopes: ["in_game", "public_release"], licenses: [{ id: "LIC-AUDIO", name: "Fixture custom license", sourceIds: ["SRC-AUDIO"], verification: "verified", reviewedAt: "2026-06-01", evidence: [{ id: "EVD-AUDIO", type: "internal_review", sanitizedReference: "TEST-RECORD-01" }], attributionRequirement: "required", permissions: { commercialUse: { status: "allowed", reviewedAt: "2026-06-01" }, robloxUsage: { status: "allowed", reviewedAt: "2026-06-01" } } }], attribution: [{ id: "ATTR-AUDIO", sourceId: "SRC-AUDIO", licenseId: "LIC-AUDIO", workTitle: "Fixture audio", authors: ["Fixture author"], exactText: "Fictional test credit; not real attribution.", status: "reviewed", scopes: ["public_release"] }], reviews: [{ id: "REV-AUDIO", category: "source", title: "Review fixture source", status: "passed", reviewedAt: "2026-06-01", findings: "Fictional test finding." }] } },
} satisfies RoadmapItem;

// D. Custom asset containing an independently licensed embedded component.
export const combinedFixture = {
  id: "AST-TEST-COMBINED", title: "Test Combined Asset", description: "Fictional fixture.", type: "asset", status: "not_started",
  asset: { category: "Model", acquisitionMethod: "custom", provenance: {
    intendedScopes: ["public_release"],
    components: [{ id: "CMP-MATERIAL", name: "Embedded test material", role: "embedded", sourceId: "SRC-MAT", licenseId: "LIC-MAT", modification: "modified", usageScopes: ["in_game", "public_release"] }],
    licenses: [{ id: "LIC-MAT", name: "Unreviewed fixture terms", sourceIds: ["SRC-MAT"], componentIds: ["CMP-MATERIAL"], verification: "pending_review", attributionRequirement: "unknown" }],
    modifications: [{ id: "MOD-01", title: "Material adjustment", description: "Fictional example only.", sourceIds: ["SRC-MAT"] }],
  }, sources: [{ id: "SRC-MAT", role: "component", adopted: true, name: "Fixture material source", url: "https://example.invalid/material" }] },
} satisfies RoadmapItem;

// E. Candidates stay unselected and are excluded from project credits.
export const candidateAsset = {
  id: "AST-TEST-CANDIDATE", title: "Test Candidate Asset", description: "Fictional fixture.", type: "asset", status: "not_started",
  asset: { category: "Model", acquisitionMethod: "external", sources: [
    { id: "SRC-CAND-A", role: "candidate", adopted: false, name: "Candidate A", url: "https://example.invalid/candidate-a" },
    { id: "SRC-CAND-B", role: "candidate", adopted: false, name: "Candidate B", url: "https://example.invalid/candidate-b" },
  ] },
} satisfies RoadmapItem;

// F. Development tool use is scoped separately from game content.
export const pluginFixture = {
  id: "AST-TEST-PLUGIN", title: "Test Development Plugin", description: "Fictional fixture.", type: "asset", status: "not_started",
  asset: { category: "Plugin", acquisitionMethod: "external", sources: [{ id: "SRC-PLUGIN", role: "acquired", adopted: true, name: "Fixture publisher", url: "https://example.invalid/plugin" }],
    provenance: { intendedScopes: ["development_tool"], licenses: [{ id: "LIC-PLUGIN", name: "Unverified fixture terms", sourceIds: ["SRC-PLUGIN"], verification: "unverified" }] } },
} satisfies RoadmapItem;

// G. Human review results do not modify the real Task status or project progress.
export const reviewedModel = {
  id: "AST-TEST-REVIEW", title: "Test Reviewed Model", description: "Fictional fixture.", type: "asset", status: "not_started",
  asset: { category: "Model", acquisitionMethod: "external", sources: [{ id: "SRC-REVIEW", role: "acquired", adopted: true, name: "Fixture source", url: "https://example.invalid/model" }],
    provenance: { reviews: [{ id: "REV-STRUCT", category: "structure", title: "Check imported structure", status: "pending", taskIds: ["TASK-ACTUAL-ID-MUST-EXIST"] }, { id: "REV-SCRIPT", category: "scripts", title: "Review scripts", status: "not_applicable", notApplicableReason: "No script content is in scope." }] } },
} satisfies RoadmapItem;

// H. Distinct source/license records preserve component-specific terms.
export const multiLicense = {
  id: "AST-TEST-MULTI-LICENSE", title: "Test Multi-license Asset", description: "Fictional fixture.", type: "asset", status: "not_started",
  asset: { category: "UI Asset", acquisitionMethod: "custom", sources: [
    { id: "SRC-ICON", role: "component", adopted: true, name: "Fixture icon source" },
    { id: "SRC-FONT", role: "component", adopted: true, name: "Fixture font source" },
  ], provenance: { intendedScopes: ["public_release"], components: [
    { id: "CMP-ICON", name: "Icon component", role: "embedded", sourceId: "SRC-ICON", licenseId: "LIC-ICON" },
    { id: "CMP-FONT", name: "Font component", role: "embedded", sourceId: "SRC-FONT", licenseId: "LIC-FONT" },
  ], licenses: [
    { id: "LIC-ICON", name: "Fixture icon terms", sourceIds: ["SRC-ICON"], componentIds: ["CMP-ICON"], verification: "unverified" },
    { id: "LIC-FONT", name: "Fixture font terms", sourceIds: ["SRC-FONT"], componentIds: ["CMP-FONT"], verification: "pending_review" },
  ] } },
} satisfies RoadmapItem;

// I. Explicit restriction does not become allowed just because verification is recorded.
export const restrictedFixture = {
  id: "AST-TEST-RESTRICTED", title: "Test Restricted Asset", description: "Fictional fixture.", type: "asset", status: "not_started",
  asset: { category: "Prop", acquisitionMethod: "external", sources: [{ id: "SRC-RESTRICT", role: "acquired", adopted: true, name: "Fixture source" }], provenance: { intendedScopes: ["public_release"], licenses: [{ id: "LIC-RESTRICT", name: "Fixture terms", sourceIds: ["SRC-RESTRICT"], verification: "verified", permissions: { commercialUse: { status: "prohibited", notes: "Fictional test restriction." } } }] } },
} satisfies RoadmapItem;
```

These examples are illustrative typed patterns; no example is imported into production roadmap modules.

## Maintenance rules

1. Assign stable, unique source/license/component/review/attribution IDs within each asset.
2. Add source records in `asset.sources`. Mark `role: "candidate"` and `adopted: false` until a source is actually adopted; never rely on list order.
3. Add one license record per actual license, with `sourceIds` and optional `componentIds`. Record verification separately from each permission. Use `unknown` when not checked; do not infer rights from platform, price, or production state.
4. Record permission notes and conditions from the applicable terms. Record review dates as `YYYY-MM-DD`. Keep private evidence offline; only include a sanitized reference or public official URL.
5. Store exact attribution text verbatim when required. `status: "draft"` is not a verified credit. Do not invent author names or credit copy.
6. Record embedded components in `provenance.components`. Prefer `assetId` for an existing canonical Asset Node; otherwise record source/license IDs. Candidate and reference components do not count as adopted content.
7. `provenance.reviews` are human-reviewed records only. Suggested checklist text is not a status. `Not Applicable` requires an explanation. Reviews do not affect tasks, progress or lifecycle.
8. `intendedScopes` controls the credit export scope. Without explicit `public_release`, the app must not claim a release credits list is configured.
9. Derived issue summaries are deterministic hints, not legal findings. Humans maintain `verification`, permission, attribution and review results in source.

R07.4 does not verify real licenses or file safety, does not crawl URLs, and does not inspect external binaries. `Verified` means only that a maintainer recorded a review; it is not a guarantee of legal compliance.
