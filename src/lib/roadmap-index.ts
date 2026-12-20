import { projectConfig } from "@/config/project";
import { stages } from "@/data/roadmap";
import { milestones } from "@/data/milestones";

import type { RoadmapItem } from "@/types/roadmap";
import { buildRelationshipIndex, deriveDependencyReadiness } from "@/lib/relationship-index";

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
  relationships: ReturnType<typeof buildRelationshipIndex>;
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

  const seenObjects = new WeakSet<object>();
  const activeObjects = new WeakSet<object>();
  const stack: Array<{ item: RoadmapItem; parentId: string | null; sectionId: string; depth: number; exit?: boolean }> = [
    ...[...mainSequence].reverse().map(item => ({ item, parentId: null, sectionId: item.id, depth: 0 })),
    { item: rootItem, parentId: null, sectionId: rootItem.id, depth: 0 },
  ];
  while (stack.length) {
    const frame = stack.pop()!;
    const { item, parentId, sectionId, depth } = frame;
    if (frame.exit) { activeObjects.delete(item); continue; }
    if (activeObjects.has(item)) { warnings.push(`Structural cycle detected at ${item.id}.`); continue; }
    if (seenObjects.has(item)) { warnings.push(`Repeated structural object reference ${item.id} was skipped.`); continue; }
    seenObjects.add(item);
    if (!item.id.trim()) { warnings.push(`[Roadmap] Node "${item.title}" has an empty ID.`); continue; }
    if (byId.has(item.id)) { warnings.push(`[Roadmap] Duplicate node ID ${item.id}; first occurrence retained.`); continue; }
    items.push(item); byId.set(item.id, item); sectionById.set(item.id, sectionId); depthById.set(item.id, depth);
    if (parentId) parentById.set(item.id, parentId);
    const children = item.children ?? [];
    if (children.length) expandableIds.add(item.id);
    activeObjects.add(item);
    stack.push({ item, parentId: null, sectionId, depth, exit: true });
    for (let index = children.length - 1; index >= 0; index--) stack.push({ item: children[index], parentId: item.id, sectionId, depth: depth + 1 });
  }


  const relationships = buildRelationshipIndex(items);
  for (const relation of relationships.relationships) {
    if (relation.type === "required") {
      const dependents = dependentsById.get(relation.source) ?? [];
      dependents.push(relation.target);
      dependentsById.set(relation.source, dependents);
    }
  }
  for (const issue of relationships.invalidReferences) {
    if (issue.type === "required") warnings.push(issue.reason === "missing" ? `${issue.ownerId} references missing dependency ${issue.targetId}.` : `${issue.ownerId} has ${issue.reason} dependency ${issue.targetId}.`);
  }
  for (const cycle of relationships.cycles) warnings.push(`Circular dependency detected: ${cycle.join(", ")}.`);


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
    relationships,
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

  return [...new Set((roadmapIndex.relationships.incomingById.get(id) ?? []).filter((relation) => relation.type === "required").map((relation) => relation.source))];
}

export function getDependentIds(id: string): string[] {
  return roadmapIndex.dependentsById.get(id) ?? [];
}

export function getBusinessRelationsForNode(id: string) {
  return [
    ...(roadmapIndex.relationships.outgoingById.get(id) ?? []),
    ...(roadmapIndex.relationships.incomingById.get(id) ?? []),
  ].filter((relation, index, all) => all.findIndex((entry) => entry.id === relation.id) === index);
}

/** Derived readiness only; never mutates the manually authored RoadmapStatus. */
export function getRecommendedDependencyIds(id: string): string[] {
  return [...new Set((roadmapIndex.relationships.incomingById.get(id) ?? []).filter((relation) => relation.type === "recommended").map((relation) => relation.source))];
}

export function getUsedByIds(assetId: string): string[] {
  return [...new Set((roadmapIndex.relationships.outgoingById.get(assetId) ?? []).filter((relation) => relation.type === "asset").map((relation) => relation.target))];
}

/** Asset nodes referenced by a consumer. Uses the canonical relationship index. */
export function getReferencedAssetIds(nodeId: string): string[] {
  return [...new Set((roadmapIndex.relationships.incomingById.get(nodeId) ?? []).filter(relation => relation.type === "asset").map(relation => relation.source))];
}

export function getAssetConsumers(assetId: string): RoadmapItem[] {
  return getUsedByIds(assetId).map(id => roadmapIndex.byId.get(id)).filter((item): item is RoadmapItem => Boolean(item));
}

export function getAssetReplacementRelations(assetId: string) {
  return [...(roadmapIndex.relationships.outgoingById.get(assetId) ?? []), ...(roadmapIndex.relationships.incomingById.get(assetId) ?? [])].filter((relation, index, all) => relation.type === "replacement" && all.findIndex(entry => entry.id === relation.id) === index);
}

export function getAssetProductionTasks(assetId: string): RoadmapItem[] {
  return [...(roadmapIndex.byId.get(assetId)?.children ?? [])];
}

export function getDependencyReadiness(id: string): { state: "ready" | "waiting" | "unknown"; waitingFor: string[] } {
  const item = getRoadmapItem(id);
  if (!item) return { state: "unknown", waitingFor: [] };
  const result = deriveDependencyReadiness(item.dependencies ?? [], (dependencyId) => {
    const prerequisite = getRoadmapItem(dependencyId);
    return dependencyId !== id && prerequisite?.status === "completed";
  });
  return result;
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
