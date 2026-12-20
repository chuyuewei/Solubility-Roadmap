import { useMemo, useState } from "react";
import { Background, BackgroundVariant, Controls, ReactFlow } from "@xyflow/react";

import { RoadmapNode, type DiagramNode } from "@/components/nodes/RoadmapNode";
import { LAYOUT } from "@/lib/layout";
import type { RoadmapItem } from "@/types/roadmap";

const child = (id: string, title: string, status: RoadmapItem["status"]): RoadmapItem => ({ id, title, type: "task", status, description: "Temporary node presentation sample." });
const samples: RoadmapItem[] = [
  { id: "ROOT", title: "Solubility", type: "root", status: "not_started", version: "v0.0.0", description: "Visual-only sample." },
  { id: "STG-01", title: "Pre-Production", type: "stage", status: "not_started", version: "v0.1.0", description: "Visual-only sample stage.", children: [child("sample-1a", "Scope definition", "completed"), child("sample-1b", "Prototype planning", "not_started"), child("sample-1c", "Risk review", "not_started")] },
  { id: "SYS-SAMPLE", title: "Cross-Server Configuration Management", type: "system", status: "in_progress", priority: "P1", version: "v0.3.0", description: "Visual-only sample system.", dependencies: ["STG-01"], children: [child("sample-2a", "Configuration schema", "completed"), child("sample-2b", "Validation", "in_progress")] },
  { id: "TSK-SAMPLE", title: "Emergency Access Authorization", type: "task", status: "completed", priority: "P2", version: "v0.3.0", description: "Long-title and completed-state visual check." },
  { id: "AST-SAMPLE", title: "Security Door", type: "asset", status: "blocked", priority: "P1", version: "v0.3.0", description: "Visual-only asset sample.", asset: { category: "3D Model", acquisition: ["Custom", "Search"] }, resources: [{ title: "Reference", url: "https://example.invalid" }], children: [child("sample-3a", "Model blockout", "blocked")] },
  { id: "MS-SAMPLE", title: "Playable Prototype", type: "milestone", status: "testing", version: "v0.3.0", description: "Visual-only milestone sample." },
  { id: "OPS-SAMPLE", title: "Containment Chamber Management", type: "operations", status: "review", priority: "P0", version: "v0.5.0", description: "Visual-only operations sample.", children: [child("sample-4a", "Operational checklist", "review")] },
  { id: "TSK-HOLD", title: "Character Animation Controller", type: "task", status: "on_hold", description: "Visual-only on-hold sample." },
  { id: "TSK-LONG", title: "Asset Production & Resource Integration", type: "task", status: "in_progress", priority: "P3", description: "Mixed long title sample." },
];
const nodeTypes = { roadmap: RoadmapNode };

export function NodeVisualPreview() {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [active, setActive] = useState("SYS-SAMPLE");
  const nodes = useMemo<DiagramNode[]>(() => samples.map((item, index) => ({
    id: item.id,
    type: "roadmap",
    position: index === 0 ? { x: 0, y: 0 } : { x: ((index - 1) % 4) * (LAYOUT.nodeWidth + 42), y: (Math.floor((index - 1) / 4) + 1) * (LAYOUT.nodeHeight + 42) },
    width: LAYOUT.nodeWidth,
    height: LAYOUT.nodeHeight,
    draggable: false,
    selectable: false,
    connectable: false,
    className: "nopan",
    data: {
      item,
      expanded: expanded.has(item.id),
      visibleChildCount: item.children?.length ?? 0,
      active: active === item.id,
      toggle: (id: string) => setExpanded((old) => { const next = new Set(old); next.has(id) ? next.delete(id) : next.add(id); return next; }),
    },
  })), [expanded, active]);

  return (
    <section className="slb-roadmap-canvas slb-node-visual-preview" aria-label="Temporary node visual validation gallery">
      <style>{`.slb-node-visual-preview { width:100vw; height:100dvh; } .slb-node-preview-banner { position:absolute; z-index:20; top:14px; left:16px; display:flex; align-items:baseline; gap:10px; padding:8px 10px; border:1px solid var(--border); border-radius:6px; background:#151519; box-shadow:0 3px 10px rgb(0 0 0 / 18%); } .slb-node-preview-banner strong { color:var(--foreground); font-size:12px; } .slb-node-preview-banner span { color:var(--muted-foreground); font-size:10px; }`}</style>
      <div className="slb-node-preview-banner"><strong>Node Visual Preview</strong><span>Temporary sample data · development only</span></div>
      <ReactFlow<DiagramNode>
        nodes={nodes}
        edges={[]}
        onNodeClick={(_, node) => setActive(node.id)}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        fitView
        fitViewOptions={{ padding: 0.18 }}
        minZoom={0.2}
        maxZoom={2}
        zoomOnScroll
        zoomOnPinch
        panOnDrag
        colorMode="dark"
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="var(--border-subtle)" />
        <Controls position="bottom-left" showInteractive={false} />
      </ReactFlow>
    </section>
  );
}
