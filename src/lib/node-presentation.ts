import {
  Activity,
  Box,
  CircleCheck,
  Flag,
  FolderKanban,
  Layers3,
  SquareCheck,
  Workflow,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { projectConfig } from "@/config/project";

import { stages } from "@/data/roadmap";

import { getProgress } from "@/lib/progress";

import { getDependencyIds } from "@/lib/roadmap-index";

import type { RoadmapItem, RoadmapType } from "@/types/roadmap";

export type NodeDisplayMode = "detailed" | "compact" | "overview";

export type NodePriority = NonNullable<RoadmapItem["priority"]>;

export interface NodeTypePresentation {
  label: string;

  icon: LucideIcon;

  color: string;

  surface: string;
}

export interface NodeStatistics {
  childCount: number;

  dependencyCount: number;

  resourceCount: number;

  requirementCount: number;

  keywordCount: number;

  completed: number;

  total: number;

  percentage: number;

  hasChildren: boolean;

  showProgress: boolean;

  isCurrentStage: boolean;

  isComplete: boolean;
}

/* =========================================================
   Display modes
   ========================================================= */

export const NODE_DISPLAY_THRESHOLDS = {
  detailed: 0.65,

  compact: 0.32,
} as const;

export function getNodeDisplayMode(zoom: number): NodeDisplayMode {
  if (zoom >= NODE_DISPLAY_THRESHOLDS.detailed) {
    return "detailed";
  }

  if (zoom >= NODE_DISPLAY_THRESHOLDS.compact) {
    return "compact";
  }

  return "overview";
}

/* =========================================================
   Node type presentation
   ========================================================= */

export const nodeTypePresentation: Record<RoadmapType, NodeTypePresentation> = {
  root: {
    label: "Project",

    icon: Layers3,

    color: "#e3e4eb",

    surface: "rgba(225, 227, 238, 0.06)",
  },

  stage: {
    label: "Stage",

    icon: FolderKanban,

    color: "#9bb5ff",

    surface: "rgba(120, 154, 240, 0.09)",
  },

  system: {
    label: "System",

    icon: Workflow,

    color: "#b7a4ed",

    surface: "rgba(160, 135, 230, 0.09)",
  },

  task: {
    label: "Task",

    icon: SquareCheck,

    color: "#a0a1ad",

    surface: "rgba(160, 161, 173, 0.07)",
  },

  asset: {
    label: "Asset",

    icon: Box,

    color: "#76c9d2",

    surface: "rgba(89, 187, 201, 0.09)",
  },

  milestone: {
    label: "Milestone",

    icon: Flag,

    color: "#83d8ae",

    surface: "rgba(92, 194, 143, 0.09)",
  },

  operations: {
    label: "Operations",

    icon: Activity,

    color: "#e5b47c",

    surface: "rgba(226, 167, 102, 0.09)",
  },
};

/* =========================================================
   Priority presentation
   ========================================================= */

export const priorityPresentation: Record<
  NodePriority,
  {
    label: string;

    color: string;

    background: string;
  }
> = {
  P0: {
    label: "Critical priority",

    color: "#ee9797",

    background: "rgba(223, 103, 103, 0.10)",
  },

  P1: {
    label: "High priority",

    color: "#e7b27a",

    background: "rgba(226, 167, 92, 0.10)",
  },

  P2: {
    label: "Normal priority",

    color: "#9ab6f6",

    background: "rgba(118, 153, 232, 0.10)",
  },

  P3: {
    label: "Low priority",

    color: "#a2a3ae",

    background: "rgba(153, 155, 169, 0.09)",
  },
};

/* =========================================================
   Stage order
   ========================================================= */

const stageNumbers = new Map(
  stages.map((stage, index) => [stage.id, String(index + 1).padStart(2, "0")]),
);

export function getStageNumber(id: string): string | undefined {
  return stageNumbers.get(id);
}

export function getNodeTypeLabel(item: RoadmapItem): string {
  if (item.type === "stage") {
    const number = getStageNumber(item.id);

    if (number) {
      return `Stage ${number}`;
    }
  }

  return nodeTypePresentation[item.type].label;
}

/* =========================================================
   Cached statistics
   ========================================================= */

const statisticsCache = new WeakMap<RoadmapItem, NodeStatistics>();

export function getNodeStatistics(item: RoadmapItem): NodeStatistics {
  const cached = statisticsCache.get(item);

  if (cached) {
    return cached;
  }

  const children = item.children ?? [];

  const hasChildren = children.length > 0;

  const isRoot = item.type === "root";

  const progress = isRoot
    ? getProgress(stages)
    : hasChildren
      ? getProgress(children)
      : {
          total: 1,

          completed: item.status === "completed" ? 1 : 0,

          percentage: item.status === "completed" ? 100 : 0,
        };

  const dependencyCount = getDependencyIds(item.id).length;

  const statistics: NodeStatistics = {
    childCount: children.length,

    dependencyCount,

    resourceCount: item.resources?.length ?? 0,

    requirementCount: item.requirements?.length ?? 0,

    keywordCount: item.keywords?.length ?? 0,

    completed: progress.completed,

    total: progress.total,

    percentage: progress.percentage,

    hasChildren,

    showProgress: isRoot || hasChildren,

    isCurrentStage:
      item.type === "stage" && item.id === projectConfig.currentStageId,

    isComplete:
      hasChildren || isRoot
        ? progress.total > 0 && progress.completed === progress.total
        : item.status === "completed",
  };

  statisticsCache.set(item, statistics);

  return statistics;
}

/* =========================================================
   Icons
   ========================================================= */

export function getNodeIcon(item: RoadmapItem): LucideIcon {
  if (item.type === "task" && item.status === "completed") {
    return CircleCheck;
  }

  return nodeTypePresentation[item.type].icon;
}
