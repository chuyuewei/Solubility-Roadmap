import { Flag, Layers3, ListChecks, LockKeyhole, Scan } from "lucide-react";

import { allItems } from "@/lib/roadmap-index";

import { stages } from "@/data/roadmap";

import { milestones } from "@/data/milestones";

import { projectProgress } from "@/lib/roadmap-progress";
import { formatProgressPercent } from "@/lib/progress";
import { Hint } from "@/components/ui/tooltip";

interface StatusBarProps {
  visibleNodes: number;

  selectedId?: string;
  focusActive?: boolean;
}

export function StatusBar({ visibleNodes, selectedId, focusActive = false }: StatusBarProps) {
  const progress = { ...projectProgress, percentage: formatProgressPercent(projectProgress.completionRatio,0) ?? "—" };

  return (
    <footer className="slb-status-bar">
      <div className="slb-status-left">
        <Hint label="Local roadmap workspace. No cloud sync or backend service is connected.">
          <span className="slb-status-item slb-status-context" tabIndex={0}>
            <span className="slb-ready-dot" aria-hidden="true" />
            <span className="slb-status-context-label">{focusActive ? "Focus branch" : "Development workspace"}</span>
          </span>
        </Hint>

        <div className="slb-status-divider" />

        <Hint label="Unique leaf tasks completed across the full roadmap.">
          <span className="slb-status-item slb-status-progress" tabIndex={0} aria-label={progress.total ? `${progress.completed} of ${progress.total} tracked tasks complete` : "No tracked tasks"}>
            <span className="slb-ready-dot" data-complete={progress.total > 0 && progress.completed === progress.total} />
            <span>{progress.total ? `${progress.percentage}% Complete` : "No tracked tasks"}</span>
          </span>
        </Hint>

        <Hint label="Configured development stages in the roadmap.">
          <span className="slb-status-item slb-status-stages" tabIndex={0}>
            <Layers3 size={12} strokeWidth={1.7} />
            <span>{stages.length} Stages</span>
          </span>
        </Hint>

        <div className="slb-status-item slb-hide-small slb-status-milestones">
          <Flag size={12} strokeWidth={1.7} />

          <span>{milestones.length} Milestones</span>
        </div>

        <Hint label="All indexed roadmap records, including the project root.">
          <span className="slb-status-item slb-hide-medium" tabIndex={0}><Scan size={12} strokeWidth={1.7} /><span>{allItems.length} Nodes</span></span>
        </Hint>
        <Hint label="Unique task leaves used to calculate overall project progress.">
          <span className="slb-status-item slb-status-tasks" tabIndex={0}><ListChecks size={13} strokeWidth={1.7} /><span>{progress.total} Tasks</span></span>
        </Hint>
        <div className="slb-status-divider slb-hide-medium" />
        <Hint label="Nodes included in the current layout after focus, filters and expansion; pan and zoom do not change this count.">
          <span className="slb-status-item slb-hide-medium" tabIndex={0}><Scan size={12} strokeWidth={1.7} /><span>{visibleNodes} Shown Nodes</span></span>
        </Hint>
      </div>

      <div className="slb-status-right">
        {selectedId && <Hint label={`Selected node ID: ${selectedId}`}><span className="slb-selected-id slb-hide-small" tabIndex={0}>{selectedId}</span></Hint>}

        <Hint label="Roadmap content is maintained in project source code; this is not an access-control boundary.">
          <span className="slb-status-item slb-status-readonly" tabIndex={0}><LockKeyhole size={11} strokeWidth={1.7} /><span>Read only</span></span>
        </Hint>
      </div>
    </footer>
  );
}
