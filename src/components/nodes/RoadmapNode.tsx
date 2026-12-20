import {
  Activity,
  Box,
  ChevronDown,
  ChevronRight,
  Flag,
  FolderKanban,
  Layers3,
  SquareCheck,
  Workflow,
} from "lucide-react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { createContext, useContext } from "react";
import type { CSSProperties } from "react";

import { ProjectMark } from "@/components/branding/ProjectMark";
import { NodeProgress } from "@/components/nodes/NodeProgress";
import { NodeStatus } from "@/components/nodes/NodeStatus";
import { projectConfig } from "@/config/project";
import { getNodeStatistics, getNodeTypeLabel, nodeTypePresentation, type NodeDisplayMode } from "@/lib/node-presentation";
import { formatProgressPercent } from "@/lib/progress";
import type { RoadmapItem } from "@/types/roadmap";
import { getUsedByIds } from "@/lib/roadmap-index";
import { milestoneProgressById } from "@/lib/roadmap-progress";

export const NodeDisplayModeContext = createContext<NodeDisplayMode>("detailed");

export type DiagramNode = Node<{
  item: RoadmapItem;
  expanded: boolean;
  visibleChildCount: number;
  active: boolean;
  toggle: (id: string, screenPoint?: { x: number; y: number }) => void;
}, "roadmap">;

const TYPE_ICONS = {
  root: Layers3,
  stage: FolderKanban,
  system: Workflow,
  task: SquareCheck,
  asset: Box,
  milestone: Flag,
  operations: Activity,
} as const;

export function RoadmapNode({ data }: NodeProps<DiagramNode>) {
  const { item, expanded, active, toggle } = data;
  const displayMode = useContext(NodeDisplayModeContext);
  const presentation = nodeTypePresentation[item.type];
  const Icon = TYPE_ICONS[item.type];
  const children = item.children ?? [];
  const hasChildren = children.length > 0;
  const hasVisibleChildren = data.visibleChildCount > 0;
  const isRoot = item.type === "root";
  const statistics = getNodeStatistics(item);
  const dependencies = statistics.dependencyCount;
  const isStage = item.type === "stage";
  const showsTrackedProgress = isStage || ((item.type === "system" || item.type === "operations") && hasChildren) || (item.type === "asset" && statistics.total > 0);
  const isCurrent = isStage && item.id === projectConfig.currentStageId;
  const mode = displayMode;
  const directLabel = `${children.length} direct ${children.length === 1 ? "item" : "items"}`;
  const taskLabel = `${statistics.completed} / ${statistics.total} Tasks`;
  const milestoneProgress = item.type === "milestone" ? milestoneProgressById.get(item.id) : undefined;
  const displayTitle = mode === "detailed" ? item.title : (item.shortTitle || item.title);

  return (
    <article
      className={`diagram-node node-${item.type}`}
      data-active={active}
      data-current={isCurrent}
      data-status={item.status}
      data-expanded={expanded}
      data-zoom={mode}
      aria-label={`${getNodeTypeLabel(item)}: ${item.title}`}
      title={`${item.title} · ${getNodeTypeLabel(item)} · ${item.status.replaceAll("_", " ")}`}
      style={{ "--node-accent": presentation.color } as CSSProperties}
    >
      <Handle id="in-top" type="target" position={Position.Top} aria-label="Incoming main-spine connection" />
      <Handle id="in-bottom" type="target" position={Position.Bottom} aria-label="Incoming relationship connection" />
      <Handle id="in-left" type="target" position={Position.Left} aria-label="Incoming right-branch connection" />
      <Handle id="in-right" type="target" position={Position.Right} aria-label="Incoming left-branch connection" />

      {isRoot ? (
        <button className="node-main nodrag nopan" type="button" aria-label="Open project roadmap details">
          <div className="root-content">
            <ProjectMark className="root-mark" size={28} />
            <div className="root-copy">
              <div className="root-title">SOLUBILITY</div>
              <div className="root-subtitle">Development Roadmap</div>
            </div>
          </div>
          <div className="root-meta">
            <span className="root-overall"><span>Overall progress</span><strong>{statistics.total > 0 ? `${formatProgressPercent(statistics.completed / statistics.total,0)}%` : "—"}</strong></span>
            <span className="root-version">{projectConfig.gameVersion}</span>
          </div>
          {statistics.total > 0 && <NodeProgress completed={statistics.completed} total={statistics.total} percentage={(statistics.completionRatio ?? 0) * 100} label="Overall roadmap progress" compact />}
        </button>
      ) : (
        <>
          <button className="node-main nodrag nopan" type="button" aria-label={`Open ${getNodeTypeLabel(item)}: ${item.title}`}>
            <span className="node-heading">
              <span className="node-type-label"><Icon size={13} strokeWidth={1.8} />{getNodeTypeLabel(item).toUpperCase()}</span>
              {item.priority && <span className={`node-priority node-priority-${item.priority.toLowerCase()}`} title={`${item.priority} priority`}>{item.priority}</span>}
              {item.version && <span className="node-version">{item.version}</span>}
              {isCurrent && <span className="node-current">Current</span>}
            </span>

            <span className="node-title" title={item.title}>{displayTitle}</span>

            <span className="node-status-row">
              <NodeStatus status={item.status} />
              {showsTrackedProgress && statistics.total > 0 && <span className="node-percentage">{formatProgressPercent(statistics.completed / statistics.total,0)}%</span>}
            </span>

            {(showsTrackedProgress && statistics.total > 0) ? (
              <NodeProgress completed={statistics.completed} total={statistics.total} percentage={(statistics.completionRatio ?? 0) * 100} label={`${item.title} task progress`} />
            ) : null}
            {(isStage || (item.type === "system" && hasChildren)) && statistics.total === 0 && <span className="node-task-meta">No tasks configured</span>}

            {item.type === "asset" && (item.asset || item.resources?.length) && <span className="node-asset-meta">{item.asset?.category ? <span>{item.asset.category}</span> : null}{item.asset?.subcategory ? <span>{item.asset.subcategory}</span> : null}{item.asset?.acquisitionMethod ? <span>{item.asset.acquisitionMethod.replaceAll("_", " ")}</span> : item.asset?.acquisition?.length ? <span>{item.asset.acquisition.join(" / ")}</span> : null}{getUsedByIds(item.id).length > 0 ? <span>{getUsedByIds(item.id).length} references</span> : null}{item.resources?.length ? <span>{item.resources.length} Resources</span> : null}</span>}
            {item.type === "task" && (dependencies > 0 || Boolean(item.resources?.length)) && <span className="node-task-meta">{dependencies > 0 ? `${dependencies} Dependencies` : null}{dependencies > 0 && item.resources?.length ? " · " : null}{item.resources?.length ? `${item.resources.length} Resources` : null}</span>}
            {item.type === "milestone" && <span className="node-scope">{!milestoneProgress?.configured ? "Scope not configured" : milestoneProgress.summary.total ? `${milestoneProgress.summary.completed} / ${milestoneProgress.summary.total} Scope Tasks · ${formatProgressPercent(milestoneProgress.summary.completionRatio,0)}%${milestoneProgress.unresolvedIds.length ? ` · ${milestoneProgress.unresolvedIds.length} unresolved` : ""}` : milestoneProgress.unresolvedIds.length ? `Invalid scope · ${milestoneProgress.unresolvedIds.length} unresolved` : "No applicable scope tasks"}</span>}
            {displayMode === "detailed" && item.type === "system" && dependencies > 0 && <span className="node-dependency-count">{dependencies} Prerequisites</span>}
          </button>

          {hasVisibleChildren && (
            <button
              type="button"
              className="node-expand nodrag nopan"
              aria-label={`${expanded ? "Collapse" : "Expand"} ${item.title}; ${directLabel}`}
              aria-expanded={expanded}
              title={`${expanded ? "Collapse" : "Expand"} ${directLabel}`}
              onClick={(event) => { event.stopPropagation(); toggle(item.id, { x: event.clientX, y: event.clientY }); }}
            >
              <span className="node-expand-label"><span>{taskLabel}</span>{children.some((child) => (child.children?.length ?? 0) > 0 || child.type !== "task") && <span className="node-direct-count">{directLabel}</span>}</span>
              {expanded ? <ChevronDown size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
            </button>
          )}
        </>
      )}

      <Handle id="out-top" type="source" position={Position.Top} aria-label="Outgoing relationship connection" />
      <Handle id="out-bottom" type="source" position={Position.Bottom} aria-label="Outgoing main-spine connection" />
      <Handle id="out-left" type="source" position={Position.Left} aria-label="Outgoing left-branch connection" />
      <Handle id="out-right" type="source" position={Position.Right} aria-label="Outgoing right-branch connection" />
    </article>
  );
}
