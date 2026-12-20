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

import { getItemProgress, projectProgress } from "@/lib/roadmap-progress";

import { getDependencyIds } from "@/lib/roadmap-index";

import type { RoadmapItem, RoadmapType } from "@/types/roadmap";

import { resolveSemanticZoom, SEMANTIC_ZOOM_THRESHOLDS, type SemanticZoomMode } from "@/lib/semantic-zoom";

export type NodeDisplayMode = SemanticZoomMode;
export { resolveSemanticZoom, SEMANTIC_ZOOM_THRESHOLDS };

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

  completionRatio: number | null;

  hasChildren: boolean;

  showProgress: boolean;

  isCurrentStage: boolean;

  isComplete: boolean;
}

/* =========================================================
   Display modes
   ========================================================= */

export const NODE_DISPLAY_THRESHOLDS = SEMANTIC_ZOOM_THRESHOLDS;

/** Four semantic modes with a small hysteresis band to avoid threshold chatter. */
export function getNodeDisplayMode(zoom: number, current?: NodeDisplayMode): NodeDisplayMode {
  return resolveSemanticZoom(zoom, current);
}

/* =========================================================
   Node type presentation
   ========================================================= */

export const nodeTypePresentation: Record<RoadmapType, NodeTypePresentation> = {
  root: {
    label: "Project",

    icon: Layers3,

    color: "var(--foreground)",

    surface: "color-mix(in srgb, var(--foreground) 6%, transparent)",
  },

  stage: {
    label: "Stage",

    icon: FolderKanban,

    color: "var(--accent)",

    surface: "var(--accent-soft)",
  },

  system: {
    label: "System",

    icon: Workflow,

    color: "var(--system)",

    surface: "var(--system-soft)",
  },

  task: {
    label: "Task",

    icon: SquareCheck,

    color: "var(--text-secondary)",

    surface: "var(--surface)",
  },

  asset: {
    label: "Asset",

    icon: Box,

    color: "var(--asset)",

    surface: "var(--asset-soft)",
  },

  milestone: {
    label: "Milestone",

    icon: Flag,

    color: "var(--milestone)",

    surface: "var(--milestone-soft)",
  },

  operations: {
    label: "Operations",

    icon: Activity,

    color: "var(--warning)",

    surface: "var(--warning-soft)",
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

    color: "var(--destructive)",

    background: "var(--destructive-soft)",
  },

  P1: {
    label: "High priority",

    color: "var(--warning)",

    background: "var(--warning-soft)",
  },

  P2: {
    label: "Normal priority",

    color: "var(--accent)",

    background: "var(--accent-soft)",
  },

  P3: {
    label: "Low priority",

    color: "var(--muted-foreground)",

    background: "var(--muted)",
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
    ? { total: projectProgress.total, completed: projectProgress.completed, percentage: projectProgress.percentage ?? 0, completionRatio: projectProgress.completionRatio }
    : (() => { const summary = getItemProgress(item); return { total: summary.total, completed: summary.completed, percentage: summary.percentage ?? 0, completionRatio: summary.completionRatio }; })();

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

    completionRatio: progress.completionRatio,

    hasChildren,

    showProgress: isRoot || hasChildren,

    isCurrentStage:
      item.type === "stage" && item.id === projectConfig.currentStageId,

    isComplete: progress.total > 0 && progress.completed === progress.total,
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
