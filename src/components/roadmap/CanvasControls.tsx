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

import { projectConfig } from "@/config/project";

interface CanvasControlsProps {
  grid: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  minimap: boolean;
  dependencies: boolean;
  stagesOnly: boolean;

  expandedCount: number;
  expandableCount: number;

  onToggleGrid: () => void;
  onToggleMinimap: () => void;
  onToggleDependencies: () => void;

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

export function CanvasControls({
  grid,
  minimap,
  dependencies,
  stagesOnly,
  expandedCount,
  expandableCount,
  onToggleGrid,
  onToggleMinimap,
  onToggleDependencies,
  onExpandAll,
  onCollapseAll,
  onToggleStagesOnly,
  onCurrentStage,
  onFitView,
  onZoomIn,
  onZoomOut,
  onZoomReset,
}: CanvasControlsProps) {
  return (
    <>
      <div className="slb-canvas-top">
        <div className="slb-canvas-heading">
          <div className="slb-canvas-title">
            <GitBranch size={15} strokeWidth={1.7} />

            <span>Master Roadmap</span>
          </div>

          <div className="slb-canvas-subtitle">
            {stagesOnly ? "Main stages only" : "Development overview"}
          </div>
        </div>

        <div className="slb-canvas-actions">
          <div className="slb-canvas-group">
            <CanvasButton
              label="Focus current stage"
              icon={Crosshair}
              onClick={onCurrentStage}
            />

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

            <CanvasButton
              label="Show main stages only"
              icon={Layers3}
              active={stagesOnly}
              onClick={onToggleStagesOnly}
            />
          </div>

          <div className="slb-canvas-group">
            <CanvasButton
              label="Toggle grid"
              icon={Grid3X3}
              active={grid}
              onClick={onToggleGrid}
            />

            <CanvasButton
              label="Highlight dependencies"
              icon={Link2}
              active={dependencies}
              onClick={onToggleDependencies}
            />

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
