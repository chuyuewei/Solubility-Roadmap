import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";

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
import { FILTER_FIELD_BY_ID, clearFilterField } from "@/lib/filter-engine";

import { buildLayout, decorateLayout, LAYOUT } from "@/lib/layout";
import { getNodeDisplayMode, type NodeDisplayMode } from "@/lib/node-presentation";
import type { ConnectionSettings } from "@/lib/relationship-index";
import { clampZoom, ViewportController, type FlowViewport, type ViewportRequestKind } from "@/lib/viewport-controller";

import { getRoadmapItem, roadmapIndex } from "@/lib/roadmap-index";
import { collectBranchIds, collectExpandableIds } from "@/lib/structural-navigation";
import { getNodeDirectLink } from "@/hooks/useInspectorNavigation";
import { formatDevelopmentBrief } from "@/lib/development-brief";

import { projectConfig } from "@/config/project";

import type {
  FilterResult,
  RoadmapFilters as FilterValues,
} from "@/lib/roadmap-filters";

import type { RoadmapItem } from "@/types/roadmap";
import type { ExpansionPreset } from "@/lib/structural-navigation";

const nodeTypes = {
  roadmap: RoadmapNode,
};

const edgeTypes = {
  roadmapEdge: RoadmapEdge,
};

function getAncestorTitles(id: string): string[] {
  const titles: string[] = [];
  let parent = roadmapIndex.parentById.get(id);
  const seen = new Set<string>();
  while (parent && !seen.has(parent)) {
    seen.add(parent);
    const item = roadmapIndex.byId.get(parent);
    if (item && item.id !== "ROOT") titles.unshift(item.title);
    parent = roadmapIndex.parentById.get(parent);
  }
  return titles;
}

interface NodeContextMenuState { item: RoadmapItem; x: number; y: number }

interface RoadmapCanvasProps {
  expanded: Set<string>;

  active: string;

  focusRoot: RoadmapItem | null;
  focusTrail: RoadmapItem[];
  focusProgress: { completed: number; total: number; percentage: number } | null;
  expansionPreset: ExpansionPreset;
  suspendedFocusTitle: string | null;
  restoreViewport: { key: number; viewport: FlowViewport } | null;

  focusId: string;

  focusKey: number;

  grid: boolean;

  minimap: boolean;

  connectionSettings: ConnectionSettings;
  onConnectionSettingsChange: (settings: ConnectionSettings | ((previous: ConnectionSettings) => ConnectionSettings)) => void;

  stagesOnly: boolean;

  filters: FilterValues;

  filterResult: FilterResult;

  filtersOpen: boolean;

  onFiltersOpen: (open: boolean) => void;

  onApplyFilters: (filters: FilterValues) => void;

  onToggle: (id: string, screenPoint?: { x: number; y: number }) => void;
  onFocusBranch: (item: RoadmapItem, viewport: FlowViewport) => void;
  onExitFocus: () => void;
  onReturnFocus: () => void;
  onExpansionPreset: (preset: ExpansionPreset) => void;
  onBranchOperation: (item: RoadmapItem, action: "expand-children" | "expand-all" | "collapse" | "collapse-others") => void;
  onViewportChange: (viewport: FlowViewport) => void;

  onInspect: (item: RoadmapItem) => void;

  onGrid: () => void;

  onMinimap: () => void;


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
  focusRoot,
  focusTrail,
  focusProgress,
  expansionPreset,
  suspendedFocusTitle,
  restoreViewport,
  focusId,

  focusKey,

  grid,

  minimap,
  connectionSettings,
  onConnectionSettingsChange,
  stagesOnly,

  filters,

  filterResult,

  filtersOpen,

  onFiltersOpen,

  onApplyFilters,

  onToggle,
  onFocusBranch,
  onExitFocus,
  onReturnFocus,
  onExpansionPreset,
  onBranchOperation,
  onViewportChange,
  onInspect,

  onGrid,

  onMinimap,

  onExpandAll,

  onCollapseAll,

  onStagesOnly,

  onCurrentStage,
}: RoadmapCanvasProps) {
  const activeFilterGroups=[...new Map(filters.conditions.map(condition=>[condition.key,{key:condition.key,conditions:filters.conditions.filter(entry=>entry.key===condition.key)}])).values()];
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
  const [contextMenu, setContextMenu] = useState<NodeContextMenuState | null>(null);
  const [contextFeedback, setContextFeedback] = useState<string | null>(null);
  const contextMenuRef = useRef<HTMLDivElement | null>(null);
  const lastCssZoom = useRef<number>(projectConfig.roadmap.defaultZoom);
  const handleMove = useCallback((_: unknown, viewport: FlowViewport) => {
    onViewportChange(viewport);
    if (!Number.isFinite(viewport.zoom) || Math.abs(viewport.zoom - lastCssZoom.current) < 0.01) return;
    lastCssZoom.current = viewport.zoom;
    document.querySelector<HTMLElement>(".slb-roadmap-canvas")?.style.setProperty("--semantic-text-scale", "1");
  }, [focusRoot, onViewportChange]);
  const handleMoveEnd = useCallback((_: unknown, viewport: FlowViewport) => {
    const next = getNodeDisplayMode(viewport.zoom, displayMode);
    setDisplayMode((current) => current === next ? current : next);
    onViewportChange(viewport);
    controller.current.cancel();
  }, [displayMode, focusRoot, onViewportChange]);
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
      focusRoot,
    }),
    [expanded, stagesOnly, filterResult, focusRoot],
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

  const focusItem = focusRoot;
  const focusItemHandler = useCallback((item: RoadmapItem) => { if (item.id !== focusRoot?.id) onFocusBranch(item, getViewport()); }, [focusRoot, onFocusBranch, getViewport]);
  const focusCurrentHandler = useCallback(() => { if (focusItem?.children?.length) focusItemHandler(focusItem); }, [focusItem, focusItemHandler]);
  const fitBranch = useCallback((item: RoadmapItem) => {
    const ids = collectBranchIds(item);
    const nodes = layout.nodes.filter((node) => ids.has(node.id));
    if (!nodes.length) return;
    const left = Math.min(...nodes.map((node) => node.position.x));
    const top = Math.min(...nodes.map((node) => node.position.y));
    const right = Math.max(...nodes.map((node) => node.position.x + (node.width ?? LAYOUT.nodeWidth)));
    const bottom = Math.max(...nodes.map((node) => node.position.y + (node.height ?? LAYOUT.nodeHeight)));
    requestCamera("fit", () => fitBounds({ x: left, y: top, width: Math.max(1, right - left), height: Math.max(1, bottom - top) }, { padding: 0.2, duration: reducedMotion() ? 0 : 300 }));
  }, [layout.nodes, fitBounds, requestCamera]);
  const handleNodeContextMenu = useCallback((event: ReactMouseEvent, node: DiagramNode) => {
    event.preventDefault();
    const padding = 8;
    setContextMenu({ item: node.data.item, x: Math.max(padding, Math.min(event.clientX, window.innerWidth - 250 - padding)), y: Math.max(padding, Math.min(event.clientY, window.innerHeight - 380 - padding)) });
  }, []);
  const runMenuAction = useCallback((action: () => void) => { setContextMenu(null); action(); }, []);
  const copyFromMenu = useCallback(async (value: string, label: string) => {
    setContextMenu(null);
    try {
      if (!navigator.clipboard?.writeText || !window.isSecureContext) throw new Error("Clipboard unavailable in this context");
      await navigator.clipboard.writeText(value);
      setContextFeedback(`${label} copied`);
    } catch {
      setContextFeedback(`Unable to copy ${label.toLowerCase()}. Clipboard permission or secure context is required.`);
    }
    window.setTimeout(() => setContextFeedback(null), 3200);
  }, []);
  const contextBranchIds = contextMenu ? collectBranchIds(contextMenu.item) : new Set<string>();
  const contextBranchExpanded = [...expanded].some((id) => contextBranchIds.has(id));
  useEffect(() => {
    if (!contextMenu) return;
    const menu = contextMenuRef.current;
    if (menu) {
      const bounds = menu.getBoundingClientRect();
      menu.style.left = `${Math.max(8, Math.min(contextMenu.x, window.innerWidth - bounds.width - 8))}px`;
      menu.style.top = `${Math.max(8, Math.min(contextMenu.y, window.innerHeight - bounds.height - 8))}px`;
      menu.querySelector<HTMLButtonElement>("button")?.focus();
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setContextMenu(null); return; }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") return;
      const buttons = [...(contextMenuRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
      event.preventDefault(); buttons[next]?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!contextMenuRef.current?.contains(event.target as globalThis.Node)) setContextMenu(null);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => { window.removeEventListener("keydown", onKeyDown); window.removeEventListener("pointerdown", onPointerDown, true); };
  }, [contextMenu]);

  const decorated = useMemo(() => decorateLayout(layout, active, connectionSettings, handleToggleWithAnchor, focusRoot), [layout, active, connectionSettings, handleToggleWithAnchor, focusRoot]);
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
  const priorFocusRoot = useRef<string | null>(focusRoot?.id ?? null);

  useEffect(() => {
    const previous = priorFocusRoot.current;
    priorFocusRoot.current = focusRoot?.id ?? null;
    if (!focusRoot || previous === focusRoot.id || !viewportInitialized || !layout.nodes.length) return;
    requestCamera("fit", () => fitBounds(layout.bounds, { padding: 0.18, duration: reducedMotion() ? 0 : 280 }));
  }, [focusRoot, viewportInitialized, layout.nodes.length, layout.bounds, fitBounds, requestCamera]);

  useEffect(() => {
    if (!restoreViewport) return;
    const frame = requestAnimationFrame(() => requestCamera("restore", () => setViewport(restoreViewport.viewport, { duration: reducedMotion() ? 0 : 220 })));
    return () => cancelAnimationFrame(frame);
  }, [restoreViewport?.key, restoreViewport, requestCamera, setViewport]);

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

  const expandableCount = focusRoot
    ? collectExpandableIds(focusRoot).size
    : filterResult.active ? filterResult.expandedIds.size : roadmapIndex.expandableIds.size;

  return (
    <section
      className="canvas-container slb-roadmap-canvas"
      aria-label="Development roadmap canvas"
      onPointerDownCapture={handleCanvasPointer}
      onWheelCapture={handleCanvasWheel}
      onClickCapture={(event) => { if (contextMenu && !contextMenuRef.current?.contains(event.target as globalThis.Node)) setContextMenu(null); }}
    >
      <NodeDisplayModeContext.Provider value={displayMode}>
      <ReactFlow<DiagramNode>
        nodes={animatedNodes}
        edges={decorated.edges}
        onNodeClick={handleNodeClick}
        onNodeContextMenu={handleNodeContextMenu}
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
        connectionSettings={connectionSettings}
        onConnectionSettingsChange={onConnectionSettingsChange}
        stagesOnly={stagesOnly}
        expandedCount={expanded.size}
        expandableCount={expandableCount}
        onToggleGrid={onGrid}
        onToggleMinimap={onMinimap}

        onExpandAll={onExpandAll}
        onCollapseAll={onCollapseAll}
        onToggleStagesOnly={onStagesOnly}
        onCurrentStage={onCurrentStage}
        onFitView={handleFitView}
        focusTrail={focusTrail}
        focusProgress={focusProgress}
        expansionPreset={expansionPreset}
        focusActive={Boolean(focusRoot)}
        suspendedFocusTitle={suspendedFocusTitle}
        currentItem={getRoadmapItem(active) ?? null}
        onExitFocus={onExitFocus}
        onReturnFocus={onReturnFocus}
        onFocusAncestor={focusItemHandler}
        onFocusCurrent={focusCurrentHandler}
        onExpansionPreset={onExpansionPreset}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onZoomReset={handleZoomReset}
      />

      <RoadmapFilters
        open={filtersOpen}
        onOpenChange={onFiltersOpen}
        filters={filters}
        scopeRootId={focusRoot?.id}
        onApply={onApplyFilters}
      />

      {filterResult.active && (
        <div className="slb-filter-summary" role="status" aria-label="Active filters">
          <span className="slb-filter-summary-dot" />
          {activeFilterGroups.map(group=><span className="slb-active-filter-chip" key={group.key} title={`${FILTER_FIELD_BY_ID.get(group.key)?.label??group.key}: ${group.conditions.map(condition=>`${condition.negative?"NOT ":""}${condition.value}`).join(", ")}`}><button type="button" className="slb-active-filter-edit" onClick={()=>onFiltersOpen(true)} aria-label={`Edit ${FILTER_FIELD_BY_ID.get(group.key)?.label??group.key} filter`}>{FILTER_FIELD_BY_ID.get(group.key)?.label??group.key}: {group.conditions.map(condition=>`${condition.negative?"−":""}${condition.value}`).join(", ")}</button><button type="button" aria-label={`Remove ${FILTER_FIELD_BY_ID.get(group.key)?.label??group.key} filter`} onClick={() => onApplyFilters(clearFilterField(filters, group.key))}>×</button></span>)}
          <strong>{filterResult.count} matches</strong><span>{filterResult.contextCount} context</span>
          <button type="button" className="slb-filter-summary-clear" onClick={() => onApplyFilters({conditions:[]})}>Clear all</button>
          {filterResult.count===0&&<span className="slb-filter-empty-state">No matching nodes. Edit filters or clear all to restore the roadmap.</span>}
        </div>
      )}

      {contextFeedback && <div className="slb-context-feedback" role="status" aria-live="polite">{contextFeedback}</div>}
      {contextMenu && <div
        ref={contextMenuRef}
        className="slb-node-context-menu"
        role="menu"
        aria-label={`${contextMenu.item.title} actions`}
        style={{ left: contextMenu.x, top: contextMenu.y }}
        onContextMenu={(event) => event.preventDefault()}
      >
        <div className="slb-node-context-heading" title={contextMenu.item.title}>{contextMenu.item.title}</div>
        <div className="slb-node-context-meta">{contextMenu.item.type.toUpperCase()} · <code>{contextMenu.item.id}</code></div>
        <button role="menuitem" type="button" onClick={() => runMenuAction(() => onInspect(contextMenu.item))}>Open Details</button>
        {contextMenu.item.children?.length ? <>
          {contextMenu.item.id !== focusRoot?.id && <button role="menuitem" type="button" onClick={() => runMenuAction(() => focusItemHandler(contextMenu.item))}>Focus Branch</button>}
          <button role="menuitem" type="button" onClick={() => runMenuAction(() => fitBranch(contextMenu.item))}>Fit Branch</button>
          <div className="slb-node-context-separator" />
          <button role="menuitem" type="button" onClick={() => runMenuAction(() => onBranchOperation(contextMenu.item, "expand-children"))}>Expand Children</button>
          <button role="menuitem" type="button" onClick={() => runMenuAction(() => onBranchOperation(contextMenu.item, "expand-all"))}>Expand All Descendants</button>
          {contextBranchExpanded && <button role="menuitem" type="button" onClick={() => runMenuAction(() => onBranchOperation(contextMenu.item, "collapse"))}>Collapse Branch</button>}
          {expanded.size > 0 && <button role="menuitem" type="button" onClick={() => runMenuAction(() => onBranchOperation(contextMenu.item, "collapse-others"))}>Collapse Other Branches</button>}
        </> : <button role="menuitem" type="button" onClick={() => runMenuAction(() => fitBranch(contextMenu.item))}>Center Node</button>}
        <div className="slb-node-context-separator" />
        <div className="slb-node-context-separator" />
        <button role="menuitem" type="button" onClick={() => void copyFromMenu(contextMenu.item.id, "Node ID")}>Copy ID</button>
        <button role="menuitem" type="button" onClick={() => void copyFromMenu(contextMenu.item.title, "Title")}>Copy Title</button>
        <button role="menuitem" type="button" onClick={() => void copyFromMenu(getNodeDirectLink(contextMenu.item.id), "Direct link")}>Copy Direct Link</button>
        <button role="menuitem" type="button" onClick={() => void copyFromMenu([...getAncestorTitles(contextMenu.item.id), contextMenu.item.title].filter((title, index, values) => index === 0 || title !== values[index - 1]).join(" > "), "Breadcrumb path")}>Copy Breadcrumb Path</button>
        <button role="menuitem" type="button" onClick={() => void copyFromMenu(formatDevelopmentBrief(contextMenu.item, roadmapIndex), "Development brief")}>Copy Development Brief</button>
      </div>}
    </section>
  );
}
