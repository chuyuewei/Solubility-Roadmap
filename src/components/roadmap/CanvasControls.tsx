import { useEffect, useRef, useState } from "react";
import { useViewport } from "@xyflow/react";

import {
  Crosshair,
  Expand,
  GitBranch,
  Grid3X3,
  Layers3,
  Link2,
  Map as MapIcon,
  Minus,
  Plus,
  UnfoldVertical,
  FoldVertical,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { Hint } from "@/components/ui/tooltip";
import type { RoadmapItem } from "@/types/roadmap";
import type { ExpansionPreset } from "@/lib/structural-navigation";
import { DEFAULT_CONNECTION_SETTINGS, type ConnectionSettings, type RelationshipType } from "@/lib/relationship-index";

import { projectConfig } from "@/config/project";

interface CanvasControlsProps {
  grid: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  focusTrail: RoadmapItem[];
  focusProgress: { completed: number; total: number; percentage: number } | null;
  expansionPreset: ExpansionPreset;
  focusActive: boolean;
  suspendedFocusTitle: string | null;
  currentItem: RoadmapItem | null;
  onExitFocus: () => void;
  onReturnFocus: () => void;
  onFocusAncestor: (item: RoadmapItem) => void;
  onFocusCurrent: () => void;
  onExpansionPreset: (preset: ExpansionPreset) => void;
  minimap: boolean;
  connectionSettings: ConnectionSettings;
  onConnectionSettingsChange: (settings: ConnectionSettings | ((previous: ConnectionSettings) => ConnectionSettings)) => void;
  stagesOnly: boolean;

  expandedCount: number;
  expandableCount: number;

  onToggleGrid: () => void;
  onToggleMinimap: () => void;

  onExpandAll: () => void;
  onCollapseAll: () => void;
  onToggleStagesOnly: () => void;

  onCurrentStage: () => void;
  onFitView: () => void;
}

interface CanvasButtonProps {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

function CanvasButton({
  label,
  icon: Icon,
  active = false,
  disabled = false,
  onClick,
}: CanvasButtonProps) {
  return (
    <Hint label={label} side="bottom">
      <button
        type="button"
        className="slb-canvas-button"
        aria-label={label}
        data-active={active}
        disabled={disabled}
        onClick={onClick}
      >
        <Icon size={16} strokeWidth={1.7} />
      </button>
    </Hint>
  );
}

function ZoomControls({ onFitView, onZoomIn, onZoomOut, onZoomReset }: { onFitView: () => void; onZoomIn: () => void; onZoomOut: () => void; onZoomReset: () => void }) {
  const { zoom } = useViewport();
  const safeZoom = Number.isFinite(zoom) && zoom > 0 ? zoom : projectConfig.roadmap.defaultZoom;
  const percentage = Math.round(safeZoom * 100);

  return (
    <div className="slb-canvas-bottom">
      <div className="slb-canvas-group">
        <Hint label="Zoom out" side="top">
          <button
            type="button"
            className="slb-canvas-button"
            aria-label="Zoom out"
            disabled={safeZoom <= projectConfig.roadmap.minZoom + 0.001}
            onClick={onZoomOut}
          >
            <Minus size={15} />
          </button>
        </Hint>

        <Hint label="Reset zoom to 100%" side="top">
          <button
            type="button"
            className="slb-zoom-percentage"
            onClick={onZoomReset}
          >
            {percentage < 1 ? "<1%" : `${percentage}%`}
          </button>
        </Hint>

        <Hint label="Zoom in" side="top">
          <button
            type="button"
            className="slb-canvas-button"
            aria-label="Zoom in"
            disabled={safeZoom >= projectConfig.roadmap.maxZoom - 0.001}
            onClick={onZoomIn}
          >
            <Plus size={15} />
          </button>
        </Hint>
      </div>

      <div className="slb-canvas-group">
        <Hint label="Fit roadmap to view" side="top">
          <button
            type="button"
            className="slb-canvas-button"
            aria-label="Fit roadmap to view"
            onClick={onFitView}
          >
            <Expand size={15} strokeWidth={1.8} />
          </button>
        </Hint>
      </div>
    </div>
  );
}

const RELATION_OPTIONS: Array<[RelationshipType, string]> = [["required", "Required Dependencies"], ["recommended", "Recommended Dependencies"], ["asset", "Asset References"], ["integration", "Integrations"], ["related", "Related Nodes"], ["milestoneScope", "Milestone Scope"], ["replacement", "Asset Replacements"]];

function ConnectionsMenu({ settings, onChange }: { settings: ConnectionSettings; onChange: CanvasControlsProps["onConnectionSettingsChange"] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("pointerdown", onPointer, true); window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("pointerdown", onPointer, true); window.removeEventListener("keydown", onKey); };
  }, [open]);
  const patch = (value: Partial<ConnectionSettings>) => onChange(previous => ({ ...previous, ...value }));
  const toggleType = (type: RelationshipType) => patch({ enabledTypes: settings.enabledTypes.includes(type) ? settings.enabledTypes.filter(value => value !== type) : [...settings.enabledTypes, type] });
  return <div className="slb-connections-menu" ref={root}>
    <button type="button" className="slb-canvas-button" aria-label="Connections" aria-expanded={open} onClick={() => setOpen(value => !value)}><Link2 size={16}/></button>
    {open && <section className="slb-connections-popover" role="dialog" aria-label="Connections" onPointerDown={event => event.stopPropagation()}>
      <header>Connections</header>
      <strong>Structure</strong>
      <label><input type="checkbox" checked={settings.structural} onChange={event => patch({ structural: event.target.checked })}/> Structural Connections</label>
      <label><input type="checkbox" checked={settings.selectedPath} onChange={event => patch({ selectedPath: event.target.checked })}/> Selected Path</label>
      <strong>Relationships</strong>
      {RELATION_OPTIONS.map(([type, label]) => <label key={type}><input type="checkbox" checked={settings.enabledTypes.includes(type)} onChange={() => toggleType(type)}/> {label}</label>)}
      <strong>Visibility</strong>
      {([["selected", "Selected Node"], ["branch", "Current Branch"], ["all", "All Visible Nodes"]] as const).map(([value, label]) => <label key={value}><input type="radio" name="connection-scope" checked={settings.visibility === value} onChange={() => patch({ visibility: value })}/> {label}</label>)}
      <button type="button" className="slb-connections-reset" onClick={() => onChange(DEFAULT_CONNECTION_SETTINGS)}>Reset to Default</button>
    </section>}
  </div>;
}

export function CanvasControls({ 
  grid,
  minimap,
  connectionSettings,
  onConnectionSettingsChange,
  stagesOnly,
  expandedCount,
  expandableCount,
  onToggleGrid,
  onToggleMinimap,
  onExpandAll,
  onCollapseAll,
  onToggleStagesOnly,
  onCurrentStage,
  onFitView,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  focusTrail,
  focusProgress,
  expansionPreset,
  focusActive,
  suspendedFocusTitle,
  currentItem,
  onExitFocus,
  onReturnFocus,
  onFocusAncestor,
  onFocusCurrent,
  onExpansionPreset,
}: CanvasControlsProps) {
  return (
    <>
      <div className="slb-canvas-top">
        <div className="slb-canvas-heading">
          {focusActive ? (
            <nav className="slb-focus-breadcrumb" aria-label="Roadmap location">
              <button type="button" onClick={onExitFocus} aria-label="Back to Master Roadmap">Master Roadmap</button>
              {focusTrail.length > 3 && <><span aria-hidden="true">/</span><span className="slb-breadcrumb-ellipsis" title={focusTrail.slice(0, -2).map((item) => item.title).join(" / ")}>…</span></>}
              {(focusTrail.length > 3 ? focusTrail.slice(-2) : focusTrail).map((item, index, visible) => (
                <span className="slb-breadcrumb-part" key={item.id}>
                  <span aria-hidden="true">/</span>
                  {index === visible.length - 1 ? <strong aria-current="page">{item.title}</strong> : <button type="button" onClick={() => onFocusAncestor(item)} title={`Focus ${item.title}`}>{item.title}</button>}
                </span>
              ))}
            </nav>
          ) : (
            <div className="slb-canvas-title"><GitBranch size={15} strokeWidth={1.7} /><span>Master Roadmap</span></div>
          )}
          <div className="slb-canvas-subtitle">
            {focusActive && focusProgress
              ? `${focusProgress.completed} / ${focusProgress.total} Tasks Completed · ${focusProgress.percentage}% local branch progress`
              : stagesOnly ? "Main stages only" : "Development overview"}
          </div>
          {suspendedFocusTitle && !focusActive && <button type="button" className="slb-return-focus" onClick={onReturnFocus}>Return to {suspendedFocusTitle}</button>}
        </div>

        <div className="slb-canvas-actions">
          <label className="slb-view-depth-control">
            <span>View depth</span>
            <select aria-label="Roadmap view depth" value={expansionPreset === "custom" ? "custom" : String(expansionPreset)} onChange={(event) => {
              const value = event.currentTarget.value;
              onExpansionPreset(value === "stages" ? "stages" : value === "collapse" ? "collapse" : value === "all" ? "all" : value === "custom" ? "custom" : Number(value) as ExpansionPreset);
            }}>
              {focusActive ? <option value="0">Level 0</option> : <><option value="stages">Stages Only</option><option value="collapse">Collapse All</option></>}
              {[1, 2, 3, 4].map((level) => <option value={String(level)} key={level}>Level {level}</option>)}
              <option value="all">Expand All</option>
              {expansionPreset === "custom" && <option value="custom" disabled>Custom</option>}
            </select>
          </label>
          <div className="slb-canvas-group">
            <CanvasButton
              label="Focus current stage"
              icon={Crosshair}
              onClick={onCurrentStage}
            />
            {currentItem?.children?.length && (!focusActive || focusTrail.at(-1)?.id !== currentItem.id) ? <CanvasButton label={`Focus branch: ${currentItem.title}`} icon={GitBranch} onClick={onFocusCurrent} /> : null}

            <div className="slb-canvas-divider" />

            <CanvasButton
              label="Expand all nodes"
              icon={UnfoldVertical}
              disabled={!stagesOnly && expandedCount >= expandableCount}
              onClick={onExpandAll}
            />

            <CanvasButton
              label="Collapse all nodes"
              icon={FoldVertical}
              disabled={!stagesOnly && expandedCount === 0}
              onClick={onCollapseAll}
            />

            {!focusActive && <CanvasButton
              label="Show main stages only"
              icon={Layers3}
              active={stagesOnly}
              onClick={onToggleStagesOnly}
            />}
          </div>

          <div className="slb-canvas-group">
            <CanvasButton
              label="Toggle grid"
              icon={Grid3X3}
              active={grid}
              onClick={onToggleGrid}
            />

            <ConnectionsMenu settings={connectionSettings} onChange={onConnectionSettingsChange} />

            <CanvasButton
              label="Toggle minimap"
              icon={MapIcon}
              active={minimap}
              onClick={onToggleMinimap}
            />
          </div>
        </div>
      </div>

      <ZoomControls onFitView={onFitView} onZoomIn={onZoomIn} onZoomOut={onZoomOut} onZoomReset={onZoomReset} />
    </>
  );
}
