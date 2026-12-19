import { ChevronRight, Inbox } from "lucide-react";

import type { ReactNode } from "react";

import type { LucideIcon } from "lucide-react";

import { NodeStatus } from "@/components/nodes/NodeStatus";

import {
  getNodeIcon,
  getNodeStatistics,
  nodeTypePresentation,
  priorityPresentation,
} from "@/lib/node-presentation";

import type { RoadmapItem, RoadmapPriority } from "@/types/roadmap";

interface InspectorSectionProps {
  title: string;

  count?: number;

  icon?: LucideIcon;

  children: ReactNode;
}

export function InspectorSection({
  title,

  count,

  icon: Icon,

  children,
}: InspectorSectionProps) {
  return (
    <section className="slb-ins-section">
      <div className="slb-ins-section-header">
        {Icon && <Icon size={14} strokeWidth={1.7} aria-hidden="true" />}

        <h3>{title}</h3>

        {count !== undefined && (
          <span className="slb-ins-section-count">{count}</span>
        )}
      </div>

      {children}
    </section>
  );
}

interface InspectorEmptyProps {
  title: string;

  description: string;

  icon?: LucideIcon;
}

export function InspectorEmpty({
  title,

  description,

  icon: Icon = Inbox,
}: InspectorEmptyProps) {
  return (
    <div className="slb-ins-empty">
      <div className="slb-ins-empty-icon">
        <Icon size={23} strokeWidth={1.5} />
      </div>

      <h3>{title}</h3>

      <p>{description}</p>
    </div>
  );
}

export function InspectorPriority({ priority }: { priority: RoadmapPriority }) {
  const presentation = priorityPresentation[priority];

  return (
    <span
      className="slb-ins-priority"
      title={presentation.label}
      style={{
        color: presentation.color,

        background: presentation.background,
      }}
    >
      {priority}
    </span>
  );
}

interface InspectorItemLinkProps {
  item: RoadmapItem;

  onNavigate: (item: RoadmapItem) => void;
}

export function InspectorItemLink({
  item,

  onNavigate,
}: InspectorItemLinkProps) {
  const Icon = getNodeIcon(item);

  const statistics = getNodeStatistics(item);

  const presentation = nodeTypePresentation[item.type];

  return (
    <button
      type="button"
      className="slb-ins-item"
      onClick={() => {
        onNavigate(item);
      }}
    >
      <div
        className="slb-ins-item-icon"
        style={{
          color: presentation.color,

          background: presentation.surface,
        }}
      >
        <Icon size={16} strokeWidth={1.7} />
      </div>

      <div className="slb-ins-item-content">
        <div className="slb-ins-item-title">{item.title}</div>

        <div className="slb-ins-item-meta">
          <NodeStatus status={item.status} />

          {statistics.hasChildren && (
            <span className="slb-ins-item-progress">
              {statistics.completed}
              {" / "}
              {statistics.total}
            </span>
          )}
        </div>
      </div>

      {item.priority && <InspectorPriority priority={item.priority} />}

      <ChevronRight
        className="slb-ins-item-arrow"
        size={15}
        strokeWidth={1.7}
      />
    </button>
  );
}
