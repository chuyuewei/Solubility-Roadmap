import { useEffect, useRef } from "react";
import { Check, ChevronDown, Flag, GitBranch, Info, Workflow } from "lucide-react";
import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";


import { projectConfig } from "@/config/project";

import { stages } from "@/data/roadmap";

import { milestones } from "@/data/milestones";

import { usePreference } from "@/hooks/usePreference";

import { formatProgressPercent, getProgress, statusLabels } from "@/lib/progress";
import { projectProgress } from "@/lib/roadmap-progress";
import { milestoneProgressById } from "@/lib/roadmap-progress";

import type { RoadmapItem } from "@/types/roadmap";

interface SidebarProps {
  active: string;

  onSelect: (item: RoadmapItem) => void;

  onRoadmapRoot: () => void;

  onProjectOverview: () => void;
  projectOverviewOpen: boolean;
}

interface NavigationGroupProps {
  title: string;

  count: number;

  storageKey: string;
  revealKey?: string | null;

  children: ReactNode;
}

function NavigationGroup({
  title,
  count,
  storageKey,
  revealKey,
  children,
}: NavigationGroupProps) {
  const [open, setOpen] = usePreference(storageKey, true);
  useEffect(() => { if (revealKey) setOpen(true); }, [revealKey, setOpen]);

  return (
    <section className="slb-navigation-group">
      <button
        type="button"
        className="slb-group-trigger"
        onClick={() => {
          setOpen((previous) => !previous);
        }}
        aria-expanded={open}
        aria-controls={`nav-group-${storageKey}`}
      >
        <span>{title}</span>

        <span className="slb-group-count">{count}</span>

        <ChevronDown
          size={13}
          strokeWidth={1.7}
          className={open ? "slb-group-chevron" : "slb-group-chevron is-closed"}
        />
      </button>

      <div id={`nav-group-${storageKey}`} className="slb-group-content" hidden={!open}>{children}</div>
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
    <Tooltip>
      <TooltipTrigger asChild>
      <button
        type="button"
        className="slb-navigation-item"
        data-active={active}
        data-current={current}
        data-nav-id={stage.id}
        aria-current={active ? "location" : undefined}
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

        {current && <span className="slb-current-indicator" title="Current development stage" aria-hidden="true" />}

        {!current && !completed && progress.completed > 0 && (
          <span className="slb-navigation-progress">
{formatProgressPercent(progress.total ? progress.completed / progress.total : null,0)}%
          </span>
        )}
      </button>
      </TooltipTrigger>
      <TooltipContent side="right" className="slb-sidebar-detail-tooltip">
        <strong>{stage.title}</strong><span>Stage {number} · {statusLabels[stage.status]}{current ? " · Current development stage" : ""}</span>
        {progress.total > 0 ? <><span>{progress.completed} / {progress.total} tasks · {formatProgressPercent(progress.completed / progress.total,0)}%</span><span className="slb-tooltip-progress"><i style={{ width: `${progress.total ? progress.completed / progress.total * 100 : 0}%` }}/></span></> : <span>No tasks configured</span>}
        {stage.version && <span>Target version <b>{stage.version}</b></span>}
        <small>Click to locate stage</small>
      </TooltipContent>
    </Tooltip>
  );
}

export function Sidebar({ active, onSelect, onRoadmapRoot, onProjectOverview, projectOverviewOpen }: SidebarProps) {
  const progress = { total: projectProgress.total, completed: projectProgress.completed, percentage: projectProgress.completionRatio === null ? 0 : Math.floor(projectProgress.completionRatio * 100) };
  const scrollRef = useRef<HTMLElement>(null);
  const currentStage = stages.find(stage => stage.id === projectConfig.currentStageId);
  useEffect(() => {
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => { secondFrame = requestAnimationFrame(() => {
      const target = [...(scrollRef.current?.querySelectorAll<HTMLElement>("[data-nav-id]") ?? [])].find(element => element.dataset.navId === active);
      target?.scrollIntoView({ block: "nearest" });
    }); });
    return () => { cancelAnimationFrame(firstFrame); cancelAnimationFrame(secondFrame); };
  }, [active]);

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

          <span>Current stage</span>
          <strong>{currentStage?.title ?? "Not configured"}</strong>
        </div>

        <div className="slb-progress-section">
          <div className="slb-progress-heading">
            <span>Overall progress</span>
            <span className="slb-progress-value">{progress.total ? `${formatProgressPercent(projectProgress.completionRatio,0)}%` : "—"}</span>
          </div>
          {progress.total > 0 && <div className="slb-progress-track" role="progressbar" aria-label="Development deliverable progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={projectProgress.percentage ?? 0}><div className="slb-progress-fill" style={{ width: `${progress.total ? progress.completed / progress.total * 100 : 0}%` }} /></div>}
          <div className="slb-progress-caption">{progress.total ? <><span>{progress.completed}</span><span className="slb-progress-slash">/</span><span>{progress.total}</span><span>tasks completed</span></> : <span>No tasks configured</span>}</div>
        </div>
      </div>

      {/* Navigation */}

      <nav className="slb-sidebar-scroll" ref={scrollRef}>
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
            data-active={projectOverviewOpen}
            aria-current={projectOverviewOpen ? "page" : undefined}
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
          revealKey={stages.some(stage => stage.id === active) ? active : null}
        >
          {stages.map((stage, index) => (
            <StageLink
              key={stage.id}
              stage={stage}
              index={index}
              active={active === stage.id}
              onSelect={() => onSelect(stage)}
            />
          ))}
        </NavigationGroup>

        <NavigationGroup
          title="Milestones"
          count={milestones.length}
          storageKey="navigation-milestones"
          revealKey={milestones.some(milestone => milestone.id === active) ? active : null}
        >
          {milestones.map((milestone) => {
            const completed = milestone.status === "completed";
            const scopeProgress = milestoneProgressById.get(milestone.id)!;

            return (
              <Tooltip key={milestone.id}>
                <TooltipTrigger asChild>
                <button
                  type="button"
                  className="slb-navigation-item"
                  data-active={active === milestone.id}
                  data-nav-id={milestone.id}
                  aria-current={active === milestone.id ? "location" : undefined}
                  onClick={() => onSelect(milestone)}
                >
                  <Flag
                    size={13}
                    strokeWidth={1.6}
                    className={completed ? "text-success" : "text-muted-foreground"}
                  />

                  <span className="slb-navigation-title">{milestone.title}</span>
                  {milestone.version && <span className="slb-milestone-version">{milestone.version}</span>}
                </button>
                </TooltipTrigger>
                <TooltipContent side="right" className="slb-sidebar-detail-tooltip">
                  <strong>{milestone.title}</strong>
                  <span>{statusLabels[milestone.status]}</span>
                  {milestone.version && <span>Target version <b>{milestone.version}</b></span>}
                  {!scopeProgress.configured ? <span>Scope not configured</span> : scopeProgress.summary.total ? <><span>{scopeProgress.summary.completed} / {scopeProgress.summary.total} unique scope tasks · {formatProgressPercent(scopeProgress.summary.completionRatio,0)}%</span><span className="slb-tooltip-progress"><i style={{ width: `${scopeProgress.summary.percentage}%` }}/></span>{scopeProgress.unresolvedIds.length > 0 && <span>{scopeProgress.unresolvedIds.length} unresolved scope reference(s) · incomplete scope configuration</span>}</> : <span>Configured scope has no applicable tasks</span>}
                </TooltipContent>
              </Tooltip>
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
