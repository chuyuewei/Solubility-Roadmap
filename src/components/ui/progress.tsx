import * as React from "react";
import { cn } from "@/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  label?: string;
  indicatorClassName?: string;
}
export function Progress({ value, label = "Progress", className, indicatorClassName, ...props }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={clamped} className={cn("ui-progress", className)} {...props}>
    <div className={cn("ui-progress-indicator", indicatorClassName)} style={{ width: `${clamped}%` }} />
  </div>;
}
