export interface LayoutTreeNode {
  id: string;
  type?: string;
  width?: number;
  height?: number;
  children?: readonly LayoutTreeNode[];
}

export interface LayoutSpacing {
  nodeWidth: number;
  nodeHeight: number;
  mainGap: number;
  branchGap: number;
  siblingGap: number;
  horizontalGap: number;
  axisX?: number;
  startY?: number;
}

export interface NodeSize { width: number; height: number }
export interface StructuralEdge {
  id: string;
  source: string;
  target: string;
  kind: "main" | "branch" | "nested";
  direction?: -1 | 1;
  sourceWidth?: number;
}
export interface DependencyRelation { id: string; source: string; target: string; kind: "dependency" }
export interface Point { x: number; y: number }
export interface LayoutBounds { x: number; y: number; width: number; height: number }
export interface LayoutGeometry {
  positions: Map<string, Point>;
  sizes: Map<string, NodeSize>;
  edges: StructuralEdge[];
  bounds: LayoutBounds;
  measuredHeights: Map<string, number>;
}
export interface LayoutEngineOptions {
  /** Filtered/visible IDs. Structural assignment still uses full source subtrees for stability. */
  visibleIds?: ReadonlySet<string>;
  hideChildren?: boolean;
  getSize?: (node: LayoutTreeNode) => NodeSize;
}

interface Lane { nodes: LayoutTreeNode[]; height: number; plannedHeight: number }

/**
 * Pure deterministic tree layout. The ordered main sequence shares one center
 * axis. Main-node child sides are assigned greedily by full-source subtree
 * height (independent of expansion), then remain fixed while branches expand. Lane score excludes sibling-gap overhead so equal-sized children alternate evenly.
 * Descendants of a side branch continue outward on that side and stack by
 * measured visible height, preventing subtree crossings and overlap.
 */
export function layoutRoadmapTree(
  main: readonly LayoutTreeNode[],
  expanded: ReadonlySet<string>,
  spacing: LayoutSpacing,
  options: LayoutEngineOptions = {},
): LayoutGeometry {
  const { nodeWidth, nodeHeight, mainGap, branchGap, siblingGap, horizontalGap } = spacing;
  const axisX = spacing.axisX ?? 0;
  const startY = spacing.startY ?? 0;
  const positions = new Map<string, Point>();
  const sizes = new Map<string, NodeSize>();
  const edges: StructuralEdge[] = [];
  const measuredHeights = new Map<string, number>();
  const potentialHeights = new Map<string, number>();
  const seenIds = new Set<string>();
  const potentialPath = new Set<string>();
  const visibleIds = options.visibleIds;

  if (![nodeWidth, nodeHeight, mainGap, branchGap, siblingGap, horizontalGap, axisX, startY].every(Number.isFinite) || nodeWidth <= 0 || nodeHeight <= 0) {
    throw new Error("Layout dimensions and spacing must be finite; default node dimensions must be positive.");
  }

  function sizeOf(node: LayoutTreeNode): NodeSize {
    let size = sizes.get(node.id);
    if (!size) {
      size = options.getSize?.(node) ?? { width: node.width ?? nodeWidth, height: node.height ?? nodeHeight };
      if (![size.width, size.height].every(Number.isFinite) || size.width <= 0 || size.height <= 0) {
        throw new Error(`Invalid node size for ${node.id}.`);
      }
      sizes.set(node.id, size);
    }
    return size;
  }

  function validateSourceTree(node: LayoutTreeNode) {
    if (potentialPath.has(node.id)) throw new Error(`Structural cycle detected at ${node.id}`);
    if (seenIds.has(node.id)) throw new Error(`Duplicate structural node ID: ${node.id}`);
    seenIds.add(node.id);
    potentialPath.add(node.id);
    sizeOf(node);
    for (const child of node.children ?? []) validateSourceTree(child);
    potentialPath.delete(node.id);
  }
  for (const item of main) validateSourceTree(item);

  function isAllowed(node: LayoutTreeNode) {
    return !visibleIds || visibleIds.has(node.id);
  }
  function visibleChildren(node: LayoutTreeNode): readonly LayoutTreeNode[] {
    if (options.hideChildren || !expanded.has(node.id)) return [];
    return (node.children ?? []).filter(isAllowed);
  }

  // Full-data potential height provides stable side assignment across toggles;
  // visible height below is measured independently to reclaim collapsed space.
  function potentialHeight(node: LayoutTreeNode): number {
    const cached = potentialHeights.get(node.id);
    if (cached !== undefined) return cached;
    const nodeSize = sizeOf(node);
    const children = node.children ?? [];
    let height = nodeSize.height;
    if (children.length) {
      height += branchGap;
      for (let index = 0; index < children.length; index++) {
        height += potentialHeight(children[index]);
        if (index + 1 < children.length) height += siblingGap;
      }
    }
    potentialHeights.set(node.id, height);
    return height;
  }

  function assignLanes(children: readonly LayoutTreeNode[]): [Lane, Lane] {
    const lanes: [Lane, Lane] = [
      { nodes: [], height: 0, plannedHeight: 0 },
      { nodes: [], height: 0, plannedHeight: 0 },
    ];
    for (const child of children) {
      const laneIndex = lanes[0].plannedHeight <= lanes[1].plannedHeight ? 0 : 1;
      const lane = lanes[laneIndex];
      if (lane.nodes.length) lane.height += siblingGap;
      lane.nodes.push(child);
      lane.height += measureBranch(child);
      lane.plannedHeight += potentialHeight(child);
    }
    return lanes;
  }

  function measureBranch(node: LayoutTreeNode): number {
    const cached = measuredHeights.get(node.id);
    if (cached !== undefined) return cached;
    const nodeSize = sizeOf(node);
    const children = visibleChildren(node);
    let height = nodeSize.height;
    if (children.length) {
      height += branchGap;
      for (let index = 0; index < children.length; index++) {
        height += measureBranch(children[index]);
        if (index + 1 < children.length) height += siblingGap;
      }
    }
    measuredHeights.set(node.id, height);
    return height;
  }

  function measureMain(node: LayoutTreeNode): number {
    const cached = measuredHeights.get(node.id);
    if (cached !== undefined) return cached;
    const nodeSize = sizeOf(node);
    const children = visibleChildren(node);
    let height = nodeSize.height;
    if (children.length) {
      const lanes = assignLanes(children);
      height += branchGap + Math.max(lanes[0].height, lanes[1].height);
    }
    measuredHeights.set(node.id, height);
    return height;
  }

  // Measurement is leaf-up; each visible node's actual height is cached once.
  for (const item of main) measureMain(item);

  function addEdge(source: LayoutTreeNode, target: LayoutTreeNode, kind: StructuralEdge["kind"], direction?: -1 | 1) {
    edges.push({ id: `${kind}:${source.id}:${target.id}`, source: source.id, target: target.id, kind, direction, sourceWidth: sizeOf(source).width });
  }

  function placeBranch(node: LayoutTreeNode, x: number, y: number, direction: -1 | 1) {
    positions.set(node.id, { x, y });
    const nodeSize = sizeOf(node);
    const children = visibleChildren(node);
    if (!children.length) return;
    let cursorY = y + nodeSize.height + branchGap;
    for (const child of children) {
      const childSize = sizeOf(child);
      const childX = x + nodeSize.width / 2 + direction * (nodeSize.width / 2 + horizontalGap + childSize.width / 2) - childSize.width / 2;
      placeBranch(child, childX, cursorY, direction);
      addEdge(node, child, "nested", direction);
      cursorY += measuredHeights.get(child.id)! + siblingGap;
    }
  }

  function placeMain(node: LayoutTreeNode, y: number): number {
    const nodeSize = sizeOf(node);
    positions.set(node.id, { x: axisX, y });
    const children = visibleChildren(node);
    if (!children.length) return nodeSize.height;
    const lanes = assignLanes(children);

    for (let laneIndex = 0; laneIndex < 2; laneIndex++) {
      const direction = laneIndex === 0 ? -1 : 1;
      const lane = lanes[laneIndex];
      let cursorY = y + nodeSize.height + branchGap;
      for (const child of lane.nodes) {
        const childSize = sizeOf(child);
        const childX = axisX + direction * (nodeSize.width / 2 + horizontalGap + childSize.width / 2) - childSize.width / 2;
        placeBranch(child, childX, cursorY, direction);
        addEdge(node, child, "branch", direction);
        cursorY += measuredHeights.get(child.id)! + siblingGap;
      }
    }
    return nodeSize.height + branchGap + Math.max(lanes[0].height, lanes[1].height);
  }

  let cursorY = startY;
  for (let index = 0; index < main.length; index++) {
    const item = main[index];
    const used = placeMain(item, cursorY);
    if (index > 0) addEdge(main[index - 1], item, "main");
    cursorY += used + mainGap;
  }

  if (positions.size === 0) {
    return { positions, sizes, edges, bounds: { x: axisX, y: startY, width: 0, height: 0 }, measuredHeights };
  }
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [id, point] of positions) {
    const size = sizes.get(id)!;
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x + size.width);
    maxY = Math.max(maxY, point.y + size.height);
  }

  return { positions, sizes, edges, bounds: { x: minX, y: minY, width: maxX - minX, height: maxY - minY }, measuredHeights };
}

/** Create auxiliary prerequisite/dependent links without changing tree geometry. */
export function createDependencyRelations(
  positions: ReadonlyMap<string, Point>,
  active: string,
  prerequisites: readonly string[],
  dependents: readonly string[],
): DependencyRelation[] {
  const relations: DependencyRelation[] = [];
  const seen = new Set<string>();
  const append = (source: string, target: string) => {
    if (!positions.has(source) || !positions.has(target)) return;
    const id = `dependency:${source}:${target}`;
    if (seen.has(id)) return;
    seen.add(id);
    relations.push({ id, source, target, kind: "dependency" });
  };
  for (const id of prerequisites) append(id, active);
  for (const id of dependents) append(active, id);
  return relations;
}
