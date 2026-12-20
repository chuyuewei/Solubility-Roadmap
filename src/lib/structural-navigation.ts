import { getAncestorIds, getAllExpandableIds, getRoadmapItem, mainSequence, rootItem } from "./roadmap-index.ts";
import type { RoadmapItem } from "../types/roadmap.ts";

export type ExpansionPreset = "stages" | "collapse" | 0 | 1 | 2 | 3 | 4 | "all" | "custom";

import { branchExpansionCore, collectBranchIds, collectExpandableIds, expansionAtDepth } from "./structural-navigation-core.ts";
export { branchExpansionCore, collectBranchIds, collectExpandableIds, expansionAtDepth, localProgress } from "./structural-navigation-core.ts";

export function expansionPresetFor(expanded: ReadonlySet<string>, focusRoot: RoadmapItem | null, stagesOnly = false): ExpansionPreset {
  if (!focusRoot && stagesOnly) return "stages";
  const roots = focusRoot ? [focusRoot] : mainSequence;
  const inScope = new Set<string>();
  for (const root of roots) for (const id of collectBranchIds(root)) inScope.add(id);
  const actual = new Set([...expanded].filter((id) => inScope.has(id)));
  if (focusRoot && actual.size === 0) return 0;
  if (!focusRoot && actual.size === 0) return "collapse";
  for (let depth = 1; depth <= 4; depth++) {
    const expected = expansionAtDepth(depth, roots);
    if (expected.size === actual.size && [...expected].every((id) => actual.has(id))) return depth as 1 | 2 | 3 | 4;
  }
  const all = new Set([...getAllExpandableIds()].filter((id) => inScope.has(id)));
  if (actual.size === all.size && [...all].every((id) => actual.has(id))) return "all";
  return "custom";
}

export function branchExpansion(expanded: ReadonlySet<string>, item: RoadmapItem, action: "expand-children" | "expand-all" | "collapse" | "collapse-others"): Set<string> {
  return branchExpansionCore(expanded, item, action, getAncestorIds(item.id));
}

export function isWithinBranch(itemId: string, branchId: string): boolean {
  return itemId === branchId || getAncestorIds(itemId).includes(branchId);
}

export function getPathItems(itemId: string): RoadmapItem[] {
  return [...getAncestorIds(itemId), itemId].map((id) => getRoadmapItem(id)).filter((item): item is RoadmapItem => Boolean(item && item.id !== rootItem.id));
}
