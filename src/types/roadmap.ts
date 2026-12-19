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

export interface Resource {
  title: string;
  url: string;
}

export interface RoadmapItem {
  id: string;

  title: string;

  description: string;

  type: RoadmapType;

  status: RoadmapStatus;

  priority?: "P0" | "P1" | "P2" | "P3";

  version?: string;

  dependencies?: string[];

  requirements?: string[];

  resources?: Resource[];

  keywords?: string[];

  children?: RoadmapItem[];
}
