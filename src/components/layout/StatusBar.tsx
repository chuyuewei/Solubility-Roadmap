import { Flag, Layers3, ListChecks, LockKeyhole, Scan } from "lucide-react";

import { stages } from "@/data/roadmap";

import { milestones } from "@/data/milestones";

import { getProgress } from "@/lib/progress";

interface StatusBarProps {
  visibleNodes: number;

  selectedId?: string;
}

export function StatusBar({ visibleNodes, selectedId }: StatusBarProps) {
  const progress = getProgress(stages);

  return (
    <footer className="slb-status-bar">
      <div className="slb-status-left">
        <div className="slb-status-item">
          <span className="slb-ready-dot" />

          <span>Ready</span>
        </div>

        <div className="slb-status-divider" />

        <div className="slb-status-item">
          <Layers3 size={12} strokeWidth={1.7} />

          <span>{stages.length} Stages</span>
        </div>

        <div className="slb-status-item slb-hide-small">
          <Flag size={12} strokeWidth={1.7} />

          <span>{milestones.length} Milestones</span>
        </div>

        <div className="slb-status-item">
          <ListChecks size={13} strokeWidth={1.7} />

          <span>{progress.total} Tasks</span>
        </div>

        <div className="slb-status-divider slb-hide-medium" />

        <div className="slb-status-item slb-hide-medium">
          <Scan size={12} strokeWidth={1.7} />

          <span>{visibleNodes} Visible Nodes</span>
        </div>
      </div>

      <div className="slb-status-right">
        {selectedId && (
          <span className="slb-selected-id slb-hide-small">{selectedId}</span>
        )}

        <div className="slb-status-item">
          <LockKeyhole size={11} strokeWidth={1.7} />

          <span>Read only</span>
        </div>
      </div>
    </footer>
  );
}
