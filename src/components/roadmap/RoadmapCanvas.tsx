import {
  useEffect,
  useMemo,
} from "react";

import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  useReactFlow,
} from "@xyflow/react";

import {
  Expand,
  Map,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  RoadmapNode,
} from "@/components/nodes/RoadmapNode";

import { buildLayout } from "@/lib/layout";

import type { RoadmapItem } from "@/types/roadmap";

const nodeTypes = {
  roadmap: RoadmapNode,
};

interface Props {
  expanded: Set<string>;
  active: string;
  focusId: string;
  focusKey: number;
  onToggle: (id: string) => void;
  onInspect: (item: RoadmapItem) => void;
  minimap: boolean;
  onMinimap: () => void;
}

export function RoadmapCanvas({
  expanded,
  active,
  focusId,
  focusKey,
  onToggle,
  onInspect,
  minimap,
  onMinimap,
}: Props) {
  const { setCenter, fitView } = useReactFlow();

  const { nodes, edges } = useMemo(
    () =>
      buildLayout({
        expanded,
        active,
        toggle: onToggle,
        inspect: onInspect,
      }),
    [expanded, active, onToggle, onInspect],
  );

  const target = nodes.find(
    (node) => node.id === focusId,
  );

  const targetX = target?.position.x;
  const targetY = target?.position.y;

  useEffect(() => {
    if (targetX === undefined || targetY === undefined) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      void setCenter(
        targetX + 140,
        targetY + (focusId === "ROOT" ? 265 : 70),
        {
          zoom: 0.95,
          duration: 350,
        },
      );
    });

    return () => cancelAnimationFrame(frame);
  }, [
    focusKey,
    focusId,
    targetX,
    targetY,
    setCenter,
  ]);

  return (
    <div className="canvas-container">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        edgesReconnectable={false}
        elementsSelectable={false}
        deleteKeyCode={null}
        zoomOnDoubleClick={false}
        minZoom={0.08}
        maxZoom={2}
        onlyRenderVisibleElements
        colorMode="dark"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="#292a31"
        />

        <Controls
          showInteractive={false}
          position="bottom-left"
        />

        {minimap && (
          <MiniMap
            pannable
            zoomable
            position="bottom-right"
            nodeColor={(node) => {
              if (node.id.startsWith("MS-")) {
                return "#51846e";
              }

              return node.id === active
                ? "#93aefa"
                : "#474955";
            }}
            maskColor="rgba(9,9,11,.72)"
          />
        )}
      </ReactFlow>

      <div className="canvas-toolbar">
        <div>
          <h1>Master Roadmap</h1>

          <p>Development overview</p>
        </div>

        <div className="canvas-actions">
          <Button
            size="icon"
            variant="ghost"
            title="Toggle minimap"
            aria-label="Toggle minimap"
            onClick={onMinimap}
          >
            <Map size={16} />
          </Button>

          <Button
            size="icon"
            variant="ghost"
            title="Fit all nodes"
            aria-label="Fit all nodes"
            onClick={() => {
              void fitView({
                padding: 0.12,
                duration: 400,
              });
            }}
          >
            <Expand size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
