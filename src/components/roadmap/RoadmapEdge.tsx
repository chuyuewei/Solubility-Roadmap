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
    const branchY = targetY - 30;

    path = roundedOrthogonalPath(
      [
        {
          x: sourceX,
          y: sourceY,
        },
        {
          x: sourceX,
          y: branchY,
        },
        {
          x: targetX,
          y: branchY,
        },
        {
          x: targetX,
          y: targetY,
        },
      ],
      LAYOUT.edgeRadius,
    );
  }

  if (kind === "nested") {
    const startY = sourceY + 24;
    const endY = targetY - 28;

    const channelX =
      sourceX + direction * (LAYOUT.nodeWidth / 2 + LAYOUT.horizontalGap / 2);

    path = roundedOrthogonalPath(
      [
        {
          x: sourceX,
          y: sourceY,
        },
        {
          x: sourceX,
          y: startY,
        },
        {
          x: channelX,
          y: startY,
        },
        {
          x: channelX,
          y: endY,
        },
        {
          x: targetX,
          y: endY,
        },
        {
          x: targetX,
          y: targetY,
        },
      ],
      LAYOUT.edgeRadius,
    );
  }

  if (kind === "dependency") {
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

  const dependency = kind === "dependency";

  const stroke = dependency
    ? "var(--system)"
    : highlighted
      ? "var(--accent)"
      : main
        ? "var(--border-strong)"
        : "var(--border)";

  return (
    <BaseEdge
      id={id}
      path={path}
      interactionWidth={0}
      style={{
        fill: "none",
        stroke,
        strokeWidth: dependency ? 1.5 : highlighted ? 1.8 : main ? 1.5 : 1.2,
        strokeDasharray: dependency ? "5 7" : undefined,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        opacity: dependency ? 0.85 : 1,
        pointerEvents: "none",
      }}
    />
  );
}
