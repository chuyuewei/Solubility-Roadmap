interface NodeProgressProps {
  completed: number;
  total: number;
  percentage: number;
  label: string;
  color?: string;
  compact?: boolean;
}

/** Compact, accessible progress bar for derived roadmap task statistics. */
export function NodeProgress({ completed, total, percentage, label, color, compact = false }: NodeProgressProps) {
  const value = Math.max(0, Math.min(100, percentage));
  return (
    <div
      className={`slb-node-progress${compact ? " is-compact" : ""}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      data-completed={completed}
      data-total={total}
    >
      <div className="slb-node-progress-track">
        <span style={{ width: `${value}%`, ...(color ? { backgroundColor: color } : {}) }} />
      </div>
    </div>
  );
}
