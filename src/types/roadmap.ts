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
export interface AssetSource { name?: string; platform?: string; url?: string; author?: string; authorUrl?: string; externalId?: string; licenseName?: string; licenseUrl?: string; licenseStatus?: AssetLicenseStatus; attribution?: string; restrictions?: string[] }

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

export interface AssetMetadata {
  category: string;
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
   * IDs of prerequisite nodes.
   */
  dependencies?: string[];

  /** Optional softer prerequisite; never blocks readiness. */
  recommendedDependencies?: string[];

  /** Stable IDs of assets this node consumes; inverse Used By is indexed. */
  assetIds?: string[];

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

  /** Optional asset-specific acquisition, license and production data. */
  asset?: AssetMetadata;

  /**
   * Nested development items.
   */
  children?: RoadmapItem[];
}
