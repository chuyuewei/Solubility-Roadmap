export type SemanticZoomMode = "detailed" | "compact" | "overview" | "structure" | "map";

export const SEMANTIC_ZOOM_THRESHOLDS = {
  detailed: 0.85,
  compact: 0.55,
  overview: 0.25,
  map: 0.15,
  hysteresis: 0.025,
} as const;

export function resolveSemanticZoom(zoom: number, current?: SemanticZoomMode): SemanticZoomMode {
  if (!Number.isFinite(zoom)) return current ?? "detailed";
  const t = SEMANTIC_ZOOM_THRESHOLDS;
  if (current === "detailed" && zoom >= t.detailed - t.hysteresis) return "detailed";
  if (current === "compact" && zoom < t.detailed + t.hysteresis && zoom >= t.compact - t.hysteresis) return "compact";
  if (current === "overview" && zoom < t.compact + t.hysteresis && zoom >= t.overview - t.hysteresis) return "overview";
  if (current === "structure" && zoom < t.map + t.hysteresis) return "structure";
  if (current === "map" && zoom < t.map + t.hysteresis) return "map";
  if (zoom >= t.detailed) return "detailed";
  if (zoom >= t.compact) return "compact";
  if (zoom >= t.overview) return "overview";
  if (zoom >= t.map) return "structure";
  return "map";
}
