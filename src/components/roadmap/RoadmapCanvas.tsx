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
import { clampZoom, ViewportController, type ViewportRequestKind } from "@/lib/viewport-controller";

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

  onToggle: (id: string, screenPoint?: { x: number; y: number }) => void;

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

    zoomTo,

    getViewport,

    setViewport,

    viewportInitialized,
  } = useReactFlow();

  const lastFocusKey = useRef<number | null>(null);
  const controller = useRef(new ViewportController());
  const pendingAnchor = useRef<{ id: string; point: { x: number; y: number }; oldPosition: { x: number; y: number }; viewport: { x: number; y: number; zoom: number } } | null>(null);
  const activeForResize = useRef(active);
  const layoutForResize = useRef<ReturnType<typeof buildLayout> | null>(null);
  const [displayMode, setDisplayMode] = useState<NodeDisplayMode>(() => getNodeDisplayMode(projectConfig.roadmap.defaultZoom));
  const lastCssZoom = useRef<number>(projectConfig.roadmap.defaultZoom);
  const handleMove = useCallback((_: unknown, viewport: { zoom: number }) => {
    if (!Number.isFinite(viewport.zoom) || Math.abs(viewport.zoom - lastCssZoom.current) < 0.01) return;
    lastCssZoom.current = viewport.zoom;
    const scale = viewport.zoom >= 0.85 ? 1 : viewport.zoom >= 0.55 ? Math.min(1.3, 0.72 / viewport.zoom) : viewport.zoom >= 0.25 ? Math.min(3, 1 / (viewport.zoom * 1.45)) : Math.min(6, 1 / viewport.zoom);
    document.querySelector<HTMLElement>(".slb-roadmap-canvas")?.style.setProperty("--semantic-text-scale", String(scale));
  }, []);
  const handleMoveEnd = useCallback((_: unknown, viewport: { zoom: number }) => {
    const next = getNodeDisplayMode(viewport.zoom, displayMode);
    setDisplayMode((current) => current === next ? current : next);
    controller.current.cancel();
  }, [displayMode]);
  const requestCamera = useCallback((kind: ViewportRequestKind, operation: () => unknown) => {
    const request = controller.current.request(kind);
    if (!request.accepted) return undefined;
    return operation();
  }, []);
  const cancelCamera = useCallback(() => {
    controller.current.cancel();
    // A zero-duration write interrupts any in-flight React Flow transition.
    void setViewport(getViewport(), { duration: 0 });
  }, [getViewport, setViewport]);
  const handleZoomIn = useCallback(() => requestCamera("zoom", () => zoomIn({ duration: reducedMotion() ? 0 : 160 })), [requestCamera, zoomIn]);
  const handleZoomOut = useCallback(() => requestCamera("zoom", () => zoomOut({ duration: reducedMotion() ? 0 : 160 })), [requestCamera, zoomOut]);
  const handleZoomReset = useCallback(() => requestCamera("zoom", () => zoomTo(1, { duration: reducedMotion() ? 0 : 160 })), [requestCamera, zoomTo]);
  const handleCanvasPointer = useCallback(() => cancelCamera(), [cancelCamera]);
  const handleCanvasWheel = useCallback(() => cancelCamera(), [cancelCamera]);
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

  activeForResize.current = active;
  layoutForResize.current = layout;

  const handleToggleWithAnchor = useCallback((id: string, point?: { x: number; y: number }) => {
    const oldPosition = layout.positions.get(id);
    const viewport = getViewport();
    if (point && oldPosition) pendingAnchor.current = { id, point, oldPosition, viewport };
    else pendingAnchor.current = null;
    controller.current.cancel();
    onToggle(id);
  }, [getViewport, layout.positions, onToggle]);

  const decorated = useMemo(() => decorateLayout(layout, active, dependencies, handleToggleWithAnchor), [layout, active, dependencies, handleToggleWithAnchor]);
  const animatedNodes = useAnimatedLayout(decorated.nodes);

  useEffect(() => {
    const pending = pendingAnchor.current;
    if (!pending) return;
    pendingAnchor.current = null;
    const next = layout.positions.get(pending.id);
    if (!next || (next.x === pending.oldPosition.x && next.y === pending.oldPosition.y)) return;
    requestCamera("compensation", () => setViewport({
      x: pending.viewport.x + (pending.oldPosition.x - next.x) * pending.viewport.zoom,
      y: pending.viewport.y + (pending.oldPosition.y - next.y) * pending.viewport.zoom,
      zoom: pending.viewport.zoom,
    }, { duration: reducedMotion() ? 0 : 140 }));
  }, [layout.positions, requestCamera, setViewport]);

  const target = layout.positions.get(focusId);

  useEffect(() => {
    const section = document.querySelector<HTMLElement>(".slb-roadmap-canvas");
    if (!section || typeof ResizeObserver === "undefined") return;
    let priorWidth = 0;
    let priorHeight = 0;
    let frame = 0;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      const height = entry.contentRect.height;
      if (!priorWidth) { priorWidth = width; priorHeight = height; return; }
      if (Math.abs(width - priorWidth) < 1 && Math.abs(height - priorHeight) < 1) return;
      priorWidth = width;
      priorHeight = height;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const latestLayout = layoutForResize.current;
        const targetId = activeForResize.current;
        const position = latestLayout?.positions.get(targetId);
        const node = latestLayout?.nodes.find((candidate) => candidate.id === targetId);
        const pane = section.querySelector<HTMLElement>(".react-flow")?.getBoundingClientRect();
        if (!position || !pane) return;
        const viewport = getViewport();
        const w = (node?.width ?? LAYOUT.nodeWidth) * viewport.zoom;
        const h = (node?.height ?? LAYOUT.nodeHeight) * viewport.zoom;
        const left = pane.left + viewport.x + position.x * viewport.zoom;
        const top = pane.top + viewport.y + position.y * viewport.zoom;
        const margin = 20;
        let dx = left < pane.left + margin ? pane.left + margin - left : left + w > pane.right - margin ? pane.right - margin - (left + w) : 0;
        let dy = top < pane.top + margin ? pane.top + margin - top : top + h > pane.bottom - margin ? pane.bottom - margin - (top + h) : 0;
        if (!Number.isFinite(dx) || !Number.isFinite(dy) || (!dx && !dy)) return;
        requestCamera("resize", () => setViewport({ ...viewport, x: viewport.x + dx, y: viewport.y + dy }, { duration: reducedMotion() ? 0 : 140 }));
      });
    });
    observer.observe(section);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [getViewport, setViewport, requestCamera]);

  const handleFitView = useCallback(() => {
    if (!layout.nodes.length) {
      return;
    }

    requestCamera("fit", () => fitBounds(layout.bounds, {
      padding: 0.16,
      duration: reducedMotion() ? 0 : 360,
    }));
  }, [fitBounds, layout.bounds, requestCamera]);

  useEffect(() => {
    function handleCanvasShortcut(event: KeyboardEvent) {
      if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target?.isContentEditable) return;
      if (event.key === "+" || event.key === "=") { event.preventDefault(); handleZoomIn(); }
      else if (event.key === "-") { event.preventDefault(); handleZoomOut(); }
      else if (event.key === "0") { event.preventDefault(); handleFitView(); }
    }
    window.addEventListener("keydown", handleCanvasShortcut);
    return () => window.removeEventListener("keydown", handleCanvasShortcut);
  }, [handleFitView, handleZoomIn, handleZoomOut]);

  useEffect(() => {
    if (!viewportInitialized || lastFocusKey.current === focusKey) return;
    if (!target && focusId !== "__FIT__") return;

    const frame = requestAnimationFrame(() => {
      lastFocusKey.current = focusKey;
      if (focusId === "__FIT__") { handleFitView(); return; }
      if (!target) return;
      const viewport = getViewport();
      const flowRect = document.querySelector(".slb-roadmap-canvas .react-flow")?.getBoundingClientRect();
      const size = layout.nodes.find((node) => node.id === focusId);
      const width = size?.width ?? LAYOUT.nodeWidth;
      const height = size?.height ?? LAYOUT.nodeHeight;
      const x = flowRect ? flowRect.left + viewport.x + target.x * viewport.zoom : NaN;
      const y = flowRect ? flowRect.top + viewport.y + target.y * viewport.zoom : NaN;
      const visible = Boolean(flowRect && x >= flowRect.left + 12 && y >= flowRect.top + 12 && x + width * viewport.zoom <= flowRect.right - 12 && y + height * viewport.zoom <= flowRect.bottom - 12);
      if (visible && focusId !== "ROOT") return;

      const initial = lastFocusKey.current === focusKey && focusId === "ROOT" && focusKey === 0;
      const nextZoom = initial
        ? projectConfig.roadmap.defaultZoom
        : clampZoom(viewport.zoom < 0.55 ? 0.95 : viewport.zoom, projectConfig.roadmap.minZoom, projectConfig.roadmap.maxZoom);
      // Default readable composition shows the Root and the first spine entries with top breathing room.
      const centerY = initial ? LAYOUT.nodeHeight + LAYOUT.mainGap + LAYOUT.nodeHeight / 2 : target.y + height / 2;
      requestCamera(initial ? "initial" : "navigation", () => setCenter(target.x + width / 2, centerY, {
        zoom: nextZoom,
        duration: reducedMotion() ? 0 : initial ? 280 : 260,
      }));
    });
    return () => cancelAnimationFrame(frame);
  }, [viewportInitialized, focusId, focusKey, target, layout.nodes, handleFitView, setCenter, getViewport, requestCamera]);

  const expandableCount = filterResult.active
    ? filterResult.expandedIds.size
    : roadmapIndex.expandableIds.size;

  return (
    <section
      className="canvas-container slb-roadmap-canvas"
      aria-label="Development roadmap canvas"
      onPointerDownCapture={handleCanvasPointer}
      onWheelCapture={handleCanvasWheel}
    >
      <NodeDisplayModeContext.Provider value={displayMode}>
      <ReactFlow<DiagramNode>
        nodes={animatedNodes}
        edges={decorated.edges}
        onNodeClick={handleNodeClick}
        onMove={handleMove}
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
        minZoom={projectConfig.roadmap.minZoom}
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
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onZoomReset={handleZoomReset}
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
