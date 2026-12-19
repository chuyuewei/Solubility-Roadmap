import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  Background,
  BackgroundVariant,
  MiniMap,
  ReactFlow,
  getNodesBounds,
  useReactFlow,
  type Node,
} from "@xyflow/react";

import { RoadmapNode, type DiagramNode } from "@/components/nodes/RoadmapNode";

import { RoadmapEdge } from "@/components/roadmap/RoadmapEdge";

import { CanvasControls } from "@/components/roadmap/CanvasControls";

import { RoadmapFilters } from "@/components/roadmap/RoadmapFilters";

import { buildLayout, LAYOUT } from "@/lib/layout";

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
    return "#34353e";
  }

  if (data.active) {
    return "#91adff";
  }

  if (node.className?.includes("slb-filter-context")) {
    return "#343641";
  }

  if (item.status === "completed") {
    return "#58bc8f";
  }

  if (item.status === "blocked") {
    return "#da7777";
  }

  if (item.status === "in_progress") {
    return "#7097f1";
  }

  switch (item.type) {
    case "root":
      return "#d3d4da";

    case "stage":
      return "#737688";

    case "milestone":
      return "#69b997";

    case "asset":
      return "#548b99";

    default:
      return "#40424e";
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

    viewportInitialized,
  } = useReactFlow();

  const lastFocusKey = useRef<number | null>(null);

  const layout = useMemo(
    () =>
      buildLayout({
        expanded,

        active,

        stagesOnly,

        showDependencies: dependencies,

        filter: filterResult,

        toggle: onToggle,

        inspect: onInspect,
      }),
    [
      expanded,

      active,

      stagesOnly,

      dependencies,

      filterResult,

      onToggle,

      onInspect,
    ],
  );

  const animatedNodes = useAnimatedLayout(layout.nodes);

  const target = layout.positions.get(focusId);

  const handleFitView = useCallback(() => {
    if (!layout.nodes.length) {
      return;
    }

    const bounds = getNodesBounds(layout.nodes);

    void fitBounds(bounds, {
      padding: 0.15,

      duration: reducedMotion() ? 0 : 400,
    });
  }, [fitBounds, layout.nodes]);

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

        target.y + (focusId === "ROOT" ? 260 : LAYOUT.nodeHeight / 2),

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
      <ReactFlow<DiagramNode>
        nodes={animatedNodes}
        edges={layout.edges}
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
            color="#2a2b33"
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
            maskStrokeColor="#707d9c"
            maskStrokeWidth={1.5}
            bgColor="#141419"
            ariaLabel="Roadmap minimap"
          />
        )}
      </ReactFlow>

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
