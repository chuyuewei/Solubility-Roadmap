import type { Edge } from "@xyflow/react";

import type { DiagramNode } from "@/components/nodes/RoadmapNode";

import type { RoadmapItem } from "@/types/roadmap";

import { stages } from "@/data/roadmap";
import { milestones } from "@/data/milestones";

import { projectConfig } from "@/config/project";

export const rootItem: RoadmapItem = {
  id: "ROOT",
  title: "Solubility",
  description: projectConfig.description,
  type: "root",
  status: "not_started",
  version: projectConfig.version,
};

export const mainSequence: RoadmapItem[] = [
  ...stages.slice(0, 6),
  milestones[0],
  stages[6],
  milestones[1],
  stages[7],
  milestones[2],
  stages[8],
  milestones[3],
  milestones[4],
  stages[9],
];

interface LayoutOptions {
  expanded: Set<string>;
  active: string;
  toggle: (id: string) => void;
  inspect: (item: RoadmapItem) => void;
}

export function buildLayout({
  expanded,
  active,
  toggle,
  inspect,
}: LayoutOptions) {
  const nodes: DiagramNode[] = [];
  const edges: Edge[] = [];

  function addNode(
    item: RoadmapItem,
    x: number,
    y: number,
  ) {
    nodes.push({
      id: item.id,
      type: "roadmap",
      position: { x, y },
      data: {
        item,
        expanded: expanded.has(item.id),
        active: active === item.id,
        toggle,
        inspect,
      },
    });
  }

  function connect(
    source: string,
    target: string,
    branch = false,
  ) {
    edges.push({
      id: `${source}-${target}`,
      source,
      target,
      type: "smoothstep",

      style: {
        stroke: branch
          ? "#373942"
          : "#50525e",

        strokeWidth: branch ? 1 : 1.5,
      },
    });
  }

  addNode(rootItem, 0, 0);

  let previous = rootItem.id;
  let y = 160;

  for (const item of mainSequence) {
    addNode(item, 0, y);

    connect(previous, item.id);

    previous = item.id;

    let height = item.type === "milestone"
      ? 180
      : 215;

    if (expanded.has(item.id) && item.children?.length) {
      item.children.forEach((child, index) => {
        const side = index % 2 === 0 ? -1 : 1;

        const row = Math.floor(index / 2);

        const childY = y + 185 + row * 145;

        addNode(child, side * 355, childY);

        connect(item.id, child.id, true);
      });

      height +=
        Math.ceil(item.children.length / 2) * 145;
    }

    y += height;
  }

  return { nodes, edges };
}
