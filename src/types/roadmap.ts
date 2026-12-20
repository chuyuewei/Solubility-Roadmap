export type RoadmapStatus =
  | "not_started"
  | "in_progress"
  | "review"
  | "testing"
  | "completed"
  | "blocked"
  | "on_hold";

export type RoadmapType =
  | "root"
  | "stage"
  | "system"
  | "task"
  | "asset"
  | "milestone"
  | "operations";

export type RoadmapPriority = "P0" | "P1" | "P2" | "P3";

/** Explicit task accounting override. Legacy `task` leaves remain deliverables by default. */
export type WorkKind = "deliverable" | "recurring" | "informational";
export type MilestoneApprovalState = "not_assessed" | "pending_review" | "approved" | "rejected";

export interface Resource {
  title: string;

  url: string;

  description?: string;
}

export type AssetAcquisitionMethod = "custom" | "external" | "commission" | "reuse" | "existing_project" | "other";
export type AssetPriceStatus = "free" | "paid" | "unknown" | "not_applicable";
export type AssetProductionMethod = "manual" | "ai_assisted" | "hybrid" | "modified" | "other";
export type AssetReusability = "single_use" | "reusable" | "modular" | "unknown";
export type PlaceholderPolicy = "allowed" | "not_allowed" | "unspecified";
export type AssetLifecycle = "planned" | "research" | "sourcing" | "in_production" | "acquired" | "imported" | "integrated" | "validated" | "deprecated" | "replaced" | "archived";
export type AssetLicenseStatus = "unverified" | "verified" | "restricted" | "rejected" | "not_applicable";
export type AssetSourceRole = "original" | "acquired" | "candidate" | "reference" | "component" | "documentation";
export type SourceAvailability = "available" | "unavailable" | "removed" | "archived" | "unknown";
export type PermissionStatus = "allowed" | "conditional" | "restricted" | "prohibited" | "unknown" | "not_applicable";
export type AttributionRequirement = "required" | "not_required" | "conditional" | "unknown" | "not_applicable";
export type UsageContext = "reference_only" | "internal_development" | "prototype" | "in_game" | "public_release" | "promotion" | "source_distribution" | "development_tool";
export type ReviewStatus = "not_reviewed" | "pending" | "passed" | "failed" | "needs_changes" | "not_applicable";
export interface AssetSource { id?: string; role?: AssetSourceRole; adopted?: boolean; name?: string; description?: string; type?: string; platform?: string; url?: string; author?: string; authors?: string[]; creator?: string; publisher?: string; authorUrl?: string; externalId?: string; originalVersion?: string; publicationDate?: string; language?: string; availability?: SourceAvailability; lastChecked?: string; availabilityNotes?: string; archiveUrl?: string; licenseName?: string; licenseUrl?: string; licenseStatus?: AssetLicenseStatus; attribution?: string; restrictions?: string[]; notes?: string; price?: { model?: "free" | "paid" | "unknown" | "not_applicable"; amount?: number; currency?: string }; acquiredAt?: string; originalFormat?: string }
export interface AssetPermission { status: PermissionStatus; notes?: string; conditions?: string[]; termsUrl?: string; reviewedAt?: string }
export interface AssetLicenseRecord { id: string; name: string; identifier?: string; family?: string; version?: string; url?: string; termsUrl?: string; customTerms?: string; sourceIds: string[]; componentIds?: string[]; originalVersion?: string; verification: AssetLicenseStatus | "pending_review"; notApplicableReason?: string; reviewedAt?: string; effectiveDate?: string; expiryDate?: string; nextReviewDate?: string; evidence?: Array<{ id: string; type: "original_source" | "official_license" | "platform_terms" | "public_author_statement" | "purchase_retained_offline" | "permission_retained_offline" | "commission_retained_offline" | "internal_review" | "other"; publicUrl?: string; sanitizedReference?: string; note?: string }>; permissions?: Partial<Record<"commercialUse" | "modification" | "redistribution" | "embeddedDistribution" | "robloxUsage" | "publicPublication" | "sourceDistribution" | "promotion" | "sublicensing", AssetPermission>>; attributionRequirement?: AttributionRequirement; licenseNoticesRequired?: boolean; sourceDisclosureRequired?: boolean; notes?: string[] }
export interface AssetComponent { id: string; name: string; assetId?: string; sourceId?: string; licenseId?: string; role: "adopted" | "embedded" | "reference_only" | "candidate"; modification?: "unmodified" | "modified" | "unknown"; usageScopes?: UsageContext[]; notes?: string }
export interface AssetModification { id: string; title: string; description?: string; date?: string; originalVersion?: string; resultingVersion?: string; taskIds?: string[]; sourceIds?: string[]; notes?: string }
export interface AssetAttribution { id: string; sourceId?: string; componentId?: string; licenseId?: string; workTitle?: string; authors?: string[]; exactText?: string; modificationStatement?: string; notices?: string[]; copyrightNotice?: string; licenseReproduction?: string; language?: string; scopes?: UsageContext[]; destinations?: string[]; status?: "draft" | "reviewed"; notes?: string }
export interface ThirdPartyReviewItem { id: string; category: string; title: string; description?: string; instructions?: string; status: ReviewStatus; reviewedAt?: string; findings?: string; resolutionNotes?: string; taskIds?: string[]; resourceUrls?: string[]; notApplicableReason?: string }
export interface AssetProvenance { licenses?: AssetLicenseRecord[]; components?: AssetComponent[]; modifications?: AssetModification[]; attribution?: AssetAttribution[]; reviews?: ThirdPartyReviewItem[]; intendedScopes?: UsageContext[]; originalType?: string; originalDescription?: string; originalTitle?: string; originalVersion?: string; sourceLanguage?: string; acquisitionNotes?: string; acquisitionDate?: string; evidenceNotes?: string }

/** Optional source-owned metadata for Asset nodes. Game version stays on RoadmapItem.version. */
export interface AssetTechnicalSpecifications {
  productionTool?: string;
  sourceFormat?: string;
  exportFormat?: string;
  targetPlatform?: string;
  triangleBudget?: number;
  actualTriangles?: number;
  meshCount?: number;
  materialCount?: number;
  textureResolution?: string;
  dimensions?: string;
  scale?: string;
  pivot?: string;
  collision?: string;
  optimization?: string;
  lod?: string;
  rigCompatibility?: string;
  duration?: string;
  sampleRate?: string;
  channels?: string;
  loop?: boolean;
  spatialAudio?: boolean;
  resolution?: string;
  format?: string;
  tiling?: boolean;
  maps?: string[];
  transparency?: boolean;
  notes?: string[];
}

export interface AssetKeywordGroup { id: "general" | "specific" | "style" | "optimized" | "roblox" | "reference" | "tutorial"; label?: string; keywords: string[] }

export type ProductionPhaseId = string;
export interface ProductionPhase { id: ProductionPhaseId; title: string; description?: string; taskIds: string[]; optional?: boolean }
export interface ProductionToolReference { toolId: string; role?: string; required?: boolean; version?: string }
export interface AssetDeliverable { id: string; title: string; category: "source" | "export" | "game_asset" | "configuration" | "documentation" | "other"; expectedFormat?: string; suggestedFilename?: string; description?: string; required?: boolean; relatedTaskId?: string; recordedStatus?: "expected" | "prepared" | "verified" | "missing" | "not_applicable" }
export interface ProductionMetric { id: string; label: string; unit?: string; target?: number; minimum?: number; maximum?: number; actual?: number; comparison?: "max" | "min" | "equal" | "range" | "manual"; notes?: string }
export interface AssetProductionMetadata { workflowId?: string; workflowLabel?: string; phases?: ProductionPhase[]; productionTools?: ProductionToolReference[]; metrics?: ProductionMetric[]; deliverables?: AssetDeliverable[]; importRequirements?: string[]; integrationRequirements?: string[]; testingNotes?: string[]; acceptanceCriteria?: string[]; notes?: string[] }

export type AssetUsageState = "planned" | "referenced" | "integrated" | "validated" | "migrating" | "removed" | "unknown";
export interface AssetUsageRecord { id: string; assetId: string; role?: string; context?: string; state?: AssetUsageState; intendedVersion?: string; integratedVersion?: string; integrationTaskId?: string; validationTaskId?: string; notes?: string }
export interface AssetFamilyMetadata { id: string; title: string; descriptionZh?: string; category?: string; canonicalAssetId?: string; role?: string; guidelines?: string[]; compatibilityNotes?: string[]; standards?: string[]; documentation?: string[] }
export type AssetChangeType = "initial_release" | "prototype" | "visual_update" | "geometry_update" | "material_update" | "audio_update" | "animation_update" | "functional_update" | "integration_update" | "compatibility_update" | "optimization" | "bug_fix" | "breaking_change" | "other";
export interface AssetVersionRecord { id: string; version: string; title: string; date?: string; order?: number; summary?: string; changes?: AssetChangeType[]; details?: string[]; technicalChanges?: string[]; visualChanges?: string[]; functionalChanges?: string[]; compatibility?: "compatible" | "review_required" | "breaking_change" | "unknown" | "not_applicable"; validation?: "not_validated" | "pending" | "passed" | "failed" | "needs_changes" | "not_applicable"; metrics?: Partial<Record<"triangles" | "materials" | "textures", { value: number; unit: string }>>; taskIds?: string[]; rollbackNotes?: string }
export interface AssetReplacementRecord { id: string; originalAssetId: string; targetAssetId: string; reason?: string; type?: "placeholder_upgrade" | "quality" | "optimization" | "compatibility" | "visual_redesign" | "technical_redesign" | "license" | "source_unavailable" | "other"; scope?: "all_consumers" | "selected_consumers" | "usage_records" | "contextual" | "unconfigured"; status?: "proposed" | "planned" | "preparing" | "migrating" | "validation_required" | "completed" | "cancelled"; targetMilestone?: string; notes?: string }
export type AssetMigrationState = "pending" | "planned" | "in_progress" | "migrated" | "validation_required" | "validated" | "blocked" | "excluded" | "cancelled";
export interface AssetMigrationRecord { id: string; replacementId: string; consumerId: string; usageId?: string; state: AssetMigrationState; excludedReason?: string; originalVersion?: string; targetVersion?: string; taskIds?: string[]; requirements?: string[]; notes?: string }
export type AssetMaintenanceTrigger = "before_release" | "before_milestone" | "after_asset_change" | "after_dependency_change" | "after_platform_update" | "after_integration_change" | "when_source_changes" | "license_review_due" | "performance_issue" | "on_replacement" | "periodic" | "manual" | "other";
export interface AssetMaintenancePolicy { id: string; purpose?: string; triggers: AssetMaintenanceTrigger[]; intervalMonths?: number; lastReviewDate?: string; nextReviewDate?: string; checks?: string[]; taskIds?: string[]; operationIds?: string[]; notes?: string }
export interface AssetMaintenanceRecord { id: string; date: string; title: string; status: "planned" | "reviewed" | "passed" | "needs_changes" | "failed" | "resolved" | "not_applicable"; summary?: string; findings?: string[]; taskIds?: string[]; operationIds?: string[]; outstandingIssues?: string[] }
export interface AssetLifecycleMetadata { family?: AssetFamilyMetadata; variantOf?: string; variants?: string[]; reuseGuidelines?: string[]; compatibilityNotes?: string[]; currentVersionId?: string; versions?: AssetVersionRecord[]; placeholderState?: "placeholder" | "not_placeholder" | "unknown"; placeholderPurpose?: string; replacementRecords?: AssetReplacementRecord[]; migrationRecords?: AssetMigrationRecord[]; migrationScope?: Array<{ consumerId: string; usageId?: string; reason?: string }>; maintenancePolicies?: AssetMaintenancePolicy[]; maintenanceHistory?: AssetMaintenanceRecord[]; deprecatedReason?: string; deprecatedDate?: string; lastSupportedVersion?: string; knownLimitations?: string[] }

export interface AssetMetadata {
  category: string;
  lifecycleData?: AssetLifecycleMetadata;
  keywordGroups?: AssetKeywordGroup[];
  production?: AssetProductionMetadata;
  subcategory?: string;
  tags?: string[];
  acquisitionMethod?: AssetAcquisitionMethod;
  price?: { status: AssetPriceStatus; amount?: number; currency?: string; notes?: string };
  productionMethod?: AssetProductionMethod;
  reusability?: AssetReusability;
  placeholderPolicy?: PlaceholderPolicy;
  lifecycle?: AssetLifecycle;
  assetVersion?: string;
  targetPlatform?: string[];
  sources?: AssetSource[];
  provenance?: AssetProvenance;
  technical?: AssetTechnicalSpecifications;
  sourceName?: string;
  sourcePlatform?: string;
  author?: string;
  sourceUrl?: string;
  authorUrl?: string;
  externalAssetId?: string;
  acquisition?: string[];
  productionTools?: string[];
  importFormats?: string[];
  license?: { name?: string; url?: string; verified?: boolean; attributionRequired?: boolean; modificationAllowed?: boolean; commercialUseAllowed?: boolean };
  specifications?: { triangleBudget?: number; textureResolution?: string; collision?: string; pivot?: string; notes?: string[] };
  productionSteps?: string[];
  integration?: string[];
  maintenance?: string[];
  placeholder?: boolean;
  /** @deprecated Reverse lookup is derived from RoadmapItem.assetIds; do not author duplicate usage lists. */
  usedByIds?: string[];
}

export interface RoadmapItem {
  /**
   * Unique and stable node ID.
   */
  id: string;

  /**
   * English node title.
   */
  title: string;

  /** Optional concise display label for low-zoom presentation; formal title remains unchanged. */
  shortTitle?: string;

  /**
   * Chinese development description.
   */
  description: string;

  type: RoadmapType;

  status: RoadmapStatus;

  /** Optional explicit workload semantics; unconfigured non-task leaves are not counted. */
  workKind?: WorkKind;

  /** Milestone only: explicit scope entries are dynamic structural targets by default. */
  scopeMode?: "dynamic" | "fixed";

  /** Author-maintained approval, independent from computed scope completion. */
  approvalState?: MilestoneApprovalState;

  priority?: RoadmapPriority;

  /**
   * Game version, not roadmap application version.
   */
  version?: string;

  /**
   * Development objectives.
   */
  objectives?: string[];

  /**
   * Functional and technical requirements.
   */
  requirements?: string[];

  /**
   * Ordered implementation steps.
   */
  implementation?: string[];

  /**
   * Conditions required for acceptance.
   */
  acceptanceCriteria?: string[];

  /**
   * Additional considerations and warnings.
   */
  notes?: string[];

  /**
   * IDs of prerequisite nodes. `dependencyScope: "descendants"` explicitly applies these hard gates to descendant work.
   */
  dependencies?: string[];

  /** Required dependencies default to this node's own work only; descendants is an explicit inherited policy. */
  dependencyScope?: "self" | "descendants";

  /** Explicitly propagate this node's Blocked/On Hold authored state to its descendant work. */
  executionPolicy?: "self" | "descendants";

  /** Optional softer prerequisite; never blocks readiness. */
  recommendedDependencies?: string[];

  /** Stable IDs of assets this node consumes; inverse Used By is indexed. */
  assetIds?: string[];

  /** Optional detailed slots; legacy assetIds remain supported and are normalized without double counting. */
  assetUsages?: AssetUsageRecord[];

  /** Undirected system integration links, declared once. */
  integrationIds?: string[];

  /** Undirected general associations, declared once. */
  relatedIds?: string[];

  /** Node IDs included in this milestone's acceptance scope. */
  scopeIds?: string[];

  /** For a replacement asset, the original asset ID; edge is original → this item. */
  replacesId?: string;

  /**
   * External documentation and references.
   */
  resources?: Resource[];

  /**
   * Suggested search terms.
   */
  keywords?: string[];

  /** Explicit source-authored bilingual synonyms; never automatically translated. */
  searchAliases?: string[];

  /** Optional asset-specific acquisition, license and production data. */
  asset?: AssetMetadata;

  /**
   * Nested development items.
   */
  children?: RoadmapItem[];
}
