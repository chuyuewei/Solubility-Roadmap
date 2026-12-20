import { MarkerType, type Edge } from "@xyflow/react";

import type { DiagramNode } from "@/components/nodes/RoadmapNode";
import type { RoadmapItem, RoadmapType } from "@/types/roadmap";
import type { FilterResult } from "@/lib/roadmap-filters";
import { getRoadmapItem, getSectionId, mainSequence, roadmapIndex, rootItem } from "@/lib/roadmap-index";
import type { ConnectionSettings } from "@/lib/relationship-index";
import { layoutRoadmapTree, type LayoutTreeNode, type NodeSize } from "@/lib/layout-engine";

export { mainSequence, rootItem } from "@/lib/roadmap-index";

/** Shared geometry source; card CSS fills the exact React Flow node dimensions. */
export const LAYOUT = {
  nodeWidth: 288,
  nodeHeight: 148,
  /** Uniform CSS box geometry across all semantic card types. */
  nodeSizes: {
    root: { width: 288, height: 148 },
    stage: { width: 288, height: 148 },
    system: { width: 288, height: 148 },
    task: { width: 288, height: 148 },
    asset: { width: 288, height: 148 },
    milestone: { width: 288, height: 148 },
    operations: { width: 288, height: 148 },
  } satisfies Record<RoadmapType, NodeSize>,
  mainGap: 88,
  branchGap: 80,
  rowGap: 40,
  horizontalGap: 96,
  edgeRadius: 12,
} as const;

export function getNodeDimensions(type: RoadmapType): NodeSize {
  return LAYOUT.nodeSizes[type];
}

interface LayoutOptions {
  expanded: ReadonlySet<string>;
  stagesOnly?: boolean;
  filter?: FilterResult;
  focusRoot?: RoadmapItem | null;
}

export interface RoadmapLayout {
  /** Structural geometry only. Active selection/dependency styles are overlaid separately. */
  nodes: DiagramNode[];
  edges: Edge[];
  positions: Map<string, { x: number; y: number }>;
  bounds: { x: number; y: number; width: number; height: number };
}

const NOOP_TOGGLE = (_id: string) => {};

export function buildLayout({ expanded, stagesOnly = false, filter, focusRoot = null }: LayoutOptions): RoadmapLayout {
  const filtering = Boolean(filter?.active);
  const visibleIds = filtering ? new Set(filter?.visibleIds) : undefined;
  if (visibleIds && focusRoot) visibleIds.add(focusRoot.id);
  const allowed = (item: RoadmapItem) => !visibleIds || visibleIds.has(item.id);
  const sequence = focusRoot ? [focusRoot] : mainSequence.filter((item) => allowed(item) && (!stagesOnly || item.type === "stage" || item.type === "milestone"));
  const effectiveExpanded = stagesOnly && !focusRoot ? new Set<string>() : expanded;
  const hideChildren = stagesOnly && !focusRoot;

  // RoadmapItem's immutable source objects are passed directly to the pure engine;
  // no per-render copies or stage-name/coordinate tables are generated.
  const geometry = layoutRoadmapTree(sequence as readonly LayoutTreeNode[], effectiveExpanded, {
    nodeWidth: LAYOUT.nodeWidth,
    nodeHeight: LAYOUT.nodeHeight,
    mainGap: LAYOUT.mainGap,
    branchGap: LAYOUT.branchGap,
    siblingGap: LAYOUT.rowGap,
    horizontalGap: LAYOUT.horizontalGap,
    axisX: 0,
    startY: focusRoot ? 0 : getNodeDimensions(rootItem.type).height + LAYOUT.mainGap,
  }, {
    visibleIds,
    hideChildren,
    getSize: (node) => getNodeDimensions((node.type ?? "task") as RoadmapType),
  });

  const positions = new Map(geometry.positions);
  const rootSize = getNodeDimensions(rootItem.type);
  if (!focusRoot) positions.set(rootItem.id, { x: 0, y: 0 });
  const nodes: DiagramNode[] = [];
  const structuralEdges: Edge[] = geometry.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.kind === "main" ? "out-bottom" : edge.direction === -1 ? "out-left" : "out-right",
    targetHandle: edge.kind === "main" ? "in-top" : edge.direction === -1 ? "in-right" : "in-left",
    type: "roadmapEdge",
    selectable: false,
    deletable: false,
    focusable: false,
    zIndex: 0,
    data: { kind: edge.kind, direction: edge.direction, sourceWidth: edge.sourceWidth, highlighted: false },
  }));

  if (!focusRoot && sequence.length) {
    structuralEdges.push({
      id: `main:${rootItem.id}:${sequence[0].id}`,
      source: rootItem.id,
      target: sequence[0].id,
      sourceHandle: "out-bottom",
      targetHandle: "in-top",
      type: "roadmapEdge",
      selectable: false,
      deletable: false,
      focusable: false,
      zIndex: 0,
      data: { kind: "main", sourceWidth: rootSize.width, highlighted: false },
    });
  }

  function addNode(item: RoadmapItem) {
    const position = positions.get(item.id);
    if (!position) return;
    const children = stagesOnly ? [] : (item.children ?? []).filter(allowed);
    const isExpanded = !stagesOnly && expanded.has(item.id) && children.length > 0;
    const context = filtering && item.id !== rootItem.id && !filter?.matchedIds.has(item.id);
    const noFilteredChildren = filtering && children.length === 0;
    const className = ["nopan", context ? "slb-filter-context" : "", noFilteredChildren ? "slb-filter-no-children" : "", focusRoot?.id === item.id ? "slb-focus-root" : ""].filter(Boolean).join(" ");
    const size = getNodeDimensions(item.type);
    nodes.push({
      id: item.id,
      type: "roadmap",
      position,
      width: size.width,
      height: size.height,
      draggable: false,
      selectable: false,
      connectable: false,
      className,
      zIndex: 2,
      data: { item, expanded: isExpanded, visibleChildCount: children.length, active: false, toggle: NOOP_TOGGLE },
    });
    if (isExpanded) for (const child of children) addNode(child);
  }

  if (!focusRoot) {
    nodes.push({
      id: rootItem.id,
      type: "roadmap",
      position: positions.get(rootItem.id)!,
      width: rootSize.width,
      height: rootSize.height,
      draggable: false,
      selectable: false,
      connectable: false,
      className: "nopan",
      zIndex: 2,
      data: { item: rootItem, expanded: false, visibleChildCount: 0, active: false, toggle: NOOP_TOGGLE },
    });
  }
  for (const item of sequence) addNode(item);

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const node of nodes) {
    minX = Math.min(minX, node.position.x);
    minY = Math.min(minY, node.position.y);
    maxX = Math.max(maxX, node.position.x + node.width!);
    maxY = Math.max(maxY, node.position.y + node.height!);
  }

  return { nodes, edges: structuralEdges, positions, bounds: { x: minX, y: minY, width: maxX - minX, height: maxY - minY } };
}

/** Decorate selection and materialize only enabled, in-scope business edges; geometry stays untouched. */
export function decorateLayout(
  layout: RoadmapLayout,
  active: string,
  settings: ConnectionSettings,
  toggle: (id: string, screenPoint?: { x: number; y: number }) => void,
  focusRoot: RoadmapItem | null = null,
): Pick<RoadmapLayout, "nodes" | "edges"> {
  const required = roadmapIndex.relationships;
  const direct = (required.incomingById.get(active) ?? []).filter((r) => r.type === "required").map((r) => r.source);
  const outgoing = (required.outgoingById.get(active) ?? []).filter((r) => r.type === "required").map((r) => r.target);
  const nodes = layout.nodes.map((node) => {
    const selected = node.id === active;
    const className = [node.className ?? "", direct.includes(node.id) ? "slb-node-prerequisite" : "", outgoing.includes(node.id) ? "slb-node-dependent" : "", selected ? "slb-node-selected" : ""].filter(Boolean).join(" ");
    return { ...node, className, zIndex: selected ? 5 : 2, data: { ...node.data, active: selected, toggle } };
  });
  const pathIds = new Set<string>([active]);
  let parentId = roadmapIndex.parentById.get(active);
  while (parentId && !pathIds.has(parentId)) { pathIds.add(parentId); parentId = roadmapIndex.parentById.get(parentId); }
  const edges: Edge[] = settings.structural ? layout.edges.map((edge) => ({ ...edge, data: { ...edge.data, highlighted: settings.selectedPath && (pathIds.has(edge.source) && pathIds.has(edge.target) || edge.target === active) } })) : [];
  const visible = new Set(layout.positions.keys());
  let branchIds: Set<string> | null = null;
  if (settings.visibility === "branch") {
    const branchRoot = focusRoot ?? getRoadmapItem(getSectionId(active)) ?? getRoadmapItem(active);
    branchIds = new Set();
    const stack = branchRoot ? [branchRoot] : [];
    while (stack.length) { const item = stack.pop()!; if (branchIds.has(item.id)) continue; branchIds.add(item.id); for (const child of item.children ?? []) stack.push(child); }
    if (!branchRoot || branchRoot.id === rootItem.id || !branchIds.size) for (const id of visible) branchIds.add(id);
  }
  if (settings.enabledTypes.length && settings.visibility !== "selected" || settings.enabledTypes.length && layout.positions.has(active)) {
    for (const relation of required.relationships) {
      if (!settings.enabledTypes.includes(relation.type)) continue;
      if (!visible.has(relation.source) || !visible.has(relation.target)) continue;
      if (settings.visibility === "selected" && relation.source !== active && relation.target !== active) continue;
      if (settings.visibility === "branch" && (!branchIds?.has(relation.source) || !branchIds.has(relation.target))) continue;
      const sourcePoint = layout.positions.get(relation.source)!;
      const targetPoint = layout.positions.get(relation.target)!;
      const horizontal = Math.abs(targetPoint.x - sourcePoint.x) >= Math.abs(targetPoint.y - sourcePoint.y);
      const forward = horizontal ? targetPoint.x >= sourcePoint.x : targetPoint.y >= sourcePoint.y;
      edges.push({
        id: relation.id, source: relation.source, target: relation.target, type: "roadmapEdge", selectable: false, deletable: false, focusable: false, zIndex: 1,
        sourceHandle: horizontal ? (forward ? "out-right" : "out-left") : (forward ? "out-bottom" : "out-top"),
        targetHandle: horizontal ? (forward ? "in-left" : "in-right") : (forward ? "in-top" : "in-bottom"),
        markerEnd: relation.directed ? { type: MarkerType.ArrowClosed, color: "#A08AD1" } : undefined,
        data: { kind: relation.type, highlighted: relation.source === active || relation.target === active, relationshipId: relation.id, title: `${relation.type}: ${getRoadmapItem(relation.source)?.title ?? relation.source} → ${getRoadmapItem(relation.target)?.title ?? relation.target}` },
      });
    }
  }
  return { nodes, edges };
}
