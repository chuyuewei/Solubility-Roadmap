import type { RoadmapItem, RoadmapStatus } from "@/types/roadmap";
import { createWorkAnalysis, getActionableTaskIds, isActionableWorkItem } from "@/lib/progress";

export type ReadinessState = "ready" | "active" | "waiting" | "blocked" | "on_hold" | "completed" | "invalid";
export interface ReadinessRecord {
  id: string; authoredStatus: string; state: ReadinessState; isActive: boolean; isStartable: boolean;
  requiredIds: string[]; satisfiedIds: string[]; unresolvedIds: string[]; invalidReasons: string[]; dependencySources: Record<string, string[]>; dependencyTargets: Record<string, string[]>; blockingAncestor?: string; pausedAncestor?: string;
}
export interface ReadinessDiagnostic { code: "missing_required" | "self_dependency" | "duplicate_required" | "invalid_target" | "ambiguous_id" | "ambiguous_target" | "cycle"; ownerId: string; targetId?: string; cycle?: string[] }
export interface DependencyChainNode { id: string; title: string; state?: ReadinessState; authoredStatus?: string; prerequisiteIds: string[]; dependencySources: Record<string, string[]>; cycle: boolean; truncated: boolean; children: DependencyChainNode[] }
export interface ReadinessAnalysis {
  itemsById: Map<string, RoadmapItem>; taskIds: string[]; records: Map<string, ReadinessRecord>;
  diagnostics: ReadinessDiagnostic[]; directDependentsById: Map<string, string[]>;
  immediateUnlocksById: Map<string, string[]>; downstreamImpactCountById: Map<string, number>; getDownstreamImpactIds: (id: string) => string[];
  getDependencyChain: (id: string, maxDepth?: number, maxNodes?: number) => DependencyChainNode | null;
}
const ACTIVE = new Set<RoadmapStatus>(["in_progress", "review", "testing"]);
const KNOWN_STATUSES = new Set<RoadmapStatus>(["not_started", "in_progress", "review", "testing", "completed", "blocked", "on_hold"]);

/** Pure, source-data-only readiness analysis. Only authored Required dependencies are hard gates. */
export function analyzeReadiness(roots: readonly RoadmapItem[]): ReadinessAnalysis {
  const work = createWorkAnalysis(roots); const itemsById = work.itemsById;
  const taskIds = [...itemsById.values()].filter(item => isActionableWorkItem(item)).map(item => item.id);
  const taskSet = new Set(taskIds); const ambiguousIds = new Set(work.diagnostics.filter(issue => issue.code === "duplicate_id").map(issue => issue.nodeId).filter((id): id is string => Boolean(id)));
  const diagnostics: ReadinessDiagnostic[] = [...ambiguousIds].map(id => ({ code: "ambiguous_id", ownerId: id, targetId: id }));
  const requiredByTask = new Map<string, Set<string>>(); const requiredSources = new Map<string, Map<string, Set<string>>>(); const requiredTargets = new Map<string, Map<string, Set<string>>>(); const invalidByTask = new Map<string, string[]>();
  const dependents = new Map<string, Set<string>>();
  const addInvalid = (id: string, reason: string) => { const list = invalidByTask.get(id) ?? []; list.push(reason); invalidByTask.set(id, list); };
  for (const id of taskIds) {
    const item = itemsById.get(id)!; const unique = new Set<string>(); const effective = new Set<string>(); const effectiveSources = new Map<string, Set<string>>(); const effectiveTargets = new Map<string, Set<string>>();
    if (ambiguousIds.has(id)) addInvalid(id, `Ambiguous duplicate Roadmap ID: ${id}`);
    const declarations: Array<{ targetId: string; sourceId: string }> = (item.dependencies ?? []).map(targetId => ({ targetId, sourceId: id }));
    let ancestorId = work.parentById.get(id);
    while (ancestorId) { const ancestor = itemsById.get(ancestorId); if (ancestor?.dependencyScope === "descendants") for (const targetId of ancestor.dependencies ?? []) declarations.push({ targetId, sourceId: ancestorId }); ancestorId = work.parentById.get(ancestorId); }
    const sourcesByTarget = new Map<string, string[]>();
    for (const { targetId, sourceId } of declarations) {
      const sources = sourcesByTarget.get(targetId) ?? [];
      if (sources.includes(sourceId)) { diagnostics.push({ code: "duplicate_required", ownerId: sourceId, targetId }); continue; }
      sources.push(sourceId); sourcesByTarget.set(targetId, sources);
      if (sources.length > 1) { const aggregate = itemsById.get(targetId); const duplicateTargets = aggregate?.children?.length ? getActionableTaskIds(targetId, itemsById) : aggregate && isActionableWorkItem(aggregate) ? [targetId] : []; for (const targetTaskId of duplicateTargets) if (targetTaskId !== id) { const origins = effectiveSources.get(targetTaskId) ?? new Set<string>(); origins.add(sourceId); effectiveSources.set(targetTaskId, origins); const targetOrigins = effectiveTargets.get(targetTaskId) ?? new Set<string>(); targetOrigins.add(targetId); effectiveTargets.set(targetTaskId, targetOrigins); } continue; }
      unique.add(targetId);
      if (targetId === id) { diagnostics.push({ code: "self_dependency", ownerId: id, targetId }); addInvalid(id, `Self dependency: ${targetId}`); continue; }
      const target = itemsById.get(targetId);
      if (ambiguousIds.has(targetId)) { diagnostics.push({ code: "ambiguous_target", ownerId: sourceId, targetId }); addInvalid(id, `Ambiguous required dependency target: ${targetId}`); continue; }
      if (!target) { diagnostics.push({ code: "missing_required", ownerId: id, targetId }); addInvalid(id, `Missing required dependency: ${targetId}`); continue; }
      if (target.type === "milestone" || target.type === "root" || target.type === "stage") { diagnostics.push({ code: "invalid_target", ownerId: id, targetId }); addInvalid(id, `Unsupported required target: ${targetId}`); continue; }
      const targets = target.children?.length ? getActionableTaskIds(targetId, itemsById) : isActionableWorkItem(target) ? [targetId] : [];
      if (!targets.length) { diagnostics.push({ code: "invalid_target", ownerId: id, targetId }); addInvalid(id, `Required target has no actionable work: ${targetId}`); continue; }
      targets.forEach(targetTaskId => { if (targetTaskId !== id) { effective.add(targetTaskId); const src = effectiveSources.get(targetTaskId) ?? new Set<string>(); src.add(sourceId); effectiveSources.set(targetTaskId, src); const targetOrigins = effectiveTargets.get(targetTaskId) ?? new Set<string>(); targetOrigins.add(targetId); effectiveTargets.set(targetTaskId, targetOrigins); } else { diagnostics.push({ code: "cycle", ownerId: id, targetId, cycle: [id] }); addInvalid(id, `Aggregate prerequisite includes ${id}`); } });
      // Preserve original aggregate target lookup for diagnostics and display; readiness uses its task leaves.
      const set = dependents.get(targetId) ?? new Set<string>(); set.add(id); dependents.set(targetId, set);
    }
    requiredByTask.set(id, effective); requiredSources.set(id, effectiveSources); requiredTargets.set(id, effectiveTargets);
    for (const prerequisiteId of effective) { const set = dependents.get(prerequisiteId) ?? new Set<string>(); set.add(id); dependents.set(prerequisiteId, set); }
  }
  // Iterative DFS identifies nodes participating in a cycle; downstream nodes are not cycle members.
  const color = new Map<string, number>(), path: string[] = [], pathIndex = new Map<string, number>(), cycleMember = new Set<string>();
  for (const start of taskIds) {
    if (color.get(start)) continue;
    color.set(start, 1); pathIndex.set(start, path.length); path.push(start);
    const frames: Array<{ id: string; next: number; deps: string[] }> = [{ id: start, next: 0, deps: [...(requiredByTask.get(start) ?? [])] }];
    while (frames.length) {
      const frame = frames.at(-1)!;
      if (frame.next >= frame.deps.length) { frames.pop(); color.set(frame.id, 2); pathIndex.delete(frame.id); path.pop(); continue; }
      const dep = frame.deps[frame.next++]; const state = color.get(dep) ?? 0;
      if (state === 1) { const members = path.slice(pathIndex.get(dep) ?? 0); members.forEach(member => cycleMember.add(member)); diagnostics.push({ code: "cycle", ownerId: frame.id, targetId: dep, cycle: members }); members.forEach(member => addInvalid(member, `Circular required dependency: ${members.join(" → ")}`)); }
      else if (state === 0) { color.set(dep, 1); pathIndex.set(dep, path.length); path.push(dep); frames.push({ id: dep, next: 0, deps: [...(requiredByTask.get(dep) ?? [])] }); }
    }
  }
  const records = new Map<string, ReadinessRecord>();
  const compute = () => {
    const result = new Map<string, ReadinessRecord>();
    for (const id of taskIds) {
      const item = itemsById.get(id)!; const status = item.status; const requiredIds = [...(requiredByTask.get(id) ?? [])];
      const satisfiedIds = requiredIds.filter(dep => itemsById.get(dep)?.status === "completed");
      const unresolvedIds = requiredIds.filter(dep => !satisfiedIds.includes(dep)); const errors = [...(invalidByTask.get(id) ?? [])];
      if (!KNOWN_STATUSES.has(status)) errors.push(`Unsupported authored status: ${String(status)}`);
      if (requiredIds.some(dep => cycleMember.has(dep))) errors.push("Required prerequisite is part of a dependency cycle");
      const isActive = ACTIVE.has(status);
      let blockingAncestor: string | undefined, pausedAncestor: string | undefined, ancestorId = work.parentById.get(id);
      while (ancestorId) { const ancestor = itemsById.get(ancestorId); if (ancestor?.executionPolicy === "descendants") { if (!blockingAncestor && ancestor.status === "blocked") blockingAncestor = ancestorId; if (!pausedAncestor && ancestor.status === "on_hold") pausedAncestor = ancestorId; } ancestorId = work.parentById.get(ancestorId); }
      let state: ReadinessState;
      if (status === "completed") state = "completed";
      else if (status === "blocked" || blockingAncestor) state = "blocked";
      else if (status === "on_hold" || pausedAncestor) state = "on_hold";
      else if (errors.length || cycleMember.has(id)) state = "invalid";
      else if (isActive) state = "active";
      else if (status !== "not_started") state = "invalid";
      else if (unresolvedIds.length) state = "waiting";
      else state = "ready";
      result.set(id, { id, authoredStatus: String(status), state, isActive, isStartable: state === "ready", requiredIds, satisfiedIds, unresolvedIds, invalidReasons: errors, dependencySources: Object.fromEntries([...requiredIds].map(prerequisiteId => [prerequisiteId, [...(requiredSources.get(id)?.get(prerequisiteId) ?? [])]])), dependencyTargets: Object.fromEntries([...requiredIds].map(prerequisiteId => [prerequisiteId, [...(requiredTargets.get(id)?.get(prerequisiteId) ?? [])]])), blockingAncestor, pausedAncestor });
    }
    return result;
  };
  const base = compute(); base.forEach((record, id) => records.set(id, record));
  const directDependentsById = new Map<string, string[]>(); dependents.forEach((values, id) => directDependentsById.set(id, [...values].filter(value => taskSet.has(value)).sort()));
  const immediateUnlocksById = new Map<string, string[]>(); const downstreamImpactCountById = new Map<string, number>();
  const getDownstreamImpactIds = (id: string) => { const seen = new Set<string>(); const queue = [...(directDependentsById.get(id) ?? [])]; for (let cursor = 0; cursor < queue.length; cursor++) { const next = queue[cursor]; if (next === id || seen.has(next)) continue; seen.add(next); for (const dependent of directDependentsById.get(next) ?? []) queue.push(dependent); } return [...seen].sort(); };
  for (const id of taskIds) {
    const unlocks: string[] = [];
    for (const candidateId of directDependentsById.get(id) ?? []) {
      const before = records.get(candidateId)!;
      if (before.state !== "waiting" || before.isActive || before.authoredStatus !== "not_started") continue;
      // Single-change counterfactual: all other authored states and prerequisites stay fixed.
      if (before.unresolvedIds.length === 1 && before.unresolvedIds[0] === id && before.invalidReasons.length === 0) unlocks.push(candidateId);
    }
    immediateUnlocksById.set(id, unlocks);
    // Retain only scalar counts globally; full reachability is materialized on demand.
    downstreamImpactCountById.set(id, getDownstreamImpactIds(id).length);
  }
  const getDependencyChain = (id: string, requestedDepth = 6, requestedNodes = 80): DependencyChainNode | null => {
    const maxDepth = Math.max(0, Math.min(10, Number.isFinite(requestedDepth) ? Math.floor(requestedDepth) : 6));
    const maxNodes = Math.max(1, Math.min(200, Number.isFinite(requestedNodes) ? Math.floor(requestedNodes) : 80));
    let visitedNodes = 0;
    const visit = (nodeId: string, depth: number, path: ReadonlySet<string>): DependencyChainNode | null => {
      const item = itemsById.get(nodeId); if (!item) return null;
      if (visitedNodes >= maxNodes) return { id: nodeId, title: item.title, state: records.get(nodeId)?.state, authoredStatus: String(item.status), prerequisiteIds: [], dependencySources: {}, cycle: false, truncated: true, children: [] };
      visitedNodes++;
      const record = records.get(nodeId); const sourceIds = record?.requiredIds ?? [];
      if (path.has(nodeId)) return { id: nodeId, title: item.title, state: record?.state, authoredStatus: String(item.status), prerequisiteIds: [], dependencySources: {}, cycle: true, truncated: false, children: [] };
      if (depth >= maxDepth && sourceIds.length) return { id: nodeId, title: item.title, state: record?.state, authoredStatus: String(item.status), prerequisiteIds: sourceIds, dependencySources: record?.dependencySources ?? {}, cycle: false, truncated: true, children: [] };
      const nextPath = new Set(path); nextPath.add(nodeId); const children: DependencyChainNode[] = [];
      for (const prerequisiteId of sourceIds.slice(0, 12)) { const child = visit(prerequisiteId, depth + 1, nextPath); if (child) children.push(child); }
      return { id: nodeId, title: item.title, state: record?.state, authoredStatus: String(item.status), prerequisiteIds: sourceIds, dependencySources: record?.dependencySources ?? {}, cycle: false, truncated: sourceIds.length > 12 || children.some(child => child.truncated), children };
    };
    return visit(id, 0, new Set());
  };
  return { itemsById, taskIds, records, diagnostics, directDependentsById, immediateUnlocksById, downstreamImpactCountById, getDownstreamImpactIds, getDependencyChain };
}

export function readinessCounts(analysis: ReadinessAnalysis, ids: readonly string[] = analysis.taskIds): Record<ReadinessState, number> {
  const counts: Record<ReadinessState, number> = { ready: 0, active: 0, waiting: 0, blocked: 0, on_hold: 0, completed: 0, invalid: 0 };
  for (const id of new Set(ids)) { const record = analysis.records.get(id); if (record) counts[record.state]++; }
  return counts;
}

export function recommendReadyTasks(analysis: ReadinessAnalysis, currentStageId?: string, limit = 10, scopeIds?: readonly string[]): string[] {
  const rank = (priority?: string) => priority === "P0" ? 0 : priority === "P1" ? 1 : priority === "P2" ? 2 : priority === "P3" ? 3 : 4;
  const parentByChild = new Map<string, RoadmapItem>();
  for (const item of analysis.itemsById.values()) for (const child of item.children ?? []) if (!parentByChild.has(child.id)) parentByChild.set(child.id, item);
  const stageCache = new Map<string, string | undefined>();
  const stage = (id: string) => { if (stageCache.has(id)) return stageCache.get(id); let current: RoadmapItem | undefined = analysis.itemsById.get(id); const seen = new Set<string>(); while (current && !seen.has(current.id)) { seen.add(current.id); if (current.type === "stage") { stageCache.set(id, current.id); return current.id; } current = parentByChild.get(current.id); } stageCache.set(id, undefined); return undefined; };
  const candidates = scopeIds ? [...new Set(scopeIds)].filter(id => analysis.records.has(id)) : analysis.taskIds;
  const authoredOrder = new Map(analysis.taskIds.map((id, index) => [id, index]));
  return candidates.filter(id => analysis.records.get(id)?.state === "ready").sort((a, b) => {
    const x = analysis.itemsById.get(a)!, y = analysis.itemsById.get(b)!;
    return rank(x.priority) - rank(y.priority) || (currentStageId ? Number(stage(b) === currentStageId) - Number(stage(a) === currentStageId) : 0) || (analysis.immediateUnlocksById.get(b)?.length ?? 0) - (analysis.immediateUnlocksById.get(a)?.length ?? 0) || (analysis.downstreamImpactCountById.get(b) ?? 0) - (analysis.downstreamImpactCountById.get(a) ?? 0) || (authoredOrder.get(a) ?? Number.MAX_SAFE_INTEGER) - (authoredOrder.get(b) ?? Number.MAX_SAFE_INTEGER) || a.localeCompare(b);
  }).slice(0, limit);
}
