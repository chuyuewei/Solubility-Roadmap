import type { FlowViewport } from "@/lib/viewport-controller";

export interface Rect { x: number; y: number; width: number; height: number }
export interface WorldBounds extends Rect {}
export interface MapTransform { scale: number; x: number; y: number }
const finite = (...values: number[]) => values.every(Number.isFinite);

export function createMapTransform(bounds: WorldBounds, width: number, height: number, padding = 8): MapTransform {
  const bw = Math.max(1, bounds.width), bh = Math.max(1, bounds.height);
  const innerW = Math.max(1, width - padding * 2), innerH = Math.max(1, height - padding * 2);
  const scale = Math.min(innerW / bw, innerH / bh);
  if (!finite(scale, bounds.x, bounds.y, width, height) || scale <= 0) return { scale: 1, x: 0, y: 0 };
  return { scale, x: (width - bw * scale) / 2 - bounds.x * scale, y: (height - bh * scale) / 2 - bounds.y * scale };
}
export function worldToMap(point: { x: number; y: number }, transform: MapTransform) { return { x: point.x * transform.scale + transform.x, y: point.y * transform.scale + transform.y }; }
export function mapToWorld(point: { x: number; y: number }, transform: MapTransform) { return { x: (point.x - transform.x) / transform.scale, y: (point.y - transform.y) / transform.scale }; }
export function getViewportWorldRect(viewport: FlowViewport, width: number, height: number): Rect | null {
  if (!finite(viewport.x, viewport.y, viewport.zoom, width, height) || viewport.zoom <= 0 || width <= 0 || height <= 0) return null;
  return { x: -viewport.x / viewport.zoom, y: -viewport.y / viewport.zoom, width: width / viewport.zoom, height: height / viewport.zoom };
}
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

/** Largest axis-aligned rectangle inside the canvas that avoids measured overlay rectangles. */
export function findSafeRect(width: number, height: number, obstacles: readonly Rect[], gutter = 20): Rect {
  if (!finite(width, height, gutter) || width <= 0 || height <= 0) return { x: 0, y: 0, width: Math.max(1, width || 1), height: Math.max(1, height || 1) };
  const xs = [...new Set([gutter, width - gutter, ...obstacles.flatMap(o => [o.x - 2, o.x + o.width + 2]).map(x => Math.max(gutter, Math.min(width - gutter, x)))])].sort((a, b) => a - b);
  const ys = [...new Set([gutter, height - gutter, ...obstacles.flatMap(o => [o.y - 2, o.y + o.height + 2]).map(y => Math.max(gutter, Math.min(height - gutter, y)))])].sort((a, b) => a - b);
  let best: Rect = { x: gutter, y: gutter, width: Math.max(1, width - 2 * gutter), height: Math.max(1, height - 2 * gutter) };
  for (let li = 0; li < xs.length; li++) for (let ri = li + 1; ri < xs.length; ri++) for (let ti = 0; ti < ys.length; ti++) for (let bi = ti + 1; bi < ys.length; bi++) {
    const candidate = { x: xs[li], y: ys[ti], width: xs[ri] - xs[li], height: ys[bi] - ys[ti] };
    if (candidate.width * candidate.height <= best.width * best.height) continue;
    if (!obstacles.some(obstacle => overlaps(candidate, obstacle))) best = candidate;
  }
  return best;
}

/** Find the least screen-space translation that shows a target without intersecting fixed overlay rectangles. */
export function placeRectInSafeArea(target: Rect, width: number, height: number, obstacles: readonly Rect[], gutter = 12): { dx: number; dy: number; visible: boolean } {
  if (!finite(target.x, target.y, target.width, target.height, width, height) || width <= 0 || height <= 0) return { dx: 0, dy: 0, visible: false };
  const xs = new Set([0, gutter - target.x, width - gutter - target.x - target.width]);
  const ys = new Set([0, gutter - target.y, height - gutter - target.y - target.height]);
  for (const o of obstacles) { xs.add(o.x - target.x - target.width - 2); xs.add(o.x + o.width - target.x + 2); ys.add(o.y - target.y - target.height - 2); ys.add(o.y + o.height - target.y + 2); }
  let best: { dx: number; dy: number; visible: boolean; score: number } | null = null;
  for (const dx0 of xs) for (const dy0 of ys) {
    const dx = Math.max(gutter - target.x, Math.min(width - gutter - target.x - target.width, dx0));
    const dy = Math.max(gutter - target.y, Math.min(height - gutter - target.y - target.height, dy0));
    const placed = { ...target, x: target.x + dx, y: target.y + dy };
    if (obstacles.some(o => overlaps(placed, o))) continue;
    const score = dx * dx + dy * dy;
    if (!best || score < best.score) best = { dx, dy, visible: placed.width <= width - 2 * gutter && placed.height <= height - 2 * gutter, score };
  }
  if (best) return { dx: best.dx, dy: best.dy, visible: best.visible };
  const safe = findSafeRect(width, height, obstacles, gutter);
  const dx = safe.x + safe.width / 2 - (target.x + target.width / 2);
  const dy = safe.y + safe.height / 2 - (target.y + target.height / 2);
  return { dx, dy, visible: target.width <= safe.width && target.height <= safe.height };
}

export function fitWorldBounds(bounds: WorldBounds, safe: Rect, minZoom: number, maxZoom: number) {
  if (!finite(bounds.x, bounds.y, bounds.width, bounds.height, safe.x, safe.y, safe.width, safe.height, minZoom, maxZoom) || safe.width <= 0 || safe.height <= 0) return null;
  const fit = Math.min(safe.width / Math.max(1, bounds.width), safe.height / Math.max(1, bounds.height));
  const zoom = Math.max(minZoom, Math.min(maxZoom, fit));
  return { x: safe.x + (safe.width - bounds.width * zoom) / 2 - bounds.x * zoom, y: safe.y + (safe.height - bounds.height * zoom) / 2 - bounds.y * zoom, zoom };
}
