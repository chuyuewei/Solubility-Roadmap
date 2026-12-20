import type { Edge } from "@xyflow/react";

import type { DiagramNode } from "@/components/nodes/RoadmapNode";
import type { RoadmapItem, RoadmapType } from "@/types/roadmap";
import type { FilterResult } from "@/lib/roadmap-filters";
import { getDependencyIds, getDependentIds, mainSequence, rootItem } from "@/lib/roadmap-index";
import { createDependencyRelations, layoutRoadmapTree, type LayoutTreeNode, type NodeSize } from "@/lib/layout-engine";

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

/** Apply active-node and cross-dependency decoration without re-running geometry. */
export function decorateLayout(
  layout: RoadmapLayout,
  active: string,
  showDependencies: boolean,
  toggle: (id: string, screenPoint?: { x: number; y: number }) => void,
): Pick<RoadmapLayout, "nodes" | "edges"> {
  const prerequisites = new Set(showDependencies ? getDependencyIds(active) : []);
  const dependents = new Set(showDependencies ? getDependentIds(active) : []);
  const nodes = layout.nodes.map((node) => {
    const selected = node.id === active;
    const className = [
      node.className ?? "",
      prerequisites.has(node.id) ? "slb-node-prerequisite" : "",
      dependents.has(node.id) ? "slb-node-dependent" : "",
      selected ? "slb-node-selected" : "",
    ].filter(Boolean).join(" ");
    return { ...node, className, zIndex: selected ? 5 : 2, data: { ...node.data, active: selected, toggle } };
  });

  const edges: Edge[] = layout.edges.map((edge) => ({
    ...edge,
    data: { ...edge.data, highlighted: edge.target === active },
  }));
  if (showDependencies && layout.positions.has(active)) {
    const relations = createDependencyRelations(layout.positions, active, [...prerequisites], [...dependents]);
    for (const relation of relations) {
      edges.push({
        id: relation.id,
        source: relation.source,
        target: relation.target,
        type: "roadmapEdge",
        selectable: false,
        deletable: false,
        focusable: false,
        zIndex: 1,
        data: { kind: relation.kind, highlighted: true },
      });
    }
  }
  return { nodes, edges };
}
