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

  /**
   * Nested development items.
   */
  children?: RoadmapItem[];
}
