import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ReactFlowProvider } from "@xyflow/react";

import { Header } from "@/components/layout/Header";

import { Sidebar } from "@/components/layout/Sidebar";

import { StatusBar } from "@/components/layout/StatusBar";

import { ShortcutDialog } from "@/components/layout/ShortcutDialog";

import { RoadmapCanvas } from "@/components/roadmap/RoadmapCanvas";

import { RoadmapSearch } from "@/components/roadmap/RoadmapSearch";

import { Inspector, type InspectorTab } from "@/components/inspector/Inspector";

import { ProjectOverview } from "@/components/overview/ProjectOverview";

import { TooltipProvider } from "@/components/ui/tooltip";

import { usePreference } from "@/hooks/usePreference";

import { useFullscreen } from "@/hooks/useFullscreen";

import { useInspectorNavigation } from "@/hooks/useInspectorNavigation";

import { useRecentNodes } from "@/hooks/useRecentNodes";

import { projectConfig } from "@/config/project";

import {
  getAllExpandableIds,
  getAncestorIds,
  getParentItem,
  getRoadmapItem,
  getSectionId,
  getVisibleItems,
  mainSequence,
  rootItem,
} from "@/lib/roadmap-index";

import {
  createEmptyFilters,
  filterRoadmap,
  type RoadmapFilters,
} from "@/lib/roadmap-filters";
import { convertSearchFilters } from "@/lib/filter-engine";

import type { RoadmapItem } from "@/types/roadmap";
import { DEFAULT_CONNECTION_SETTINGS, type ConnectionSettings } from "@/lib/relationship-index";
import { branchExpansion, collectExpandableIds, expansionAtDepth, expansionPresetFor, isWithinBranch, localProgress, type ExpansionPreset } from "@/lib/structural-navigation";
import type { FlowViewport } from "@/lib/viewport-controller";

import "@/styles/workspace.css";
import "@/styles/canvas.css";
import "@/styles/search.css";

interface FocusRequest {
  id: string;
  key: number;
}
interface FilterViewSnapshot { expanded:string[]; stagesOnly:boolean; selectedId:string|null; active:string; inspectorTab:InspectorTab; viewport:FlowViewport }

interface FocusSnapshot {
  focusRootId: string | null;
  expanded: string[];
  filters: RoadmapFilters;
  stagesOnly: boolean;
  selectedId: string | null;
  inspectorTab: InspectorTab;
  active: string;
  viewport: FlowViewport;
  previousExpanded: string[] | null;
}
interface WorkspaceNavigationSnapshot {
  focusRootId:string|null; expanded:string[]; filters:RoadmapFilters; stagesOnly:boolean;
  selectedId:string|null; inspectorTab:InspectorTab; active:string; viewport:FlowViewport;
  previousExpanded:string[]|null; previousFilterView:FilterViewSnapshot|null;
  focusHistory:FocusSnapshot[]; suspendedFocus:FocusSnapshot|null; inspectorScrollTop:number;
}

export default function App() {
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 900px)").matches);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 900px)");
    const updateViewportMode = () => {
      setMobile(query.matches);
      if (query.matches) setMobileSidebar(false);
    };
    query.addEventListener("change", updateViewportMode);
    return () => query.removeEventListener("change", updateViewportMode);
  }, []);

  const [desktopSidebar, setDesktopSidebar] = usePreference<boolean>(
    "desktop-sidebar",

    true,
  );

  const [mobileSidebar, setMobileSidebar] = useState(false);
  const mobileSidebarReturnFocus = useRef<HTMLElement | null>(null);

  const [minimap, setMinimap] = usePreference<boolean>(
    "show-minimap",

    projectConfig.roadmap.showMinimap,
  );

  const [grid, setGrid] = usePreference<boolean>(
    "show-grid",

    projectConfig.roadmap.showGrid,
  );

  const [connectionSettings, setConnectionSettings] = usePreference<ConnectionSettings>(
    "connection-settings",
    DEFAULT_CONNECTION_SETTINGS,
  );

  const [selected, setSelected] = useState<RoadmapItem | null>(null);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("overview");
  const [searchNavigationTarget, setSearchNavigationTarget] = useState<{nodeId:string;tab:InspectorTab;key:number}|null>(null);
  const searchNavigationKey = useRef(0);

  const [active, setActive] = useState(rootItem.id);

  const [searchOpen, setSearchOpen] = useState(false);

  const [helpOpen, setHelpOpen] = useState(false);

  const [overviewOpen, setOverviewOpen] = useState(false);

  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState<RoadmapFilters>(createEmptyFilters);
  const [focusRootId, setFocusRootId] = useState<string | null>(null);

  const filterResult = useMemo(
    () => filterRoadmap(filters, focusRootId ?? undefined),

    [filters, focusRootId],
  );

  const [stagesOnly, setStagesOnly] = useState(false);

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [, setFocusHistory] = useState<FocusSnapshot[]>([]);
  const focusHistoryRef = useRef<FocusSnapshot[]>([]);
  const [suspendedFocus, setSuspendedFocus] = useState<FocusSnapshot | null>(null);
  const focusViewportRef = useRef<FlowViewport>({ x: 0, y: 0, zoom: projectConfig.roadmap.defaultZoom });
  const handleViewportChange = useCallback((viewport: FlowViewport) => {
    focusViewportRef.current = viewport;
  }, []);
  const restoreSequence = useRef(0);
  const [restoreViewport, setRestoreViewport] = useState<{ key: number; viewport: FlowViewport } | null>(null);
  const [restoreInspector, setRestoreInspector] = useState<{key:number;nodeId:string;scrollTop:number}|null>(null);

  const previousExpanded = useRef<Set<string> | null>(null);
  const previousFilterView = useRef<FilterViewSnapshot|null>(null);

  const [focus, setFocus] = useState<FocusRequest>({
    id: rootItem.id,

    key: 0,
  });

  const {
    recentItems,

    rememberNode,

    clearRecent,
  } = useRecentNodes();

  const {
    supported: fullscreenSupported,

    isFullscreen,

    toggleFullscreen,
    error: fullscreenError,
  } = useFullscreen();

  const sidebarOpen = mobile ? mobileSidebar : desktopSidebar;

  useEffect(() => {
    if (!mobile || !mobileSidebar) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    mobileSidebarReturnFocus.current = previous ?? document.querySelector<HTMLElement>(".workspace-header [aria-label='Toggle sidebar']");
    document.querySelector<HTMLElement>(".slb-sidebar button")?.focus();
    return () => {
      const restore = mobileSidebarReturnFocus.current;
      if (restore?.isConnected) restore.focus();
      mobileSidebarReturnFocus.current = null;
    };
  }, [mobile, mobileSidebar]);

  useEffect(() => {
    if (selected) {
      rememberNode(selected.id);
    }
  }, [selected, rememberNode]);

  const requestFocus = useCallback((id: string) => {
    setFocus((previous) => ({ id, key: previous.key + 1 }));
  }, []);

  const updateFocusHistory = useCallback((next: FocusSnapshot[]) => {
    focusHistoryRef.current = next;
    setFocusHistory(next);
  }, []);

  const captureFocusSnapshot = useCallback((viewport: FlowViewport): FocusSnapshot => ({
    focusRootId,
    expanded: [...expanded],
    filters,
    stagesOnly,
    selectedId: selected?.id ?? null,
    inspectorTab,
    active,
    viewport,
    previousExpanded: previousExpanded.current ? [...previousExpanded.current] : null,
  }), [focusRootId, expanded, filters, stagesOnly, selected, inspectorTab, active]);

  const restoreFocusSnapshot = useCallback((snapshot: FocusSnapshot) => {
    const validRootId = snapshot.focusRootId && getRoadmapItem(snapshot.focusRootId) ? snapshot.focusRootId : null;
    setFocusRootId(validRootId);
    setExpanded(new Set(snapshot.expanded.filter((id) => getRoadmapItem(id))));
    setFilters(snapshot.filters);
    setStagesOnly(snapshot.stagesOnly);
    setSelected(snapshot.selectedId ? getRoadmapItem(snapshot.selectedId) ?? null : null);
    setInspectorTab(snapshot.inspectorTab);
    setActive(getRoadmapItem(snapshot.active) ? snapshot.active : rootItem.id);
    previousExpanded.current = snapshot.previousExpanded ? new Set(snapshot.previousExpanded) : null;
    previousFilterView.current = null;
    focusViewportRef.current = snapshot.viewport;
    restoreSequence.current += 1;
    setRestoreViewport({ key: restoreSequence.current, viewport: snapshot.viewport });
    setMobileSidebar(false);
    setSearchOpen(false);
  }, []);

  const cloneFocusSnapshot = useCallback((snapshot: FocusSnapshot): FocusSnapshot => ({ ...snapshot, expanded:[...snapshot.expanded], previousExpanded:snapshot.previousExpanded?[...snapshot.previousExpanded]:null, viewport:{...snapshot.viewport} }), []);

  const captureWorkspaceSnapshot = useCallback(():WorkspaceNavigationSnapshot => ({
    focusRootId, expanded:[...expanded], filters, stagesOnly, selectedId:selected?.id??null,
    inspectorTab, active, viewport:{...focusViewportRef.current},
    previousExpanded:previousExpanded.current?[...previousExpanded.current]:null,
    previousFilterView:previousFilterView.current?{...previousFilterView.current,expanded:[...previousFilterView.current.expanded],viewport:{...previousFilterView.current.viewport}}:null,
    focusHistory:focusHistoryRef.current.map(cloneFocusSnapshot),
    suspendedFocus:suspendedFocus?cloneFocusSnapshot(suspendedFocus):null,
    inspectorScrollTop:document.querySelector<HTMLElement>(".slb-ins-scroll")?.scrollTop??0,
  }),[focusRootId,expanded,filters,stagesOnly,selected,inspectorTab,active,cloneFocusSnapshot,suspendedFocus]);

  const restoreWorkspaceSnapshot = useCallback((snapshot:WorkspaceNavigationSnapshot) => {
    const validFocus=snapshot.focusRootId&&getRoadmapItem(snapshot.focusRootId)?snapshot.focusRootId:null;
    setFocusRootId(validFocus);setExpanded(new Set(snapshot.expanded.filter(id=>getRoadmapItem(id))));setFilters(snapshot.filters);setStagesOnly(snapshot.stagesOnly);
    setSelected(snapshot.selectedId?getRoadmapItem(snapshot.selectedId)??null:null);setActive(getRoadmapItem(snapshot.active)?snapshot.active:rootItem.id);setInspectorTab(snapshot.inspectorTab);
    previousExpanded.current=snapshot.previousExpanded?new Set(snapshot.previousExpanded):null;
    previousFilterView.current=snapshot.previousFilterView?{...snapshot.previousFilterView,expanded:[...snapshot.previousFilterView.expanded],viewport:{...snapshot.previousFilterView.viewport}}:null;
    updateFocusHistory(snapshot.focusHistory.map(cloneFocusSnapshot));setSuspendedFocus(snapshot.suspendedFocus?cloneFocusSnapshot(snapshot.suspendedFocus):null);
    focusViewportRef.current={...snapshot.viewport};restoreSequence.current+=1;setRestoreViewport({key:restoreSequence.current,viewport:{...snapshot.viewport}});
    const restoreNode=snapshot.selectedId&&getRoadmapItem(snapshot.selectedId)?snapshot.selectedId:null;
    if(restoreNode){restoreSequence.current+=1;setRestoreInspector({key:restoreSequence.current,nodeId:restoreNode,scrollTop:Math.max(0,snapshot.inspectorScrollTop)});}
    setMobileSidebar(false);setSearchOpen(false);setOverviewOpen(false);setHelpOpen(false);setFiltersOpen(false);
  },[cloneFocusSnapshot,updateFocusHistory]);

  const focusBranch = useCallback((item: RoadmapItem, viewport: FlowViewport) => {
    if (!item.children?.length) return;
    const snapshot = captureFocusSnapshot(viewport);
    const previousHistory = focusHistoryRef.current;
    const nextHistory = previousHistory.length < 8
      ? [...previousHistory, snapshot]
      : [previousHistory[0], ...previousHistory.slice(-6), snapshot];
    updateFocusHistory(nextHistory);
    const branchIds = collectExpandableIds(item);
    setExpanded((previous) => new Set([...previous].filter((id) => branchIds.has(id)).concat(item.id)));
    if (filterResult.active && !filterResult.visibleIds.has(item.id)) {
      setFilters(createEmptyFilters());
      previousExpanded.current = null;
      previousFilterView.current = null;
    }
    setStagesOnly(false);
    setFocusRootId(item.id);
    setSuspendedFocus(null);
    setSelected(null);
    setActive(item.id);
    setMobileSidebar(false);
    setSearchOpen(false);
  }, [captureFocusSnapshot, updateFocusHistory, filterResult]);

  const restoreFocusStack = useCallback((all = false) => {
    const stack = focusHistoryRef.current;
    if (!stack.length) return;
    const index = all ? 0 : stack.length - 1;
    const snapshot = stack[index];
    updateFocusHistory(all ? [] : stack.slice(0, index));
    setSuspendedFocus(null);
    restoreFocusSnapshot(snapshot);
  }, [restoreFocusSnapshot, updateFocusHistory]);

  const returnToSuspendedFocus = useCallback(() => {
    if (!suspendedFocus) return;
    const snapshot = suspendedFocus;
    setSuspendedFocus(null);
    restoreFocusSnapshot(snapshot);
  }, [suspendedFocus, restoreFocusSnapshot]);

  const applyExpansionPreset = useCallback((preset: ExpansionPreset) => {
    const focused = focusRootId ? getRoadmapItem(focusRootId) ?? null : null;
    if (preset === "custom") return;
    if (preset === "collapse") { setStagesOnly(false); setExpanded(new Set()); return; }
    if (preset === "stages") {
      setStagesOnly(true);
      return;
    }
    setStagesOnly(false);
    if (preset === "all") {
      setExpanded(focused ? collectExpandableIds(focused) : getAllExpandableIds());
      return;
    }
    const depth = typeof preset === "number" ? preset : 0;
    setExpanded(expansionAtDepth(depth, focused ? [focused] : mainSequence));
  }, [focusRootId]);

  const revealNode = useCallback(
    (item: RoadmapItem) => {
      if (focusRootId && !isWithinBranch(item.id, focusRootId)) {
        setSuspendedFocus(captureFocusSnapshot(focusViewportRef.current));
        setFocusRootId(null);
      }
      const ancestors = getAncestorIds(item.id);

      const outsideFilter =
        filterResult.active && !filterResult.visibleIds.has(item.id);

      const restored = previousExpanded.current;

      if (outsideFilter) {
        setFilters(createEmptyFilters());
        previousExpanded.current = null;
        previousFilterView.current = null;
      }

      setStagesOnly(false);

      setExpanded((previous) => {
        const next = new Set(outsideFilter && restored ? restored : previous);

        for (const id of ancestors) {
          next.add(id);
        }

        return next;
      });

      setActive(item.id);

      setSelected(item);

      setMobileSidebar(false);

      setSearchOpen(false);

      requestFocus(item.id);
    },
    [filterResult, requestFocus, focusRootId, captureFocusSnapshot],
  );

  const handleNavigation = useCallback((item:RoadmapItem|null,snapshot?:WorkspaceNavigationSnapshot|null,target?:{nodeId:string;tab:InspectorTab}|null) => {
    if(!item){setSelected(null);setSearchNavigationTarget(null);return;}
    if(snapshot)restoreWorkspaceSnapshot(snapshot);else revealNode(item);
    const selectedId=snapshot?.selectedId&&getRoadmapItem(snapshot.selectedId)?snapshot.selectedId:item.id;
    const tab=snapshot?.inspectorTab??target?.tab??"overview";
    setInspectorTab(tab);searchNavigationKey.current+=1;setSearchNavigationTarget({nodeId:selectedId,tab,key:searchNavigationKey.current});
  },[restoreWorkspaceSnapshot,revealNode]);

  const {
    navigate: navigateToNode,

    record: recordNode,

    clear: clearNavigation,
    updateTab: updateNavigationTab,

    goBack,

    goForward,

    canGoBack,

    canGoForward,
  } = useInspectorNavigation<WorkspaceNavigationSnapshot>(handleNavigation,captureWorkspaceSnapshot);

  const toggleSidebar = useCallback(() => {
    if (mobile) {
      setMobileSidebar((previous) => !previous);

      return;
    }

    setDesktopSidebar((previous) => !previous);
  }, [mobile, setDesktopSidebar]);

  const inspectNode = useCallback(
    (item: RoadmapItem) => {
      setActive(item.id);

      setSelected(item);

      setMobileSidebar(false);

      recordNode(item);
    },
    [recordNode],
  );

  const closeInspector = useCallback(() => {
    setSelected(null);

    clearNavigation();
  }, [clearNavigation]);

  const goToRoadmapRoot = useCallback(() => {
    if (focusRootId && focusHistoryRef.current.length) { restoreFocusStack(true); return; }
    if (suspendedFocus) { setSuspendedFocus(null); updateFocusHistory([]); }
    setSelected(null);
    setActive(rootItem.id);
    setMobileSidebar(false);
    setStagesOnly(false);
    if (filterResult.active) {
      setFilters(createEmptyFilters());
      const restored = previousExpanded.current;
      if (restored) setExpanded(new Set(restored));
      previousExpanded.current = null;
      previousFilterView.current = null;
    }
    clearNavigation();
    requestFocus(rootItem.id);
  }, [clearNavigation, filterResult.active, requestFocus, focusRootId, suspendedFocus, restoreFocusStack, updateFocusHistory]);

  const openProjectOverview = useCallback(() => {
    setOverviewOpen(true);
    setMobileSidebar(false);
    setSearchOpen(false);
    setHelpOpen(false);
    setFiltersOpen(false);
  }, []);

  const applyFilters = useCallback(
    (nextFilters: RoadmapFilters) => {
      const nextResult = filterRoadmap(nextFilters, focusRootId ?? undefined);
      const restoreSnapshot = nextResult.active ? null : previousFilterView.current;

      if (nextResult.active && !filterResult.active) {
        previousExpanded.current = new Set(expanded);
        previousFilterView.current = {expanded:[...expanded],stagesOnly,selectedId:selected?.id??null,active,inspectorTab,viewport:focusViewportRef.current};
      }

      if (nextResult.active) {
        setExpanded(new Set(nextResult.expandedIds));
      } else {
        const snapshot=previousFilterView.current;
        const restored = previousExpanded.current;
        if(snapshot){
          setExpanded(new Set(snapshot.expanded.filter(id=>getRoadmapItem(id))));
          setStagesOnly(snapshot.stagesOnly);
          setSelected(snapshot.selectedId?getRoadmapItem(snapshot.selectedId)??null:null);
          setActive(getRoadmapItem(snapshot.active)?snapshot.active:focusRootId??rootItem.id);
          setInspectorTab(snapshot.inspectorTab);
          focusViewportRef.current=snapshot.viewport;
          restoreSequence.current+=1;
          setRestoreViewport({key:restoreSequence.current,viewport:snapshot.viewport});
        }else if (restored) setExpanded(new Set(restored));
        previousExpanded.current = null;
        previousFilterView.current=null;
      }

      setFilters(nextFilters);

      if(nextResult.active){setStagesOnly(false);setSelected(null);setActive(focusRootId??rootItem.id);}

      setFiltersOpen(false);

      clearNavigation();

      if(nextResult.active)requestFocus(nextResult.count>0?"__FIT__":focusRootId??rootItem.id);
      else if(!restoreSnapshot)requestFocus(focusRootId??rootItem.id);
    },
    [expanded, filterResult.active, clearNavigation, requestFocus, focusRootId],
  );

  const selectVisibleParent = useCallback(
    (item: RoadmapItem) => {
      setActive(item.id);

      if (selected) {
        setSelected(item);

        recordNode(item);
      }
    },
    [selected, recordNode],
  );

  const operateBranch = useCallback((item: RoadmapItem, action: "expand-children" | "expand-all" | "collapse" | "collapse-others") => {
    setStagesOnly(false);
    if (action === "collapse" && active !== item.id && isWithinBranch(active, item.id)) {
      setActive(item.id);
      if (selected) { setSelected(item); recordNode(item); }
    } else if (action === "collapse-others" && !isWithinBranch(active, item.id)) {
      setActive(item.id);
      if (selected) { setSelected(item); recordNode(item); }
    }
    setExpanded((previous) => branchExpansion(previous, item, action));
  }, [active, selected, recordNode]);

  const toggleNode = useCallback(
    (id: string) => {
      if (filterResult.active && !filterResult.expandedIds.has(id)) {
        return;
      }

      if (
        !stagesOnly &&
        expanded.has(id) &&
        getAncestorIds(active).includes(id)
      ) {
        const parent = getRoadmapItem(id);

        if (parent) {
          selectVisibleParent(parent);
        }
      }

      setStagesOnly(false);

      setExpanded((previous) => {
        const next = new Set(previous);

        if (next.has(id) && !stagesOnly) {
          next.delete(id);
        } else {
          next.add(id);
        }

        return next;
      });
    },
    [active, expanded, stagesOnly, filterResult, selectVisibleParent],
  );

  const expandAll = useCallback(() => {
    setStagesOnly(false);
    const focused = focusRootId ? getRoadmapItem(focusRootId) : null;
    setExpanded(focused ? collectExpandableIds(focused) : filterResult.active ? new Set(filterResult.expandedIds) : getAllExpandableIds());
  }, [filterResult, focusRootId]);

  const collapseAll = useCallback(() => {
    setStagesOnly(false);
    setExpanded(new Set());
    if (focusRootId) return;
    const section = getRoadmapItem(getSectionId(active));

    if (section) {
      selectVisibleParent(section);

      requestFocus(section.id);
    }
  }, [active, selectVisibleParent, requestFocus, focusRootId]);

  const toggleStagesOnly = useCallback(() => {
    if (stagesOnly) {
      setStagesOnly(false);

      return;
    }

    if (filterResult.active) {
      setFilters(createEmptyFilters());

      if (previousExpanded.current) {
        setExpanded(new Set(previousExpanded.current));
      }

      previousExpanded.current = null;
    }

    setStagesOnly(true);

    const section = getRoadmapItem(getSectionId(active));

    if (section?.type === "stage") {
      selectVisibleParent(section);

      requestFocus(section.id);

      return;
    }

    setSelected(null);

    setActive(rootItem.id);

    clearNavigation();

    requestFocus(rootItem.id);
  }, [
    active,

    filterResult.active,

    stagesOnly,

    selectVisibleParent,

    clearNavigation,

    requestFocus,
  ]);

  const focusCurrentStage = useCallback(() => {
    const stage = getRoadmapItem(projectConfig.currentStageId);

    if (!stage) {
      goToRoadmapRoot();

      return;
    }

    if (filterResult.active && !filterResult.visibleIds.has(stage.id)) {
      setFilters(createEmptyFilters());

      setExpanded(new Set(previousExpanded.current ?? []));

      previousExpanded.current = null;
    }

    setSelected(null);

    setMobileSidebar(false);

    setActive(stage.id);

    setStagesOnly(false);

    clearNavigation();

    requestFocus(stage.id);
  }, [filterResult, clearNavigation, goToRoadmapRoot, requestFocus]);

  const openSearch = useCallback(() => {
    setMobileSidebar(false);

    setHelpOpen(false);

    setFiltersOpen(false);

    setSearchOpen(true);
  }, []);

  const openHelp = useCallback(() => {
    setMobileSidebar(false);

    setSearchOpen(false);

    setFiltersOpen(false);

    setHelpOpen(true);
  }, []);

  const toggleGrid = useCallback(() => {
    setGrid((previous) => !previous);
  }, [setGrid]);

  const toggleMinimap = useCallback(() => {
    setMinimap((previous) => !previous);
  }, [setMinimap]);

  const focusRoot = focusRootId ? getRoadmapItem(focusRootId) ?? null : null;
  useEffect(() => {
    if (focusRootId && !focusRoot) {
      if (focusHistoryRef.current.length) restoreFocusStack(true);
      else setFocusRootId(null);
    }
  }, [focusRootId, focusRoot, restoreFocusStack]);
  const focusTrail = useMemo(() => focusRoot ? [...getAncestorIds(focusRoot.id).map((id) => getRoadmapItem(id)).filter((item): item is RoadmapItem => Boolean(item && item.type !== "root")), focusRoot] : [], [focusRoot]);
  const focusProgress = useMemo(() => focusRoot ? localProgress(focusRoot) : null, [focusRoot]);
  const expansionPreset = useMemo(() => expansionPresetFor(expanded, focusRoot, stagesOnly), [expanded, focusRoot, stagesOnly]);

  const visibleCount = useMemo(() => {
    if (focusRoot) {
      let count = 0;
      const visit = (item: RoadmapItem) => {
        if (filterResult.active && !filterResult.visibleIds.has(item.id) && item.id !== focusRoot.id) return;
        count++;
        if (expanded.has(item.id)) for (const child of item.children ?? []) visit(child);
      };
      visit(focusRoot);
      return count;
    }
    const visible = getVisibleItems(expanded, stagesOnly);
    if (!filterResult.active) return visible.length;
    return visible.filter((item) => filterResult.visibleIds.has(item.id)).length;
  }, [focusRoot, expanded, stagesOnly, filterResult]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.isComposing) {
        return;
      }

      const key = event.key.toLowerCase();

      const modifier = event.ctrlKey || event.metaKey;

      if (searchOpen || helpOpen || filtersOpen || overviewOpen) {
        return;
      }

      if (modifier && key === "k") {
        event.preventDefault();

        openSearch();

        return;
      }

      const target = event.target as HTMLElement | null;

      const isInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if (isInput) {
        return;
      }

      if (modifier && key === "b") {
        event.preventDefault();

        toggleSidebar();

        return;
      }

      if (!modifier && !event.altKey && key === "f" && fullscreenSupported) {
        event.preventDefault();

        void toggleFullscreen();

        return;
      }

      if (!modifier && event.key === "?") {
        event.preventDefault();

        openHelp();

        return;
      }

      if (event.key === "Escape") {
        if (document.querySelector(".slb-node-context-menu") || (document.activeElement as HTMLElement | null)?.closest("[role=menu]")) return;
        if (mobileSidebar) { setMobileSidebar(false); return; }
        if (selected) { closeInspector(); return; }
        if (focusRootId) { restoreFocusStack(false); return; }
        if (suspendedFocus) { returnToSuspendedFocus(); return; }
        if (focusHistoryRef.current.length) restoreFocusStack(false);
      }
    }

    window.addEventListener(
      "keydown",

      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        "keydown",

        handleKeyDown,
      );
    };
  }, [
    searchOpen,

    helpOpen,

    overviewOpen,

    filtersOpen,

    fullscreenSupported,

    toggleFullscreen,

    toggleSidebar,

    openSearch,

    openHelp,

    mobileSidebar,

    selected,

    closeInspector,
    focusRootId,
    suspendedFocus,
    restoreFocusStack,
    returnToSuspendedFocus,
  ]);

  return (
    <TooltipProvider>
      <ReactFlowProvider>
        <div className="app-shell">
          <Header
            sidebarOpen={sidebarOpen}
            fullscreen={isFullscreen}
            fullscreenSupported={fullscreenSupported}
            fullscreenError={fullscreenError}
            onToggleSidebar={toggleSidebar}
            onSearch={openSearch}
            onFullscreen={toggleFullscreen}
            onHelp={openHelp}
            onRoadmapRoot={goToRoadmapRoot}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onBack={goBack}
            onForward={goForward}
          />

          <main className="workspace">
            {mobile && mobileSidebar && (
              <button
                type="button"
                className="mobile-backdrop"
                aria-label="Close sidebar"
                onClick={() => {
                  setMobileSidebar(false);
                }}
              />
            )}

            {sidebarOpen && (
              <Sidebar
                active={getSectionId(active)}
                onSelect={navigateToNode}
                onRoadmapRoot={goToRoadmapRoot}
                onProjectOverview={openProjectOverview}
                projectOverviewOpen={overviewOpen}
              />
            )}

            <RoadmapCanvas
              expanded={expanded}
              active={active}
              focusRoot={focusRoot}
              focusTrail={focusTrail}
              focusProgress={focusProgress}
              expansionPreset={expansionPreset}
              suspendedFocusTitle={suspendedFocus?.focusRootId ? getRoadmapItem(suspendedFocus.focusRootId)?.title ?? null : null}
              restoreViewport={restoreViewport}
              focusId={focus.id}
              focusKey={focus.key}
              grid={grid}
              minimap={minimap}
              connectionSettings={connectionSettings}
              onConnectionSettingsChange={setConnectionSettings}
              stagesOnly={stagesOnly}
              filters={filters}
              filterResult={filterResult}
              filtersOpen={filtersOpen}
              onFiltersOpen={setFiltersOpen}
              onApplyFilters={applyFilters}
              onToggle={toggleNode}
              onFocusBranch={focusBranch}
              onExitFocus={() => restoreFocusStack(true)}
              onReturnFocus={returnToSuspendedFocus}
              onExpansionPreset={applyExpansionPreset}
              onBranchOperation={operateBranch}
              onViewportChange={handleViewportChange}
              onInspect={inspectNode}
              onGrid={toggleGrid}
              onMinimap={toggleMinimap}
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
              onStagesOnly={toggleStagesOnly}
              onCurrentStage={focusCurrentStage}
            />

            {selected && (
              <Inspector
                item={selected}
                onClose={closeInspector}
                onNavigate={navigateToNode}
                onBack={goBack}
                onForward={goForward}
                canGoBack={canGoBack}
                canGoForward={canGoForward}
                initialTab={inspectorTab}
                onTabChange={(tab)=>{setInspectorTab(tab);updateNavigationTab(tab)}}
                searchTarget={searchNavigationTarget}
                restoreScroll={restoreInspector}
              />
            )}
          </main>

          <StatusBar visibleNodes={visibleCount} selectedId={selected?.id} focusActive={Boolean(focusRoot)} />

          <RoadmapSearch
            open={searchOpen}
            onOpenChange={setSearchOpen}
            onSelect={(item, targetTab) => { navigateToNode(item,targetTab); }}
            onApplyFilters={(conditions) => { const next=convertSearchFilters(conditions); if(next)applyFilters(next); setSearchOpen(false); }}
            recentItems={recentItems}
            onClearRecent={clearRecent}
          />

          <ShortcutDialog
            open={helpOpen}
            onOpenChange={setHelpOpen}
            fullscreenSupported={fullscreenSupported}
          />

          <ProjectOverview
            open={overviewOpen}
            onOpenChange={setOverviewOpen}
            onSelect={(item, tab) => { navigateToNode(item,tab); }}
          />
        </div>
      </ReactFlowProvider>
    </TooltipProvider>
  );
}
