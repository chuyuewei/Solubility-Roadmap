import { Check, ChevronDown, Flag, GitBranch, Info, Workflow } from "lucide-react";

import type { ReactNode } from "react";

import { Hint } from "@/components/ui/tooltip";

import { projectConfig } from "@/config/project";

import { stages } from "@/data/roadmap";

import { milestones } from "@/data/milestones";

import { usePreference } from "@/hooks/usePreference";

import { getProgress } from "@/lib/progress";

import type { RoadmapItem } from "@/types/roadmap";

interface SidebarProps {
  active: string;

  onSelect: (item: RoadmapItem) => void;

  onRoadmapRoot: () => void;

  onProjectOverview: () => void;
}

interface NavigationGroupProps {
  title: string;

  count: number;

  storageKey: string;

  children: ReactNode;
}

function NavigationGroup({
  title,
  count,
  storageKey,
  children,
}: NavigationGroupProps) {
  const [open, setOpen] = usePreference(storageKey, true);

  return (
    <section className="slb-navigation-group">
      <button
        type="button"
        className="slb-group-trigger"
        onClick={() => {
          setOpen((previous) => !previous);
        }}
        aria-expanded={open}
      >
        <span>{title}</span>

        <span className="slb-group-count">{count}</span>

        <ChevronDown
          size={13}
          strokeWidth={1.7}
          className={open ? "slb-group-chevron" : "slb-group-chevron is-closed"}
        />
      </button>

      {open && <div className="slb-group-content">{children}</div>}
    </section>
  );
}

interface StageLinkProps {
  stage: RoadmapItem;

  index: number;

  active: boolean;

  onSelect: () => void;
}

function StageLink({ stage, index, active, onSelect }: StageLinkProps) {
  const progress = getProgress(stage.children ?? []);

  const current = stage.id === projectConfig.currentStageId;

  const completed = progress.total > 0 && progress.percentage === 100;

  const number = String(index + 1).padStart(2, "0");

  return (
    <Hint
      side="right"
      label={`${stage.title} · ` + `${progress.completed}/${progress.total}`}
    >
      <button
        type="button"
        className="slb-navigation-item"
        data-active={active}
        data-current={current}
        aria-current={active ? "page" : undefined}
        onClick={onSelect}
      >
        <span className="slb-stage-number">
          {completed ? (
            <Check size={13} strokeWidth={2} className="text-success" />
          ) : (
            number
          )}
        </span>

        <span className="slb-navigation-title">{stage.title}</span>

        {current && !completed && (
          <span
            className="slb-current-indicator"
            aria-label="Current development stage"
          />
        )}

        {!current && !completed && progress.percentage > 0 && (
          <span className="slb-navigation-progress">
            {progress.percentage}%
          </span>
        )}
      </button>
    </Hint>
  );
}

export function Sidebar({ active, onSelect, onRoadmapRoot, onProjectOverview }: SidebarProps) {
  const progress = getProgress(stages);

  const activeStage = stages.find((stage) => {
    return (
      stage.id === active ||
      stage.children?.some((child) => child.id === active)
    );
  });

  return (
    <aside className="slb-sidebar" aria-label="Roadmap navigation">
      {/* Project overview */}

      <div className="slb-project-overview">
        <div className="slb-project-heading">
          <span className="slb-label">Project</span>

          <span className="slb-project-tag">{projectConfig.platform.toUpperCase()}</span>
        </div>

        <div className="slb-project-name">{projectConfig.name}</div>

        <div className="slb-project-status">
          <span className="slb-stage-status-dot" />

          {projectConfig.gameStatus}
        </div>

        <div className="slb-progress-section">
          <div className="slb-progress-heading">
            <span>Overall progress</span>

            <span className="slb-progress-value">{progress.percentage}%</span>
          </div>

          <div
            className="slb-progress-track"
            role="progressbar"
            aria-label="Development progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percentage}
          >
            <div
              className="slb-progress-fill"
              style={{
                width: `${progress.percentage}%`,
              }}
            />
          </div>

          <div className="slb-progress-caption">
            <span>{progress.completed}</span>

            <span className="slb-progress-slash">/</span>

            <span>{progress.total}</span>

            <span>tasks completed</span>
          </div>
        </div>
      </div>

      {/* Navigation */}

      <nav className="slb-sidebar-scroll">
        <section className="slb-navigation-group slb-general-group">
          <div className="slb-group-heading">General</div>
          <button
            type="button"
            className="slb-navigation-item slb-overview-link"
            data-active={active === "ROOT"}
            aria-current={active === "ROOT" ? "page" : undefined}
            onClick={onRoadmapRoot}
          >
            <Workflow size={15} strokeWidth={1.7} />
            <span className="slb-navigation-title">Master Roadmap</span>
          </button>
          <button
            type="button"
            className="slb-navigation-item"
            onClick={onProjectOverview}
          >
            <Info size={15} strokeWidth={1.7} />
            <span className="slb-navigation-title">Project Overview</span>
          </button>
        </section>

        <NavigationGroup
          title="Development"
          count={stages.length}
          storageKey="navigation-development"
        >
          {stages.map((stage, index) => (
            <StageLink
              key={stage.id}
              stage={stage}
              index={index}
              active={activeStage?.id === stage.id}
              onSelect={() => onSelect(stage)}
            />
          ))}
        </NavigationGroup>

        <NavigationGroup
          title="Milestones"
          count={milestones.length}
          storageKey="navigation-milestones"
        >
          {milestones.map((milestone) => {
            const completed = milestone.status === "completed";

            return (
              <Hint
                key={milestone.id}
                side="right"
                label={`${milestone.title} · ` + `${milestone.version ?? ""}`}
              >
                <button
                  type="button"
                  className="slb-navigation-item"
                  data-active={active === milestone.id}
                  onClick={() => onSelect(milestone)}
                >
                  <Flag
                    size={13}
                    strokeWidth={1.6}
                    className={completed ? "text-success" : "text-muted-foreground"}
                  />

                  <span className="slb-navigation-title">
                    {milestone.title}
                  </span>
                </button>
              </Hint>
            );
          })}
        </NavigationGroup>
      </nav>

      {/* Footer */}

      <div className="slb-sidebar-footer">
        <div className="slb-version">
          <GitBranch size={13} strokeWidth={1.7} />

          <span>{projectConfig.gameVersion}</span>
        </div>

        <span className="slb-internal-label">Internal Development</span>
      </div>
    </aside>
  );
}
