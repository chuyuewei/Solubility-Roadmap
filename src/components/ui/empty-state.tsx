import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function EmptyState({ icon: Icon, title, description, action }: { icon?: LucideIcon; title: string; description?: string; action?: ReactNode }) {
  return <div className="ui-empty">
    {Icon && <span className="ui-empty-icon"><Icon size={16} strokeWidth={1.7} aria-hidden="true" /></span>}
    <strong className="ui-empty-title">{title}</strong>
    {description && <p className="ui-empty-description">{description}</p>}
    {action}
  </div>;
}
