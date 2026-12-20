import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { Check, ChevronLeft, ChevronRight, Copy, Link2, X } from "lucide-react";

import { Hint } from "@/components/ui/tooltip";

import { NodeStatus } from "@/components/nodes/NodeStatus";

import { NodeProgress } from "@/components/nodes/NodeProgress";

import { InspectorOverview } from "@/components/inspector/InspectorOverview";

import { InspectorTasks } from "@/components/inspector/InspectorTasks";
import { InspectorMilestoneScope } from "@/components/inspector/InspectorMilestoneScope";
import { InspectorProduction } from "@/components/inspector/InspectorProduction";

import { InspectorResources } from "@/components/inspector/InspectorResources";

import { InspectorRelated } from "@/components/inspector/InspectorRelated";
import { InspectorLifecycle } from "@/components/inspector/InspectorLifecycle";

import { InspectorPriority } from "@/components/inspector/InspectorShared";

import {
  getAncestorIds,
  getDependencyIds,
  getDependentIds,
  getRoadmapItem,
} from "@/lib/roadmap-index";

import {
  getNodeIcon,
  getNodeStatistics,
  getNodeTypeLabel,
  nodeTypePresentation,
} from "@/lib/node-presentation";
import { formatProgressPercent } from "@/lib/progress";

import { getNodeDirectLink } from "@/hooks/useInspectorNavigation";

import { usePreference } from "@/hooks/usePreference";

import { stages } from "@/data/roadmap";

import type { RoadmapItem } from "@/types/roadmap";

import "@/styles/inspector.css";

export type InspectorTab = "overview" | "tasks" | "resources" | "lifecycle" | "related";

type CopyResult = "id" | "link" | "error" | null;

interface InspectorProps {
  item: RoadmapItem;

  onClose: () => void;

  onNavigate: (item: RoadmapItem) => void;

  onBack: () => void;

  onForward: () => void;

  canGoBack: boolean;

  canGoForward: boolean;
  initialTab?: InspectorTab;
  onTabChange?: (tab: InspectorTab) => void;
  searchTarget?: { nodeId: string; tab: InspectorTab; key: number } | null;
  restoreScroll?: { key:number; nodeId:string; scrollTop:number } | null;
}

const DEFAULT_WIDTH = 416;

const MIN_WIDTH = 360;

const MAX_WIDTH = 680;

function getMaxWidth() {
  return Math.max(
    MIN_WIDTH,

    Math.min(
      MAX_WIDTH,

      Math.floor(window.innerWidth * 0.55),
    ),
  );
}

function clampWidth(width: number) {
  if (!Number.isFinite(width)) {
    return DEFAULT_WIDTH;
  }

  return Math.max(
    MIN_WIDTH,

    Math.min(
      getMaxWidth(),

      Math.round(width),
    ),
  );
}

export function Inspector({
  item,

  onClose,

  onNavigate,

  onBack,

  onForward,

  canGoBack,

  canGoForward,
  initialTab = "overview",
  onTabChange,
  searchTarget,
  restoreScroll,
}: InspectorProps) {
  const [tab, setTab] = useState<InspectorTab>(initialTab);
  const tabByItemRef = useRef(new Map<string, InspectorTab>([[item.id, initialTab]]));
  const previousItemId = useRef(item.id);
  const appliedSearchTargetKey = useRef<number | undefined>(undefined);

  const [savedWidth, setSavedWidth] = usePreference<number>(
    "inspector-width",

    DEFAULT_WIDTH,
  );

  const [width, setWidth] = useState(() => clampWidth(savedWidth));

  const [resizing, setResizing] = useState(false);

  const [copyResult, setCopyResult] = useState<CopyResult>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  const resizeRef = useRef<{
    startX: number;

    startWidth: number;

    pointerId: number;
  } | null>(null);

  const widthRef = useRef(width);

  const timerRef = useRef<number | null>(null);

  const statistics = getNodeStatistics(item);

  const Icon = getNodeIcon(item);

  const presentation = nodeTypePresentation[item.type];

  const ancestors = getAncestorIds(item.id)
    .map((id) => getRoadmapItem(id))
    .filter((entry): entry is RoadmapItem => entry !== undefined);

  const taskCount =
    item.type === "root" ? stages.length : statistics.childCount;

  const resourceCount =
    statistics.resourceCount +
    new Set(
      (item.keywords ?? []).map((keyword) => keyword.trim()).filter(Boolean),
    ).size;

  const relatedCount =
    getDependencyIds(item.id).length + getDependentIds(item.id).length;

  const tabs: {
    id: InspectorTab;

    label: string;

    count?: number;
  }[] = [
    {
      id: "overview",

      label: "Overview",
    },

    {
      id: "tasks",

      label: item.type === "asset" ? "Production" : item.type === "milestone" ? "Scope" : "Tasks",

      count: item.type === "milestone" ? item.scopeIds?.length ?? 0 : taskCount,
    },

    {
      id: "resources",

      label: item.type === "asset" ? "Sources" : "Resources",

      count: resourceCount,
    },

    ...(item.type === "asset" ? [{ id: "lifecycle" as const, label: "Lifecycle" }] : []),
    {
      id: "related",

      label: "Related",

      count: relatedCount,
    },
  ];

  useEffect(() => {
    const forceSearchTab = searchTarget?.nodeId === item.id && searchTarget.key !== appliedSearchTargetKey.current;
    if (forceSearchTab) appliedSearchTargetKey.current = searchTarget.key;
    if (previousItemId.current !== item.id) {
      tabByItemRef.current.set(previousItemId.current, tab);
      previousItemId.current = item.id;
      const remembered = forceSearchTab ? searchTarget.tab : tabByItemRef.current.get(item.id) ?? initialTab;
      const next = item.type !== "asset" && remembered === "lifecycle" ? "overview" : remembered;
      setTab(next);
      tabByItemRef.current.set(item.id, next);
      onTabChange?.(next);
    } else if (forceSearchTab) {
      const next = item.type !== "asset" && searchTarget.tab === "lifecycle" ? "overview" : searchTarget.tab;
      setTab(next);
      tabByItemRef.current.set(item.id, next);
      onTabChange?.(next);
    }
    setCopyResult(null);
  }, [item.id, item.type, tab, initialTab, onTabChange, searchTarget]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [tab, item.id]);

  useEffect(() => {
    if(restoreScroll?.nodeId===item.id&&scrollRef.current){scrollRef.current.scrollTop=Math.max(0,restoreScroll.scrollTop);}
  },[restoreScroll,item.id,tab]);

  useEffect(() => {
    function handleResize() {
      const next = clampWidth(savedWidth);

      widthRef.current = next;

      setWidth(next);
    }

    window.addEventListener(
      "resize",

      handleResize,
    );

    return () => {
      window.removeEventListener(
        "resize",

        handleResize,
      );
    };
  }, [savedWidth]);

  useEffect(() => {
    if (!resizing) {
      return;
    }

    const originalCursor = document.body.style.cursor;

    const originalSelect = document.body.style.userSelect;

    document.body.style.cursor = "col-resize";

    document.body.style.userSelect = "none";

    return () => {
      document.body.style.cursor = originalCursor;

      document.body.style.userSelect = originalSelect;
    };
  }, [resizing]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function commitWidth(value: number) {
    const next = clampWidth(value);

    widthRef.current = next;

    setWidth(next);

    setSavedWidth(next);
  }

  function startResize(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) {
      return;
    }

    event.preventDefault();

    event.currentTarget.setPointerCapture(event.pointerId);

    resizeRef.current = {
      startX: event.clientX,

      startWidth: width,

      pointerId: event.pointerId,
    };

    setResizing(true);
  }

  function moveResize(event: ReactPointerEvent<HTMLDivElement>) {
    const current = resizeRef.current;

    if (!current || current.pointerId !== event.pointerId) {
      return;
    }

    const delta = current.startX - event.clientX;

    const next = clampWidth(current.startWidth + delta);

    widthRef.current = next;

    setWidth(next);
  }

  function endResize() {
    if (!resizeRef.current) {
      return;
    }

    resizeRef.current = null;

    setResizing(false);

    commitWidth(widthRef.current);
  }

  async function copyValue(
    value: string,

    type: "id" | "link",
  ) {
    try {
      await navigator.clipboard.writeText(value);

      setCopyResult(type);
    } catch {
      setCopyResult("error");
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      setCopyResult(null);
    }, 1800);
  }

  return (
    <aside
      className="slb-inspector"
      aria-label="Node details"
      data-resizing={resizing}
      style={{
        width,
      }}
    >
      <div
        role="separator"
        aria-label="Resize inspector"
        aria-orientation="vertical"
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={getMaxWidth()}
        aria-valuenow={width}
        tabIndex={0}
        className="slb-ins-resizer"
        onPointerDown={startResize}
        onPointerMove={moveResize}
        onPointerUp={endResize}
        onPointerCancel={endResize}
        onLostPointerCapture={endResize}
        onDoubleClick={() => {
          commitWidth(DEFAULT_WIDTH);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();

            commitWidth(width + 20);
          }

          if (event.key === "ArrowRight") {
            event.preventDefault();

            commitWidth(width - 20);
          }

          if (event.key === "Home") {
            event.preventDefault();

            commitWidth(DEFAULT_WIDTH);
          }
        }}
      />

      <div className="slb-ins-toolbar">
        <div className="slb-ins-toolbar-group">
          <Hint label="Previous node">
            <button
              type="button"
              className="slb-ins-tool"
              aria-label="Previous node"
              disabled={!canGoBack}
              onClick={onBack}
            >
              <ChevronLeft size={17} />
            </button>
          </Hint>

          <Hint label="Next node">
            <button
              type="button"
              className="slb-ins-tool"
              aria-label="Next node"
              disabled={!canGoForward}
              onClick={onForward}
            >
              <ChevronRight size={17} />
            </button>
          </Hint>
        </div>

        <div className="slb-ins-toolbar-group">
          <Hint label="Copy node ID">
            <button
              type="button"
              className="slb-ins-tool"
              aria-label="Copy node ID"
              onClick={() => {
                void copyValue(
                  item.id,

                  "id",
                );
              }}
            >
              {copyResult === "id" ? (
                <Check size={15} color="var(--success)" />
              ) : (
                <Copy size={15} />
              )}
            </button>
          </Hint>

          <Hint label="Copy direct link">
            <button
              type="button"
              className="slb-ins-tool"
              aria-label="Copy direct link"
              onClick={() => {
                void copyValue(
                  getNodeDirectLink(item.id),

                  "link",
                );
              }}
            >
              {copyResult === "link" ? (
                <Check size={15} color="var(--success)" />
              ) : (
                <Link2 size={16} />
              )}
            </button>
          </Hint>

          <span className="slb-ins-tool-divider" />

          <Hint label="Close inspector" shortcut="Esc">
            <button
              type="button"
              className="slb-ins-tool"
              aria-label="Close inspector"
              onClick={onClose}
            >
              <X size={17} />
            </button>
          </Hint>
        </div>
      </div>

      <div className="slb-ins-header">
        {ancestors.length > 0 && (
          <nav className="slb-ins-breadcrumb" aria-label="Node hierarchy">
            {ancestors.map((ancestor) => (
              <div key={ancestor.id} className="slb-ins-crumb">
                <button
                  type="button"
                  title={ancestor.title}
                  onClick={() => {
                    onNavigate(ancestor);
                  }}
                >
                  {ancestor.title}
                </button>

                <ChevronRight size={11} />
              </div>
            ))}

            <span>{item.title}</span>
          </nav>
        )}

        <div className="slb-ins-type-row">
          <span
            className="slb-ins-type"
            style={{
              color: presentation.color,
            }}
          >
            <Icon size={15} strokeWidth={1.7} />

            {getNodeTypeLabel(item)}
          </span>

          <code className="slb-ins-id">{item.id}</code>
        </div>

        <h2 className="slb-ins-title">{item.title}</h2>

        <div className="slb-ins-meta">
          <NodeStatus status={item.status} />

          {item.priority && <InspectorPriority priority={item.priority} />}

          {item.version && (
            <span className="slb-ins-version">{item.version}</span>
          )}

          {statistics.isCurrentStage && (
            <span className="slb-ins-current">Current</span>
          )}
        </div>

        {statistics.showProgress && statistics.total > 0 && (
          <div className="slb-ins-header-progress">
            <div>
              <span>
                {statistics.completed}
                {" of "}
                {statistics.total}
                {" tasks completed"}
              </span>

              <strong>{formatProgressPercent(statistics.total ? statistics.completed / statistics.total : null,0)}%</strong>
            </div>

            <NodeProgress
              completed={statistics.completed}
              total={statistics.total}
              percentage={(statistics.completionRatio ?? 0) * 100}
              label={`${item.title} progress`}
              color={presentation.color}
            />
          </div>
        )}
        {statistics.showProgress && statistics.total === 0 && <span className="slb-ins-current">No tasks configured</span>}
      </div>

      <div
        className="slb-ins-tabs"
        role="group"
        aria-label="Inspector sections"
      >
        {tabs.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className="slb-ins-tab"
            aria-pressed={tab === entry.id}
            data-active={tab === entry.id}
            onClick={() => {
              tabByItemRef.current.set(item.id, entry.id);
              setTab(entry.id);
              onTabChange?.(entry.id);
            }}
          >
            {entry.label}

            {entry.count !== undefined && entry.count > 0 && (
              <span>{entry.count}</span>
            )}
          </button>
        ))}
      </div>

      <div ref={scrollRef} className="slb-ins-scroll">
        {tab === "overview" && <InspectorOverview item={item} onNavigate={onNavigate} />}

        {tab === "tasks" && (item.type === "asset" ? <InspectorProduction key={item.id} item={item} onNavigate={onNavigate} /> : item.type === "milestone" ? <InspectorMilestoneScope key={item.id} item={item} onNavigate={onNavigate} /> : <InspectorTasks key={item.id} item={item} onNavigate={onNavigate} />)}

        {tab === "resources" && <InspectorResources key={item.id} item={item} onNavigate={onNavigate} />}

        {tab === "lifecycle" && item.type === "asset" && <InspectorLifecycle key={item.id} item={item} onNavigate={onNavigate} />}

        {tab === "related" && (
          <InspectorRelated item={item} onNavigate={onNavigate} />
        )}
      </div>

      <div className="slb-ins-copy-feedback" role="status" aria-live="polite">
        {copyResult === "id" && "Node ID copied"}

        {copyResult === "link" && "Direct link copied"}

        {copyResult === "error" && "Unable to access clipboard"}
      </div>
    </aside>
  );
}
