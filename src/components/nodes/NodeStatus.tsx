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

    color: "#858692",
  },

  in_progress: {
    icon: CirclePlay,

    color: "#83a8ff",
  },

  review: {
    icon: CircleDashed,

    color: "#e7bd72",
  },

  testing: {
    icon: FlaskConical,

    color: "#b99af0",
  },

  completed: {
    icon: CircleCheck,

    color: "#71cda0",
  },

  blocked: {
    icon: Ban,

    color: "#eb8787",
  },

  on_hold: {
    icon: CirclePause,

    color: "#e2a16f",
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
