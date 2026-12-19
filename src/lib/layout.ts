import type { Edge } from "@xyflow/react";

import type { DiagramNode } from "@/components/nodes/RoadmapNode";

import type { RoadmapItem } from "@/types/roadmap";

import type { FilterResult } from "@/lib/roadmap-filters";

import {
  getDependencyIds,
  getDependentIds,
  mainSequence,
  rootItem,
} from "@/lib/roadmap-index";

export { mainSequence, rootItem } from "@/lib/roadmap-index";

export const LAYOUT = {
  nodeWidth: 280,

  nodeHeight: 124,

  rootHeight: 124,

  mainGap: 96,

  branchGap: 72,

  rowGap: 54,

  horizontalGap: 88,

  mainBranchOffset: 368,

  nestedBranchOffset: 368,

  edgeRadius: 12,
} as const;

interface LayoutOptions {
  expanded: ReadonlySet<string>;

  active: string;

  stagesOnly?: boolean;

  showDependencies?: boolean;

  filter?: FilterResult;

  toggle: (id: string) => void;

  inspect: (item: RoadmapItem) => void;
}

export interface RoadmapLayout {
  nodes: DiagramNode[];

  edges: Edge[];

  positions: Map<
    string,
    {
      x: number;

      y: number;
    }
  >;
}

type Direction = -1 | 1;

type EdgeKind = "main" | "branch" | "nested" | "dependency";

export function buildLayout({
  expanded,

  active,

  stagesOnly = false,

  showDependencies = true,

  filter,

  toggle,

  inspect,
}: LayoutOptions): RoadmapLayout {
  const nodes: DiagramNode[] = [];

  const edges: Edge[] = [];

  const positions: RoadmapLayout["positions"] = new Map();

  const heights = new Map<string, number>();

  const childrenCache = new Map<string, RoadmapItem[]>();

  const filtering = Boolean(filter?.active);

  const dependencies = new Set(
    showDependencies ? getDependencyIds(active) : [],
  );

  const dependents = new Set(showDependencies ? getDependentIds(active) : []);

  function allowed(item: RoadmapItem): boolean {
    return !filtering || Boolean(filter?.visibleIds.has(item.id));
  }

  function getChildren(item: RoadmapItem): RoadmapItem[] {
    const cached = childrenCache.get(item.id);

    if (cached) {
      return cached;
    }

    const children = (item.children ?? []).filter(allowed);

    childrenCache.set(
      item.id,

      children,
    );

    return children;
  }

  function isExpanded(item: RoadmapItem): boolean {
    return !stagesOnly && expanded.has(item.id) && getChildren(item).length > 0;
  }

  function addNode(
    item: RoadmapItem,

    x: number,

    y: number,
  ) {
    const selected = item.id === active;

    const context =
      filtering && item.id !== rootItem.id && !filter?.matchedIds.has(item.id);

    const noFilteredChildren = filtering && getChildren(item).length === 0;

    const className = [
      dependencies.has(item.id) ? "slb-node-prerequisite" : "",

      dependents.has(item.id) ? "slb-node-dependent" : "",

      selected ? "slb-node-selected" : "",

      context ? "slb-filter-context" : "",

      noFilteredChildren ? "slb-filter-no-children" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const position = { x, y };

    positions.set(
      item.id,

      position,
    );

    nodes.push({
      id: item.id,

      type: "roadmap",

      position,

      width: LAYOUT.nodeWidth,

      height: LAYOUT.nodeHeight,

      draggable: false,

      selectable: false,

      connectable: false,

      className,

      zIndex: selected ? 5 : 2,

      data: {
        item,

        expanded: isExpanded(item),

        active: selected,

        toggle,

        inspect,
      },
    });
  }

  function connect(
    source: string,

    target: string,

    kind: EdgeKind,

    direction?: Direction,
  ) {
    edges.push({
      id: `${kind}:${source}:${target}`,

      source,

      target,

      type: "roadmapEdge",

      selectable: false,

      deletable: false,

      focusable: false,

      zIndex: kind === "dependency" ? 1 : 0,

      data: {
        kind,

        direction,

        highlighted: kind === "dependency" || target === active,
      },
    });
  }

  function measure(item: RoadmapItem): number {
    const cached = heights.get(item.id);

    if (cached !== undefined) {
      return cached;
    }

    let height: number = LAYOUT.nodeHeight;

    if (isExpanded(item)) {
      const children = getChildren(item);

      height += LAYOUT.branchGap;

      for (let index = 0; index < children.length; index++) {
        height += measure(children[index]);

        if (index < children.length - 1) {
          height += LAYOUT.rowGap;
        }
      }
    }

    heights.set(item.id, height);

    return height;
  }

  function placeBranch(
    item: RoadmapItem,

    x: number,

    y: number,

    direction: Direction,
  ) {
    addNode(item, x, y);

    if (!isExpanded(item)) {
      return;
    }

    const childX = x + direction * LAYOUT.nestedBranchOffset;

    let childY = y + LAYOUT.nodeHeight + LAYOUT.branchGap;

    for (const child of getChildren(item)) {
      placeBranch(
        child,

        childX,

        childY,

        direction,
      );

      connect(
        item.id,

        child.id,

        "nested",

        direction,
      );

      childY += measure(child) + LAYOUT.rowGap;
    }
  }

  function placeMainChildren(
    item: RoadmapItem,

    y: number,
  ): number {
    if (!isExpanded(item)) {
      return LAYOUT.nodeHeight;
    }

    const children = getChildren(item);

    let cursor = y + LAYOUT.nodeHeight + LAYOUT.branchGap;

    for (let index = 0; index < children.length; index += 2) {
      const left = children[index];

      const right = children[index + 1];

      const leftHeight = left ? measure(left) : 0;

      const rightHeight = right ? measure(right) : 0;

      if (left) {
        placeBranch(
          left,

          -LAYOUT.mainBranchOffset,

          cursor,

          -1,
        );

        connect(
          item.id,

          left.id,

          "branch",

          -1,
        );
      }

      if (right) {
        placeBranch(
          right,

          LAYOUT.mainBranchOffset,

          cursor,

          1,
        );

        connect(
          item.id,

          right.id,

          "branch",

          1,
        );
      }

      cursor += Math.max(
        leftHeight,

        rightHeight,
      );

      if (index + 2 < children.length) {
        cursor += LAYOUT.rowGap;
      }
    }

    return cursor - y;
  }

  addNode(rootItem, 0, 0);

  let previousId = rootItem.id;

  let cursorY = LAYOUT.rootHeight + LAYOUT.mainGap;

  const sequence = mainSequence.filter(
    (item) => allowed(item) && (!stagesOnly || item.type === "stage"),
  );

  for (const item of sequence) {
    addNode(
      item,

      0,

      cursorY,
    );

    connect(
      previousId,

      item.id,

      "main",
    );

    cursorY +=
      placeMainChildren(
        item,

        cursorY,
      ) + LAYOUT.mainGap;

    previousId = item.id;
  }

  if (showDependencies && positions.has(active)) {
    for (const id of dependencies) {
      if (positions.has(id)) {
        connect(
          id,

          active,

          "dependency",
        );
      }
    }

    for (const id of dependents) {
      if (positions.has(id)) {
        connect(
          active,

          id,

          "dependency",
        );
      }
    }
  }

  return {
    nodes,

    edges,

    positions,
  };
}
