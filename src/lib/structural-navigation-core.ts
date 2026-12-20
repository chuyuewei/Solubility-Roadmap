import type { RoadmapItem } from "../types/roadmap.ts";

export function collectBranchIds(item: RoadmapItem, includeSelf = true): Set<string> {
  const ids = new Set<string>();
  const stack = [item];
  while (stack.length) {
    const current = stack.pop()!;
    if (ids.has(current.id)) continue;
    ids.add(current.id);
    for (const child of current.children ?? []) stack.push(child);
  }
  if (!includeSelf) ids.delete(item.id);
  return ids;
}

export function collectExpandableIds(item: RoadmapItem): Set<string> {
  const ids = new Set<string>();
  const stack = [item];
  while (stack.length) {
    const current = stack.pop()!;
    if (!current.children?.length) continue;
    ids.add(current.id);
    for (const child of current.children) stack.push(child);
  }
  return ids;
}

/** Depth 0 means no expanded rows; Level 1 expands each supplied root once. */
export function expansionAtDepth(depth: number, roots: readonly RoadmapItem[]): Set<string> {
  const limit = Math.max(0, Math.min(4, Math.trunc(depth)));
  const result = new Set<string>();
  const visit = (item: RoadmapItem, level: number) => {
    if (level >= limit || !item.children?.length) return;
    result.add(item.id);
    for (const child of item.children) visit(child, level + 1);
  };
  for (const root of roots) visit(root, 0);
  return result;
}

/** Apply view-only expansion operations to one structural branch. */
export function branchExpansionCore(expanded: ReadonlySet<string>, item: RoadmapItem, action: "expand-children" | "expand-all" | "collapse" | "collapse-others", ancestorIds: readonly string[] = []): Set<string> {
  const branch = collectBranchIds(item);
  const next = new Set(expanded);
  if (action === "expand-children") {
    if (item.children?.length) next.add(item.id);
    return next;
  }
  if (action === "expand-all") {
    for (const id of collectExpandableIds(item)) next.add(id);
    return next;
  }
  if (action === "collapse") {
    for (const id of branch) next.delete(id);
    return next;
  }
  const keep = new Set([...ancestorIds, ...branch]);
  for (const id of next) if (!keep.has(id)) next.delete(id);
  return next;
}

/** Count unique recursive leaf task IDs only; assets and logical relations are excluded. */
export function localProgress(item: RoadmapItem): { completed: number; total: number; percentage: number } {
  const leaves = new Set<string>();
  let completed = 0;
  const visit = (node: RoadmapItem) => {
    if (node.children?.length) {
      for (const child of node.children) visit(child);
    } else if (node.type === "task" && !leaves.has(node.id)) {
      leaves.add(node.id);
      if (node.status === "completed") completed++;
    }
  };
  visit(item);
  const total = leaves.size;
  return { completed, total, percentage: total ? Math.round(completed / total * 100) : 0 };
}
