import {
  CircleCheck,
  FileText,
  Info,
  ListChecks,
  ListOrdered,
  Target,
} from "lucide-react";

import { InspectorSection } from "@/components/inspector/InspectorShared";

import type { RoadmapItem } from "@/types/roadmap";

interface InspectorOverviewProps {
  item: RoadmapItem;
}

interface TextListProps {
  items: string[];
}

function TextList({ items }: TextListProps) {
  return (
    <ul className="slb-ins-text-list" lang="zh-CN">
      {items.map((text, index) => (
        <li key={`${index}:${text}`}>
          <span className="slb-ins-list-dot" aria-hidden="true" />

          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

export function InspectorOverview({ item }: InspectorOverviewProps) {
  return (
    <div className="slb-ins-content">
      <InspectorSection title="Description" icon={FileText}>
        <p className="slb-ins-description" lang="zh-CN">
          {item.description}
        </p>
      </InspectorSection>

      {item.objectives && item.objectives.length > 0 && (
        <InspectorSection
          title="Objectives"
          icon={Target}
          count={item.objectives.length}
        >
          <TextList items={item.objectives} />
        </InspectorSection>
      )}

      {item.requirements && item.requirements.length > 0 && (
        <InspectorSection
          title="Requirements"
          icon={ListChecks}
          count={item.requirements.length}
        >
          <TextList items={item.requirements} />
        </InspectorSection>
      )}

      {item.implementation && item.implementation.length > 0 && (
        <InspectorSection
          title="Implementation"
          icon={ListOrdered}
          count={item.implementation.length}
        >
          <ol className="slb-ins-steps" lang="zh-CN">
            {item.implementation.map((step, index) => (
              <li key={`${index}:${step}`} className="slb-ins-step">
                <span className="slb-ins-step-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="slb-ins-step-text">{step}</span>
              </li>
            ))}
          </ol>
        </InspectorSection>
      )}

      {item.acceptanceCriteria && item.acceptanceCriteria.length > 0 && (
        <InspectorSection
          title="Acceptance Criteria"
          icon={CircleCheck}
          count={item.acceptanceCriteria.length}
        >
          <ul className="slb-ins-criteria" lang="zh-CN">
            {item.acceptanceCriteria.map((criterion, index) => (
              <li key={`${index}:${criterion}`}>
                <span className="slb-ins-criterion-mark" aria-hidden="true" />

                <span>{criterion}</span>
              </li>
            ))}
          </ul>
        </InspectorSection>
      )}

      {item.notes && item.notes.length > 0 && (
        <InspectorSection title="Notes" icon={Info}>
          <div className="slb-ins-notes">
            {item.notes.map((note, index) => (
              <p key={`${index}:${note}`} lang="zh-CN">
                {note}
              </p>
            ))}
          </div>
        </InspectorSection>
      )}
    </div>
  );
}
