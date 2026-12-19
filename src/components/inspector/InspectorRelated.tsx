import { AlertCircle, GitFork, GitMerge, Link2 } from "lucide-react";

import {
  getDependencyIds,
  getDependentIds,
  getRoadmapItem,
} from "@/lib/roadmap-index";

import { getNodeStatistics } from "@/lib/node-presentation";

import {
  InspectorEmpty,
  InspectorItemLink,
  InspectorSection,
} from "@/components/inspector/InspectorShared";

import type { RoadmapItem } from "@/types/roadmap";

interface InspectorRelatedProps {
  item: RoadmapItem;

  onNavigate: (item: RoadmapItem) => void;
}

function resolveItems(ids: string[]): RoadmapItem[] {
  return ids
    .map((id) => getRoadmapItem(id))
    .filter((item): item is RoadmapItem => item !== undefined);
}

export function InspectorRelated({
  item,

  onNavigate,
}: InspectorRelatedProps) {
  const dependencies = resolveItems(getDependencyIds(item.id));

  const dependents = resolveItems(getDependentIds(item.id));

  const remainingDependencies = dependencies.filter(
    (dependency) => !getNodeStatistics(dependency).isComplete,
  );

  const invalidDependencies = [
    ...new Set(
      (item.dependencies ?? []).filter(
        (id) => id === item.id || !getRoadmapItem(id),
      ),
    ),
  ];

  if (
    !dependencies.length &&
    !dependents.length &&
    !invalidDependencies.length
  ) {
    return (
      <InspectorEmpty
        icon={Link2}
        title="No relationships"
        description="This node has no configured prerequisite or dependent nodes."
      />
    );
  }

  return (
    <div className="slb-ins-content">
      {remainingDependencies.length > 0 && (
        <div className="slb-ins-warning">
          <AlertCircle size={16} strokeWidth={1.7} />

          <div>
            <strong>Incomplete prerequisites</strong>

            <p>
              {remainingDependencies.length}
              {" of "}
              {dependencies.length}
              {" prerequisites are not complete."}
            </p>
          </div>
        </div>
      )}

      {dependencies.length > 0 && (
        <InspectorSection
          title="Prerequisites"
          icon={GitMerge}
          count={dependencies.length}
        >
          <div className="slb-ins-item-list">
            {dependencies.map((dependency) => (
              <InspectorItemLink
                key={dependency.id}
                item={dependency}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </InspectorSection>
      )}

      {dependents.length > 0 && (
        <InspectorSection
          title="Dependent nodes"
          icon={GitFork}
          count={dependents.length}
        >
          <div className="slb-ins-item-list">
            {dependents.map((dependent) => (
              <InspectorItemLink
                key={dependent.id}
                item={dependent}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </InspectorSection>
      )}

      {invalidDependencies.length > 0 && (
        <InspectorSection
          title="Invalid references"
          icon={AlertCircle}
          count={invalidDependencies.length}
        >
          <div className="slb-ins-invalid-list">
            {invalidDependencies.map((id) => (
              <code key={id}>{id}</code>
            ))}
          </div>
        </InspectorSection>
      )}
    </div>
  );
}
