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
