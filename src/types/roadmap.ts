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

export interface AssetMetadata {
  category: string;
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
