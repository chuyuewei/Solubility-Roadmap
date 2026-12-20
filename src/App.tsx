import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ReactFlowProvider } from "@xyflow/react";

import { Header } from "@/components/layout/Header";

import { Sidebar } from "@/components/layout/Sidebar";

import { StatusBar } from "@/components/layout/StatusBar";

import { ShortcutDialog } from "@/components/layout/ShortcutDialog";

import { RoadmapCanvas } from "@/components/roadmap/RoadmapCanvas";

import { RoadmapSearch } from "@/components/roadmap/RoadmapSearch";

import { Inspector } from "@/components/inspector/Inspector";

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
  getRoadmapItem,
  getSectionId,
  getVisibleItems,
  rootItem,
} from "@/lib/roadmap-index";

import {
  createEmptyFilters,
  filterRoadmap,
  type RoadmapFilters,
} from "@/lib/roadmap-filters";

import type { RoadmapItem } from "@/types/roadmap";

import "@/styles/workspace.css";
import "@/styles/canvas.css";
import "@/styles/search.css";

interface FocusRequest {
  id: string;

  key: number;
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

  const [minimap, setMinimap] = usePreference<boolean>(
    "show-minimap",

    projectConfig.roadmap.showMinimap,
  );

  const [grid, setGrid] = usePreference<boolean>(
    "show-grid",

    projectConfig.roadmap.showGrid,
  );

  const [dependencies, setDependencies] = usePreference<boolean>(
    "show-dependencies",

    true,
  );

  const [selected, setSelected] = useState<RoadmapItem | null>(null);

  const [active, setActive] = useState(rootItem.id);

  const [searchOpen, setSearchOpen] = useState(false);

  const [helpOpen, setHelpOpen] = useState(false);

  const [overviewOpen, setOverviewOpen] = useState(false);

  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState<RoadmapFilters>(createEmptyFilters);

  const filterResult = useMemo(
    () => filterRoadmap(filters),

    [filters],
  );

  const [stagesOnly, setStagesOnly] = useState(false);

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const previousExpanded = useRef<Set<string> | null>(null);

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
  } = useFullscreen();

  const sidebarOpen = mobile ? mobileSidebar : desktopSidebar;

  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");

    function handleChange(event: MediaQueryListEvent) {
      setMobile(event.matches);

      setMobileSidebar(false);
    }

    media.addEventListener(
      "change",

      handleChange,
    );

    return () => {
      media.removeEventListener(
        "change",

        handleChange,
      );
    };
  }, []);

  useEffect(() => {
    if (selected) {
      rememberNode(selected.id);
    }
  }, [selected, rememberNode]);

  const requestFocus = useCallback((id: string) => {
    setFocus((previous) => ({
      id,

      key: previous.key + 1,
    }));
  }, []);

  const revealNode = useCallback(
    (item: RoadmapItem) => {
      const ancestors = getAncestorIds(item.id);

      const outsideFilter =
        filterResult.active && !filterResult.visibleIds.has(item.id);

      const restored = previousExpanded.current;

      if (outsideFilter) {
        setFilters(createEmptyFilters());

        previousExpanded.current = null;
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
    [filterResult, requestFocus],
  );

  const {
    navigate: navigateToNode,

    record: recordNode,

    clear: clearNavigation,

    goBack,

    goForward,

    canGoBack,

    canGoForward,
  } = useInspectorNavigation(revealNode);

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
    setSelected(null);
    setActive(rootItem.id);
    setMobileSidebar(false);
    setStagesOnly(false);
    if (filterResult.active) {
      setFilters(createEmptyFilters());
      const restored = previousExpanded.current;
      if (restored) setExpanded(new Set(restored));
      previousExpanded.current = null;
    }
    clearNavigation();
    requestFocus(rootItem.id);
  }, [clearNavigation, filterResult.active, requestFocus]);

  const openProjectOverview = useCallback(() => {
    setOverviewOpen(true);
    setMobileSidebar(false);
    setSearchOpen(false);
    setHelpOpen(false);
    setFiltersOpen(false);
  }, []);

  const applyFilters = useCallback(
    (nextFilters: RoadmapFilters) => {
      const nextResult = filterRoadmap(nextFilters);

      if (nextResult.active && !filterResult.active) {
        previousExpanded.current = new Set(expanded);
      }

      if (nextResult.active) {
        setExpanded(new Set(nextResult.expandedIds));
      } else {
        const restored = previousExpanded.current;

        if (restored) {
          setExpanded(new Set(restored));
        }

        previousExpanded.current = null;
      }

      setFilters(nextFilters);

      setStagesOnly(false);

      setSelected(null);

      setActive(rootItem.id);

      setFiltersOpen(false);

      clearNavigation();

      requestFocus(
        nextResult.active && nextResult.count > 0 ? "__FIT__" : rootItem.id,
      );
    },
    [expanded, filterResult.active, clearNavigation, requestFocus],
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

    setExpanded(
      filterResult.active
        ? new Set(filterResult.expandedIds)
        : getAllExpandableIds(),
    );
  }, [filterResult]);

  const collapseAll = useCallback(() => {
    setStagesOnly(false);

    setExpanded(new Set());

    const section = getRoadmapItem(getSectionId(active));

    if (section) {
      selectVisibleParent(section);

      requestFocus(section.id);
    }
  }, [active, selectVisibleParent, requestFocus]);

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

  const toggleDependencies = useCallback(() => {
    setDependencies((previous) => !previous);
  }, [setDependencies]);

  const visibleCount = useMemo(() => {
    const visible = getVisibleItems(
      expanded,

      stagesOnly,
    );

    if (!filterResult.active) {
      return visible.length;
    }

    return visible.filter((item) => filterResult.visibleIds.has(item.id))
      .length;
  }, [expanded, stagesOnly, filterResult]);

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
        if (mobileSidebar) {
          setMobileSidebar(false);

          return;
        }

        if (selected) {
          closeInspector();
        }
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
  ]);

  return (
    <TooltipProvider>
      <ReactFlowProvider>
        <div className="app-shell">
          <Header
            sidebarOpen={sidebarOpen}
            fullscreen={isFullscreen}
            fullscreenSupported={fullscreenSupported}
            onToggleSidebar={toggleSidebar}
            onSearch={openSearch}
            onFullscreen={toggleFullscreen}
            onHelp={openHelp}
            onRoadmapRoot={goToRoadmapRoot}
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
              />
            )}

            <RoadmapCanvas
              expanded={expanded}
              active={active}
              focusId={focus.id}
              focusKey={focus.key}
              grid={grid}
              minimap={minimap}
              dependencies={dependencies}
              stagesOnly={stagesOnly}
              filters={filters}
              filterResult={filterResult}
              filtersOpen={filtersOpen}
              onFiltersOpen={setFiltersOpen}
              onApplyFilters={applyFilters}
              onToggle={toggleNode}
              onInspect={inspectNode}
              onGrid={toggleGrid}
              onMinimap={toggleMinimap}
              onDependencies={toggleDependencies}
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
              />
            )}
          </main>

          <StatusBar visibleNodes={visibleCount} selectedId={selected?.id} />

          <RoadmapSearch
            open={searchOpen}
            onOpenChange={setSearchOpen}
            onSelect={navigateToNode}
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
            onSelect={navigateToNode}
          />
        </div>
      </ReactFlowProvider>
    </TooltipProvider>
  );
}
