import { BaseEdge, getBezierPath, type EdgeProps } from "@xyflow/react";

import { LAYOUT } from "@/lib/layout";

interface Point {
  x: number;
  y: number;
}

function roundedOrthogonalPath(points: Point[], radius = 12): string {
  if (points.length < 2) {
    return "";
  }

  const first = points[0];

  let path = `M ${first.x} ${first.y}`;

  for (let index = 1; index < points.length - 1; index++) {
    const previous = points[index - 1];
    const current = points[index];
    const next = points[index + 1];

    const incomingX = current.x - previous.x;

    const incomingY = current.y - previous.y;

    const outgoingX = next.x - current.x;

    const outgoingY = next.y - current.y;

    const incomingLength = Math.hypot(incomingX, incomingY);

    const outgoingLength = Math.hypot(outgoingX, outgoingY);

    if (incomingLength === 0 || outgoingLength === 0) {
      continue;
    }

    const cornerRadius = Math.min(
      radius,
      incomingLength / 2,
      outgoingLength / 2,
    );

    const startX = current.x - (incomingX / incomingLength) * cornerRadius;

    const startY = current.y - (incomingY / incomingLength) * cornerRadius;

    const endX = current.x + (outgoingX / outgoingLength) * cornerRadius;

    const endY = current.y + (outgoingY / outgoingLength) * cornerRadius;

    path += ` L ${startX} ${startY}`;

    path += ` Q ${current.x} ${current.y} ${endX} ${endY}`;
  }

  const last = points[points.length - 1];

  path += ` L ${last.x} ${last.y}`;

  return path;
}

export function RoadmapEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerStart,
  markerEnd,
  data,
}: EdgeProps) {
  const kind = data?.kind;

  const highlighted = data?.highlighted === true;

  const direction = data?.direction === -1 ? -1 : 1;

  let path = "";

  if (kind === "main") {
    path = [`M ${sourceX} ${sourceY}`, `L ${targetX} ${targetY}`].join(" ");
  }

  if (kind === "branch") {
    // Stage branch connects from the outward side port to the child's inward side port.
    const channelX = sourceX + direction * (LAYOUT.horizontalGap / 2);
    path = roundedOrthogonalPath([
      { x: sourceX, y: sourceY },
      { x: channelX, y: sourceY },
      { x: channelX, y: targetY },
      { x: targetX, y: targetY },
    ], LAYOUT.edgeRadius);
  }

  if (kind === "nested") {
    // Recursive siblings use a deterministic outward channel; no route returns across the spine.
    const channelX = sourceX + direction * LAYOUT.horizontalGap / 2;
    path = roundedOrthogonalPath([
      { x: sourceX, y: sourceY },
      { x: channelX, y: sourceY },
      { x: channelX, y: targetY },
      { x: targetX, y: targetY },
    ], LAYOUT.edgeRadius);
  }

  const logicalKinds = new Set(["required", "recommended", "asset", "integration", "related", "milestoneScope", "replacement", "dependency"]);
  const logical = logicalKinds.has(String(kind));

  if (logical) {
    const [dependencyPath] = getBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      curvature: 0.35,
    });

    path = dependencyPath;
  }

  if (!path) {
    return null;
  }

  const main = kind === "main";

  const dependency = logical;

  const logicalStroke: Record<string, string> = { required: "#A08AD1", recommended: "#84779E", asset: "#65B5BE", integration: "#759AD0", related: "#777B89", milestoneScope: "#75C49A", replacement: "#D0A36B", dependency: "var(--system)" };
  const stroke = dependency
    ? logicalStroke[String(kind)] ?? "var(--system)"
    : highlighted
      ? "var(--edge-selected, #8FAFFF)"
      : main
        ? "var(--edge-main, #484A57)"
        : kind === "branch"
          ? "var(--edge-branch, #3B3D49)"
          : "var(--edge-nested, #343642)";

  const dash: Record<string, string> = { required: "6 4", recommended: "2 4", asset: "7 4", integration: "7 3 1 3", related: "2 4", milestoneScope: "6 4", replacement: "7 4", dependency: "5 7" };
  return (
    <g>
    {typeof data?.title === "string" && <title>{data.title}</title>}
    <BaseEdge
      id={id}
      path={path}
      interactionWidth={0}
      markerStart={markerStart}
      markerEnd={markerEnd}
      style={{
        fill: "none",
        stroke,
        strokeWidth: dependency ? 1.5 : highlighted ? 2 : main ? 1.8 : kind === "branch" ? 1.5 : 1.3,
        strokeDasharray: dependency ? dash[String(kind)] ?? "5 7" : undefined,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        opacity: dependency ? 0.85 : 1,
        pointerEvents: "none",
        vectorEffect: "non-scaling-stroke",
      }}
    />
    </g>
  );
}
