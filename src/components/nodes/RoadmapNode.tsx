import {
  ChevronDown,
  ChevronRight,
  Flag,
  Layers3,
  Package,
  Workflow,
} from "lucide-react";

import {
  Handle,
  Position,
  type Node,
  type NodeProps,
} from "@xyflow/react";

import { ProjectMark } from "@/components/branding/ProjectMark";

import {
  getProgress,
  statusLabels,
} from "@/lib/progress";

import type { RoadmapItem } from "@/types/roadmap";

export type DiagramNode = Node<
  {
    item: RoadmapItem;
    expanded: boolean;
    active: boolean;
    toggle: (id: string) => void;
    inspect: (item: RoadmapItem) => void;
  },
  "roadmap"
>;

export function RoadmapNode({
  data,
}: NodeProps<DiagramNode>) {
  const {
    item,
    expanded,
    active,
    toggle,
    inspect,
  } = data;

  const isRoot = item.type === "root";
  const isStage = item.type === "stage";
  const isMilestone = item.type === "milestone";

  const Icon =
    isMilestone
      ? Flag
      : item.type === "asset"
        ? Package
        : isStage
          ? Layers3
          : Workflow;

  const progress = getProgress(item.children ?? []);

  return (
    <div
      className={`diagram-node node-${item.type}`}
      data-active={active}
    >
      <Handle
        type="target"
        position={Position.Top}
      />

      <button
        className="node-main nodrag"
        onClick={() => inspect(item)}
      >
        {isRoot ? (
          <div className="root-content">
            <ProjectMark size={30} />

            <div>
              <div className="root-title">
                SOLUBILITY
              </div>

              <div className="root-subtitle">
                Development Roadmap
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="node-metadata">
              <div className="flex items-center gap-2">
                <Icon size={13} />

                <span>{item.id}</span>
              </div>

              <span>{item.version}</span>
            </div>

            <div className="node-title">
              {item.title}
            </div>

            <div className="node-status">
              <span
                className="node-status-dot"
                data-status={item.status}
              />

              <span>
                {statusLabels[item.status]}
              </span>

              {item.priority && (
                <span className="ml-auto font-mono">
                  {item.priority}
                </span>
              )}

              {isStage && (
                <span className="ml-auto font-mono">
                  {progress.percentage}%
                </span>
              )}
            </div>
          </>
        )}
      </button>

      {!!item.children?.length && !isRoot && (
        <button
          className="node-expand nodrag"
          onClick={() => toggle(item.id)}
          aria-expanded={expanded}
        >
          <span>
            {item.children.length} items
          </span>

          {expanded ? (
            <ChevronDown size={13} />
          ) : (
            <ChevronRight size={13} />
          )}
        </button>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
      />
    </div>
  );
}
