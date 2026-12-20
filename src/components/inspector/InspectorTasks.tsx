import { useMemo, useState } from "react";

import { ListTree } from "lucide-react";

import { stages } from "@/data/roadmap";

import { NodeProgress } from "@/components/nodes/NodeProgress";

import {
  InspectorEmpty,
  InspectorItemLink,
  InspectorSection,
} from "@/components/inspector/InspectorShared";

import { getNodeStatistics } from "@/lib/node-presentation";
import { formatProgressPercent } from "@/lib/progress";

import type { RoadmapItem } from "@/types/roadmap";

type TaskFilter = "all" | "remaining" | "completed";

interface InspectorTasksProps {
  item: RoadmapItem;

  onNavigate: (item: RoadmapItem) => void;
}

const filters: {
  id: TaskFilter;

  label: string;
}[] = [
  {
    id: "all",

    label: "All",
  },

  {
    id: "remaining",

    label: "Remaining",
  },

  {
    id: "completed",

    label: "Completed",
  },
];

export function InspectorTasks({
  item,

  onNavigate,
}: InspectorTasksProps) {
  const [filter, setFilter] = useState<TaskFilter>("all");

  const statistics = getNodeStatistics(item);

  const children = item.type === "root" ? stages : (item.children ?? []);

  const filteredItems = useMemo(
    () =>
      children.filter((child) => {
        if (filter === "all") {
          return true;
        }

        const complete = getNodeStatistics(child).isComplete;

        return filter === "completed" ? complete : !complete;
      }),
    [children, filter],
  );

  if (!children.length) {
    return (
      <InspectorEmpty
        icon={ListTree}
        title="No subtasks"
        description="This node does not contain any child nodes."
      />
    );
  }

  return (
    <div className="slb-ins-content">
      <div className="slb-ins-summary">
        {statistics.total > 0 ? <><div className="slb-ins-summary-heading"><span>Recursive task progress</span><strong>{formatProgressPercent(statistics.total ? statistics.completed / statistics.total : null,0)}%</strong></div><NodeProgress completed={statistics.completed} total={statistics.total} percentage={(statistics.completionRatio ?? 0) * 100} label="Task completion" compact/><div className="slb-ins-summary-caption">{statistics.completed} of {statistics.total} unique tasks completed</div></> : <div className="slb-ins-summary-caption">No tasks configured</div>}
      </div>

      <InspectorSection
        title={item.type === "root" ? "Development stages" : "Child nodes"}
        icon={ListTree}
        count={children.length}
      >
        <div className="slb-ins-filter">
          {filters.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={filter === option.id}
              data-active={filter === option.id}
              onClick={() => {
                setFilter(option.id);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>

        {filteredItems.length ? (
          <div className="slb-ins-item-list">
            {filteredItems.map((child) => (
              <InspectorItemLink
                key={child.id}
                item={child}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : (
          <div className="slb-ins-no-results">No matching tasks</div>
        )}
      </InspectorSection>
    </div>
  );
}
