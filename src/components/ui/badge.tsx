import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("ui-badge", {
  variants: {
    variant: {
      default: "ui-badge-default",
      secondary: "ui-badge-secondary",
      outline: "ui-badge-outline",
      success: "ui-badge-success",
      warning: "ui-badge-warning",
      destructive: "ui-badge-destructive",
      asset: "ui-badge-asset",
      system: "ui-badge-system",
      milestone: "ui-badge-milestone",
    },
  },
  defaultVariants: { variant: "default" },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}
export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

const statusVariants = {
  not_started: "outline",
  in_progress: "default",
  review: "system",
  testing: "warning",
  completed: "success",
  blocked: "destructive",
  on_hold: "secondary",
} as const;
const statusLabels = {
  not_started: "Not Started",
  in_progress: "In Progress",
  review: "Under Review",
  testing: "Testing",
  completed: "Completed",
  blocked: "Blocked",
  on_hold: "On Hold",
} as const;
export type StatusKey = keyof typeof statusLabels;
export function StatusBadge({ status }: { status: StatusKey }) {
  return <Badge variant={statusVariants[status]} className={`ui-status-badge ui-status-${status}`}><span aria-hidden="true" className="ui-status-dot" />{statusLabels[status]}</Badge>;
}
export function PriorityBadge({ priority }: { priority: "P0" | "P1" | "P2" | "P3" }) {
  return <Badge variant={priority === "P0" ? "destructive" : priority === "P1" ? "warning" : "secondary"} className={`ui-priority-${priority.toLowerCase()}`}>{priority}</Badge>;
}
