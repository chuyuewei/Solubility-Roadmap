import {
  ArrowUpRight,
  ChevronRight,
  Circle,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { statusLabels } from "@/lib/progress";

import type { RoadmapItem } from "@/types/roadmap";

interface Props {
  item: RoadmapItem;
  allItems: RoadmapItem[];
  onClose: () => void;
  onNavigate: (item: RoadmapItem) => void;
}

export function Inspector({
  item,
  allItems,
  onClose,
  onNavigate,
}: Props) {
  return (
    <aside className="inspector">
      <div className="inspector-header">
        <span className="section-label">
          Node details
        </span>

        <Button
          size="icon"
          variant="ghost"
          onClick={onClose}
          aria-label="Close details"
        >
          <X size={16} />
        </Button>
      </div>

      <div className="inspector-scroll">
        <div className="inspector-section">
          <div className="technical-text">
            {item.id}
          </div>

          <h2 className="mt-2 text-[21px] font-semibold tracking-tight">
            {item.title}
          </h2>

          <div className="mt-5 space-y-3">
            <div className="property-row">
              <span>Status</span>

              <span className="flex items-center gap-2">
                <span
                  className="node-status-dot"
                  data-status={item.status}
                />

                {statusLabels[item.status]}
              </span>
            </div>

            <div className="property-row">
              <span>Type</span>

              <span className="capitalize">
                {item.type}
              </span>
            </div>

            {item.version && (
              <div className="property-row">
                <span>Version</span>

                <span className="font-mono">
                  {item.version}
                </span>
              </div>
            )}

            {item.priority && (
              <div className="property-row">
                <span>Priority</span>

                <span>{item.priority}</span>
              </div>
            )}
          </div>
        </div>

        <div className="inspector-section">
          <h3>Description</h3>

          <p className="description-text" lang="zh-CN">
            {item.description}
          </p>
        </div>

        {!!item.children?.length && (
          <div className="inspector-section">
            <h3>Development items</h3>

            {item.children.map((child) => (
              <button
                key={child.id}
                className="related-item"
                onClick={() => onNavigate(child)}
              >
                <Circle size={11} />

                <span className="flex-1 text-left">
                  {child.title}
                </span>

                <ChevronRight size={13} />
              </button>
            ))}
          </div>
        )}

        {!!item.dependencies?.length && (
          <div className="inspector-section">
            <h3>Dependencies</h3>

            {item.dependencies.map((id) => {
              const target = allItems.find(
                (entry) => entry.id === id,
              );

              if (!target) return null;

              return (
                <button
                  key={id}
                  className="related-item"
                  onClick={() => onNavigate(target)}
                >
                  <span>{target.title}</span>
                  <ArrowUpRight size={13} />
                </button>
              );
            })}
          </div>
        )}

        {!!item.requirements?.length && (
          <div className="inspector-section">
            <h3>Requirements</h3>

            <ul className="requirement-list">
              {item.requirements.map((requirement) => (
                <li key={requirement}>
                  {requirement}
                </li>
              ))}
            </ul>
          </div>
        )}

        {!!item.keywords?.length && (
          <div className="inspector-section">
            <h3>Search keywords</h3>

            <div className="flex flex-wrap gap-2">
              {item.keywords.map((keyword) => (
                <a
                  key={keyword}
                  className="keyword"
                  href={
                    "https://www.google.com/search?q=" +
                    encodeURIComponent(keyword)
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  {keyword}
                </a>
              ))}
            </div>
          </div>
        )}

        {!!item.resources?.length && (
          <div className="inspector-section">
            <h3>Resources</h3>

            {item.resources.map((resource) => (
              <a
                key={resource.url}
                href={resource.url}
                target="_blank"
                rel="noreferrer"
                className="related-item"
              >
                <span>{resource.title}</span>
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
