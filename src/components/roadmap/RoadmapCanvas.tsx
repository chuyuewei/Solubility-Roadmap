import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  Background,
  BackgroundVariant,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type Node,
  type NodeMouseHandler,
} from "@xyflow/react";

import { NodeDisplayModeContext, RoadmapNode, type DiagramNode } from "@/components/nodes/RoadmapNode";

import { RoadmapEdge } from "@/components/roadmap/RoadmapEdge";

import { CanvasControls } from "@/components/roadmap/CanvasControls";

import { RoadmapFilters } from "@/components/roadmap/RoadmapFilters";

import { buildLayout, decorateLayout, LAYOUT } from "@/lib/layout";
import { getNodeDisplayMode, type NodeDisplayMode } from "@/lib/node-presentation";

import { roadmapIndex } from "@/lib/roadmap-index";

import { projectConfig } from "@/config/project";

import type {
  FilterResult,
  RoadmapFilters as FilterValues,
} from "@/lib/roadmap-filters";

import type { RoadmapItem } from "@/types/roadmap";

const nodeTypes = {
  roadmap: RoadmapNode,
};

const edgeTypes = {
  roadmapEdge: RoadmapEdge,
};

interface RoadmapCanvasProps {
  expanded: Set<string>;

  active: string;

  focusId: string;

  focusKey: number;

  grid: boolean;

  minimap: boolean;

  dependencies: boolean;

  stagesOnly: boolean;

  filters: FilterValues;

  filterResult: FilterResult;

  filtersOpen: boolean;

  onFiltersOpen: (open: boolean) => void;

  onApplyFilters: (filters: FilterValues) => void;

  onToggle: (id: string) => void;

  onInspect: (item: RoadmapItem) => void;

  onGrid: () => void;

  onMinimap: () => void;

  onDependencies: () => void;

  onExpandAll: () => void;

  onCollapseAll: () => void;

  onStagesOnly: () => void;

  onCurrentStage: () => void;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useAnimatedLayout(target: DiagramNode[]) {
  const [rendered, setRendered] = useState(target);

  const previousRef = useRef(target);

  useEffect(() => {
    const previous = new Map(
      previousRef.current.map((node) => [node.id, node]),
    );

    const moved = target.some((node) => {
      const old = previous.get(node.id);

      return Boolean(
        old &&
        (old.position.x !== node.position.x ||
          old.position.y !== node.position.y),
      );
    });

    if (!moved || target.length > 160 || reducedMotion()) {
      previousRef.current = target;

      setRendered(target);

      return;
    }

    const start = performance.now();

    let frame = 0;

    function animate(time: number) {
      const progress = Math.min(
        1,

        Math.max(
          0,

          (time - start) / 260,
        ),
      );

      const eased = 1 - Math.pow(1 - progress, 3);

      const next = target.map((node) => {
        const old = previous.get(node.id);

        if (!old || progress === 1) {
          return node;
        }

        return {
          ...node,

          position: {
            x: old.position.x + (node.position.x - old.position.x) * eased,

            y: old.position.y + (node.position.y - old.position.y) * eased,
          },
        };
      });

      previousRef.current = next;

      setRendered(next);

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [target]);

  return rendered;
}

function minimapColor(node: Node) {
  const data = node.data as DiagramNode["data"];

  const item = data.item;

  if (!item) {
    return "var(--border-strong)";
  }

  if (data.active) {
    return "var(--accent)";
  }

  if (node.className?.includes("slb-filter-context")) {
    return "var(--border-strong)";
  }

  if (item.status === "completed") {
    return "var(--success)";
  }

  if (item.status === "blocked") {
    return "var(--destructive)";
  }

  if (item.status === "in_progress") {
    return "var(--accent)";
  }

  switch (item.type) {
    case "root":
      return "var(--foreground)";

    case "stage":
      return "var(--text-secondary)";

    case "milestone":
      return "var(--milestone)";

    case "asset":
      return "var(--asset)";

    default:
      return "var(--border-strong)";
  }
}

export function RoadmapCanvas({
  expanded,

  active,

  focusId,

  focusKey,

  grid,

  minimap,

  dependencies,

  stagesOnly,

  filters,

  filterResult,

  filtersOpen,

  onFiltersOpen,

  onApplyFilters,

  onToggle,

  onInspect,

  onGrid,

  onMinimap,

  onDependencies,

  onExpandAll,

  onCollapseAll,

  onStagesOnly,

  onCurrentStage,
}: RoadmapCanvasProps) {
  const {
    setCenter,

    fitBounds,

    zoomIn,

    zoomOut,

    viewportInitialized,
  } = useReactFlow();

  const lastFocusKey = useRef<number | null>(null);
  const [displayMode, setDisplayMode] = useState<NodeDisplayMode>(() => getNodeDisplayMode(projectConfig.roadmap.defaultZoom));
  const handleMoveEnd = useCallback((_: unknown, viewport: { zoom: number }) => {
    const next = getNodeDisplayMode(viewport.zoom);
    setDisplayMode((current) => current === next ? current : next);
  }, []);
  const handleNodeClick: NodeMouseHandler<DiagramNode> = useCallback((_, node) => {
    onInspect(node.data.item);
  }, [onInspect]);

  const layout = useMemo(
    () => buildLayout({
      expanded,
      stagesOnly,
      filter: filterResult,
    }),
    [expanded, stagesOnly, filterResult],
  );

  const decorated = useMemo(() => decorateLayout(layout, active, dependencies, onToggle), [layout, active, dependencies, onToggle]);
  const animatedNodes = useAnimatedLayout(decorated.nodes);

  const target = layout.positions.get(focusId);

  const handleFitView = useCallback(() => {
    if (!layout.nodes.length) {
      return;
    }

    void fitBounds(layout.bounds, {
      padding: 0.15,

      duration: reducedMotion() ? 0 : 400,
    });
  }, [fitBounds, layout.bounds]);

  useEffect(() => {
    function handleCanvasShortcut(event: KeyboardEvent) {
      if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target?.isContentEditable) return;
      const duration = reducedMotion() ? 0 : 180;
      if (event.key === "+" || event.key === "=") { event.preventDefault(); void zoomIn({ duration }); }
      else if (event.key === "-") { event.preventDefault(); void zoomOut({ duration }); }
      else if (event.key === "0") { event.preventDefault(); handleFitView(); }
    }
    window.addEventListener("keydown", handleCanvasShortcut);
    return () => window.removeEventListener("keydown", handleCanvasShortcut);
  }, [handleFitView, zoomIn, zoomOut]);

  useEffect(() => {
    if (!viewportInitialized || lastFocusKey.current === focusKey) {
      return;
    }

    if (!target && focusId !== "__FIT__") {
      return;
    }

    const frame = requestAnimationFrame(() => {
      lastFocusKey.current = focusKey;

      if (focusId === "__FIT__") {
        handleFitView();

        return;
      }

      if (!target) {
        return;
      }

      void setCenter(
        target.x + LAYOUT.nodeWidth / 2,

        target.y + (focusId === "ROOT" ? LAYOUT.nodeHeight + LAYOUT.mainGap + LAYOUT.nodeHeight / 2 : LAYOUT.nodeHeight / 2),

        {
          zoom: focusId === "ROOT" ? projectConfig.roadmap.defaultZoom : 0.95,

          duration: reducedMotion() ? 0 : 350,
        },
      );
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [
    viewportInitialized,

    focusId,

    focusKey,

    target,

    handleFitView,

    setCenter,
  ]);

  const expandableCount = filterResult.active
    ? filterResult.expandedIds.size
    : roadmapIndex.expandableIds.size;

  return (
    <section
      className="canvas-container slb-roadmap-canvas"
      aria-label="Development roadmap canvas"
    >
      <NodeDisplayModeContext.Provider value={displayMode}>
      <ReactFlow<DiagramNode>
        nodes={animatedNodes}
        edges={decorated.edges}
        onNodeClick={handleNodeClick}
        onMoveEnd={handleMoveEnd}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        edgesReconnectable={false}
        elementsSelectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        deleteKeyCode={null}
        selectionKeyCode={null}
        zoomOnDoubleClick={false}
        panOnDrag
        zoomOnScroll
        zoomOnPinch
        preventScrolling
        minZoom={0.005}
        maxZoom={projectConfig.roadmap.maxZoom}
        defaultViewport={{
          x: 0,

          y: 0,

          zoom: projectConfig.roadmap.defaultZoom,
        }}
        onlyRenderVisibleElements
        colorMode="dark"
        connectOnClick={false}
        attributionPosition="bottom-right"
      >
        {grid && (
          <Background
            id="solubility-grid"
            variant={BackgroundVariant.Dots}
            gap={24}
            size={1}
            color="var(--border-subtle)"
          />
        )}

        {minimap && (
          <MiniMap
            position="bottom-right"
            className="slb-minimap"
            pannable
            zoomable
            nodeColor={minimapColor}
            nodeBorderRadius={5}
            nodeStrokeWidth={0}
            maskColor="rgba(8, 8, 11, 0.64)"
            maskStrokeColor="var(--muted-foreground)"
            maskStrokeWidth={1.5}
            bgColor="var(--surface)"
            ariaLabel="Roadmap minimap"
          />
        )}
      </ReactFlow>
      </NodeDisplayModeContext.Provider>

      <CanvasControls
        grid={grid}
        minimap={minimap}
        dependencies={dependencies}
        stagesOnly={stagesOnly}
        expandedCount={expanded.size}
        expandableCount={expandableCount}
        onToggleGrid={onGrid}
        onToggleMinimap={onMinimap}
        onToggleDependencies={onDependencies}
        onExpandAll={onExpandAll}
        onCollapseAll={onCollapseAll}
        onToggleStagesOnly={onStagesOnly}
        onCurrentStage={onCurrentStage}
        onFitView={handleFitView}
      />

      <RoadmapFilters
        open={filtersOpen}
        onOpenChange={onFiltersOpen}
        filters={filters}
        onApply={onApplyFilters}
      />

      {filterResult.active && (
        <div className="slb-filter-summary" role="status">
          <span className="slb-filter-summary-dot" />

          {filterResult.count === 0
            ? "No matching nodes"
            : `${filterResult.count} matching nodes`}
        </div>
      )}
    </section>
  );
}
