import {
  Ban,
  Circle,
  CircleCheck,
  CircleDashed,
  CirclePause,
  CirclePlay,
  FlaskConical,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { statusLabels } from "@/lib/progress";

import type { RoadmapStatus } from "@/types/roadmap";

interface NodeStatusProps {
  status: RoadmapStatus;

  iconOnly?: boolean;
}

interface StatusPresentation {
  icon: LucideIcon;

  color: string;
}

const statusPresentation: Record<RoadmapStatus, StatusPresentation> = {
  not_started: {
    icon: Circle,

    color: "var(--muted-foreground)",
  },

  in_progress: {
    icon: CirclePlay,

    color: "var(--accent)",
  },

  review: {
    icon: CircleDashed,

    color: "var(--warning)",
  },

  testing: {
    icon: FlaskConical,

    color: "var(--system)",
  },

  completed: {
    icon: CircleCheck,

    color: "var(--success)",
  },

  blocked: {
    icon: Ban,

    color: "var(--destructive)",
  },

  on_hold: {
    icon: CirclePause,

    color: "var(--warning)",
  },
};

export function NodeStatus({
  status,

  iconOnly = false,
}: NodeStatusProps) {
  const presentation = statusPresentation[status];

  const Icon = presentation.icon;

  const label = statusLabels[status];

  return (
    <span
      className="slb-node-status"
      data-status={status}
      data-icon-only={iconOnly}
      aria-label={label}
      title={label}
    >
      <Icon
        size={iconOnly ? 17 : 12}
        strokeWidth={1.8}
        color={presentation.color}
        aria-hidden="true"
      />

      {!iconOnly && <span className="slb-node-status-label">{label}</span>}
    </span>
  );
}
