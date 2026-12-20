import type { RoadmapItem } from "@/types/roadmap";

export type RelationshipType = "required" | "recommended" | "asset" | "integration" | "related" | "milestoneScope" | "replacement";
export type RelationshipVisibility = "selected" | "branch" | "all";
export interface ConnectionSettings { structural: boolean; selectedPath: boolean; enabledTypes: RelationshipType[]; visibility: RelationshipVisibility }
export const DEFAULT_CONNECTION_SETTINGS: ConnectionSettings = { structural: true, selectedPath: true, enabledTypes: ["required"], visibility: "selected" };
export function deriveDependencyReadiness(dependencyIds: readonly string[], isCompleted: (id: string) => boolean): { state: "ready" | "waiting"; waitingFor: string[] } {
  const waitingFor = [...new Set(dependencyIds)].filter(id => !isCompleted(id));
  return { state: waitingFor.length ? "waiting" : "ready", waitingFor };
}
export interface BusinessRelationship { id: string; source: string; target: string; type: RelationshipType; directed: boolean }
export interface RelationshipIndex {
  relationships: BusinessRelationship[];
  outgoingById: Map<string, BusinessRelationship[]>;
  incomingById: Map<string, BusinessRelationship[]>;
  byNodeAndType: Map<string, Map<RelationshipType, BusinessRelationship[]>>;
  invalidReferences: Array<{ ownerId: string; targetId: string; type: RelationshipType; reason: "missing" | "self" | "duplicate" }>;
  cycles: string[][];
}

/** Normalize one-way source data into stable, sorted directed/undirected relations. */
export function buildRelationshipIndex(items: readonly RoadmapItem[]): RelationshipIndex {
  const byId = new Map(items.map(item => [item.id, item]));
  const relations = new Map<string, BusinessRelationship>();
  const invalidReferences: RelationshipIndex["invalidReferences"] = [];
  const requiredGraph = new Map<string, Set<string>>();
  const add = (ownerId: string, targetId: string, type: RelationshipType, source: string, target: string, directed = true) => {
    const key = `${type}:${source}:${target}`;
    if (relations.has(key)) { invalidReferences.push({ ownerId, targetId, type, reason: "duplicate" }); return; }
    relations.set(key, { id: key, source, target, type, directed });
  };
  const refs = (owner: RoadmapItem, values: string[] | undefined, type: RelationshipType, direction: "owner-to-ref" | "ref-to-owner", directed = true) => {
    const seen = new Set<string>();
    for (const targetId of values ?? []) {
      if (seen.has(targetId)) { invalidReferences.push({ ownerId: owner.id, targetId, type, reason: "duplicate" }); continue; }
      seen.add(targetId);
      if (targetId === owner.id) { invalidReferences.push({ ownerId: owner.id, targetId, type, reason: "self" }); continue; }
      if (!byId.has(targetId)) { invalidReferences.push({ ownerId: owner.id, targetId, type, reason: "missing" }); continue; }
      const source = direction === "owner-to-ref" ? owner.id : targetId;
      const target = direction === "owner-to-ref" ? targetId : owner.id;
      if (type === "integration" || type === "related") {
        const [a, b] = [source, target].sort(); add(owner.id, targetId, type, a, b, false);
      } else add(owner.id, targetId, type, source, target, directed);
      if (type === "required") { const next = requiredGraph.get(targetId) ?? new Set<string>(); next.add(owner.id); requiredGraph.set(targetId, next); }
    }
  };
  for (const item of items) {
    refs(item, item.dependencies, "required", "ref-to-owner");
    refs(item, item.recommendedDependencies, "recommended", "ref-to-owner");
    const detailedAssetIds = new Set((item.assetUsages ?? []).map(usage => usage.assetId));
    const normalizedAssetIds = [...new Set([...(item.assetIds ?? []).filter(id => !detailedAssetIds.has(id)), ...(item.assetUsages ?? []).map(usage => usage.assetId)])];
    refs(item, normalizedAssetIds, "asset", "ref-to-owner");
    refs(item, item.integrationIds, "integration", "owner-to-ref", false);
    refs(item, item.relatedIds, "related", "owner-to-ref", false);
    refs(item, item.scopeIds, "milestoneScope", "ref-to-owner");
    if (item.replacesId) refs(item, [item.replacesId], "replacement", "ref-to-owner");
  }
  const relationships = [...relations.values()].sort((a, b) => a.type.localeCompare(b.type) || a.source.localeCompare(b.source) || a.target.localeCompare(b.target));
  const outgoingById = new Map<string, BusinessRelationship[]>(), incomingById = new Map<string, BusinessRelationship[]>(), byNodeAndType = new Map<string, Map<RelationshipType, BusinessRelationship[]>>();
  const append = (map: Map<string, BusinessRelationship[]>, id: string, relation: BusinessRelationship) => { const list = map.get(id) ?? []; list.push(relation); map.set(id, list); };
  for (const relation of relationships) {
    append(outgoingById, relation.source, relation); append(incomingById, relation.target, relation);
    if (!relation.directed) { append(outgoingById, relation.target, relation); append(incomingById, relation.source, relation); }
    for (const id of relation.directed ? [relation.source, relation.target] : [relation.source, relation.target]) {
      const categories = byNodeAndType.get(id) ?? new Map(); const list = categories.get(relation.type) ?? []; list.push(relation); categories.set(relation.type, list); byNodeAndType.set(id, categories);
    }
  }
  // Iterative DFS detects required cycles without recursive stack growth.
  const dependents = new Map<string, string[]>();
  for (const [prerequisite, targets] of requiredGraph) for (const target of targets) { const list = dependents.get(prerequisite) ?? []; list.push(target); dependents.set(prerequisite, list); }
  const color = new Map<string, 0 | 1 | 2>(); const path: string[] = []; const pathIndex = new Map<string, number>(); const cycles: string[][] = [];
  for (const start of [...byId.keys()].sort()) {
    if (color.get(start)) continue;
    color.set(start, 1); pathIndex.set(start, path.length); path.push(start);
    const frames: Array<{ id: string; next: number; targets: string[] }> = [{ id: start, next: 0, targets: [...(dependents.get(start) ?? [])].sort() }];
    while (frames.length) {
      const frame = frames[frames.length - 1];
      if (frame.next >= frame.targets.length) { frames.pop(); color.set(frame.id, 2); pathIndex.delete(frame.id); path.pop(); continue; }
      const target = frame.targets[frame.next++]; const state = color.get(target) ?? 0;
      if (state === 1) { const cycle = path.slice(pathIndex.get(target) ?? 0); cycles.push([...cycle].sort()); continue; }
      if (state === 0) { color.set(target, 1); pathIndex.set(target, path.length); path.push(target); frames.push({ id: target, next: 0, targets: [...(dependents.get(target) ?? [])].sort() }); }
    }
  }
  const uniqueCycles = [...new Map(cycles.map(cycle => [cycle.join("|"), cycle])).values()];
  return { relationships, outgoingById, incomingById, byNodeAndType, invalidReferences, cycles: uniqueCycles };
}
