import { projectConfig } from "@/config/project";
import { stages } from "@/data/roadmap";
import { milestones } from "@/data/milestones";

import type { RoadmapItem } from "@/types/roadmap";

export const rootItem: RoadmapItem = {
  id: "ROOT",
  title: "Solubility",
  description: projectConfig.description,
  type: "root",
  status: "not_started",
  version: projectConfig.gameVersion,
};

/**
 * Milestone placement on the main timeline.
 *
 * Keys are milestone IDs.
 * Values are the stage IDs after which milestones appear.
 */
const milestonePlacement: Record<string, string> = {
  "MS-01": "STG-06",
  "MS-02": "STG-07",
  "MS-03": "STG-08",
  "MS-04": "STG-09",
  "MS-05": "STG-09",
};

function createMainSequence(): RoadmapItem[] {
  const result: RoadmapItem[] = [];

  const placedMilestones = new Set<string>();

  for (const stage of stages) {
    result.push(stage);

    for (const milestone of milestones) {
      if (milestonePlacement[milestone.id] !== stage.id) {
        continue;
      }

      result.push(milestone);
      placedMilestones.add(milestone.id);
    }
  }

  /*
   * New milestones without an explicit placement
   * are appended instead of silently disappearing.
   */
  for (const milestone of milestones) {
    if (!placedMilestones.has(milestone.id)) {
      result.push(milestone);
    }
  }

  return result;
}

export const mainSequence = createMainSequence();

export interface RoadmapIndex {
  items: RoadmapItem[];
  byId: Map<string, RoadmapItem>;
  parentById: Map<string, string>;
  sectionById: Map<string, string>;
  depthById: Map<string, number>;
  dependentsById: Map<string, string[]>;
  expandableIds: Set<string>;
  warnings: string[];
}

function createRoadmapIndex(): RoadmapIndex {
  const items: RoadmapItem[] = [];

  const byId = new Map<string, RoadmapItem>();

  const parentById = new Map<string, string>();

  const sectionById = new Map<string, string>();

  const depthById = new Map<string, number>();

  const dependentsById = new Map<string, string[]>();

  const expandableIds = new Set<string>();

  const warnings: string[] = [];

  function register(
    item: RoadmapItem,
    parentId: string | null,
    sectionId: string,
    depth: number,
  ) {
    if (!item.id.trim()) {
      throw new Error(`[Roadmap] Node "${item.title}" has an empty ID.`);
    }

    if (byId.has(item.id)) {
      throw new Error(`[Roadmap] Duplicate or cyclic node ID: ${item.id}`);
    }

    items.push(item);

    byId.set(item.id, item);

    sectionById.set(item.id, sectionId);

    depthById.set(item.id, depth);

    if (parentId) {
      parentById.set(item.id, parentId);
    }

    if (item.children?.length) {
      expandableIds.add(item.id);

      for (const child of item.children) {
        register(child, item.id, sectionId, depth + 1);
      }
    }
  }

  register(rootItem, null, rootItem.id, 0);

  for (const item of mainSequence) {
    register(item, null, item.id, 0);
  }

  for (const item of items) {
    const uniqueDependencies = new Set(item.dependencies ?? []);

    for (const dependencyId of uniqueDependencies) {
      if (!byId.has(dependencyId)) {
        warnings.push(
          `${item.id} references missing dependency ${dependencyId}.`,
        );

        continue;
      }

      if (dependencyId === item.id) {
        warnings.push(`${item.id} cannot depend on itself.`);

        continue;
      }

      const dependents = dependentsById.get(dependencyId) ?? [];

      dependents.push(item.id);

      dependentsById.set(dependencyId, dependents);
    }
  }

  /*
   * Check for circular dependency chains.
   * Dependency cycles should not affect tree rendering.
   */
  const visiting = new Set<string>();
  const visited = new Set<string>();

  function checkDependencyCycle(id: string) {
    if (visiting.has(id)) {
      warnings.push(`Circular dependency detected at ${id}.`);

      return;
    }

    if (visited.has(id)) {
      return;
    }

    visiting.add(id);

    const item = byId.get(id);

    for (const dependencyId of item?.dependencies ?? []) {
      if (dependencyId !== id && byId.has(dependencyId)) {
        checkDependencyCycle(dependencyId);
      }
    }

    visiting.delete(id);
    visited.add(id);
  }

  for (const item of items) {
    checkDependencyCycle(item.id);
  }

  if (!byId.has(projectConfig.currentStageId)) {
    warnings.push(
      `Current stage ${projectConfig.currentStageId} does not exist.`,
    );
  }

  if (import.meta.env.DEV && warnings.length) {
    console.warn("[Roadmap] Data validation warnings:", warnings);
  }

  return {
    items,
    byId,
    parentById,
    sectionById,
    depthById,
    dependentsById,
    expandableIds,
    warnings,
  };
}

export const roadmapIndex = createRoadmapIndex();

export const allItems = roadmapIndex.items;

export function getRoadmapItem(id: string): RoadmapItem | undefined {
  return roadmapIndex.byId.get(id);
}

export function getParentItem(id: string): RoadmapItem | undefined {
  const parentId = roadmapIndex.parentById.get(id);

  return parentId ? roadmapIndex.byId.get(parentId) : undefined;
}

export function getAncestorIds(id: string): string[] {
  const ancestors: string[] = [];

  let currentId = roadmapIndex.parentById.get(id);

  while (currentId) {
    ancestors.unshift(currentId);

    currentId = roadmapIndex.parentById.get(currentId);
  }

  return ancestors;
}

export function getSectionId(id: string): string {
  return roadmapIndex.sectionById.get(id) ?? rootItem.id;
}

export function getDependencyIds(id: string): string[] {
  const item = getRoadmapItem(id);

  if (!item) {
    return [];
  }

  return [
    ...new Set(
      (item.dependencies ?? []).filter(
        (dependencyId) =>
          dependencyId !== id && roadmapIndex.byId.has(dependencyId),
      ),
    ),
  ];
}

export function getDependentIds(id: string): string[] {
  return roadmapIndex.dependentsById.get(id) ?? [];
}

export function getAllExpandableIds(): Set<string> {
  return new Set(roadmapIndex.expandableIds);
}

export function getVisibleItems(
  expanded: ReadonlySet<string>,
  stagesOnly = false,
): RoadmapItem[] {
  const visible: RoadmapItem[] = [rootItem];

  function visit(item: RoadmapItem) {
    visible.push(item);

    if (stagesOnly || !expanded.has(item.id)) {
      return;
    }

    for (const child of item.children ?? []) {
      visit(child);
    }
  }

  for (const item of mainSequence) {
    if (stagesOnly && item.type !== "stage" && item.type !== "milestone") {
      continue;
    }

    visit(item);
  }

  return visible;
}
