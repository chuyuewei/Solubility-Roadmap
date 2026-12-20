export interface FlowViewport { x: number; y: number; zoom: number }

export type ViewportRequestKind = "initial" | "navigation" | "fit" | "compensation" | "zoom" | "resize" | "restore";

export interface ViewportRequest {
  id: number;
  kind: ViewportRequestKind;
  priority: number;
  accepted: boolean;
}

const PRIORITY: Record<ViewportRequestKind, number> = {
  initial: 0,
  resize: 1,
  compensation: 2,
  zoom: 3,
  fit: 4,
  navigation: 5,
  restore: 6,
};

/** Latest-request-wins arbiter. Pan/zoom input can invalidate outstanding camera work. */
export class ViewportController {
  private sequence = 0;
  private current: ViewportRequest | null = null;

  request(kind: ViewportRequestKind): ViewportRequest {
    const priority = PRIORITY[kind];
    if (this.current && priority < this.current.priority) {
      return { ...this.current, kind, accepted: false };
    }
    const request = { id: ++this.sequence, kind, priority, accepted: true };
    this.current = request;
    return request;
  }

  isCurrent(request: ViewportRequest): boolean {
    return this.current?.id === request.id;
  }

  cancel(): void {
    this.sequence += 1;
    this.current = null;
  }

  get latest(): ViewportRequest | null {
    return this.current;
  }
}

export function clampZoom(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max < min) return min > 0 && Number.isFinite(min) ? min : 0.08;
  return Math.min(max, Math.max(min, value));
}
