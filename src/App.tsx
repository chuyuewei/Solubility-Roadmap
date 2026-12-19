import { useCallback, useEffect, useMemo, useState } from "react";

import { ReactFlowProvider } from "@xyflow/react";

import { Header } from "@/components/layout/Header";

import { Sidebar } from "@/components/layout/Sidebar";

import { StatusBar } from "@/components/layout/StatusBar";

import { ShortcutDialog } from "@/components/layout/ShortcutDialog";

import { RoadmapCanvas } from "@/components/roadmap/RoadmapCanvas";

import { RoadmapSearch } from "@/components/roadmap/RoadmapSearch";

import { Inspector } from "@/components/inspector/Inspector";

import { TooltipProvider } from "@/components/ui/tooltip";

import { useFullscreen } from "@/hooks/useFullscreen";

import { usePreference } from "@/hooks/usePreference";

import { stages } from "@/data/roadmap";

import { milestones } from "@/data/milestones";

import { rootItem } from "@/lib/layout";

import type { RoadmapItem } from "@/types/roadmap";

import "@/styles/workspace.css";

const allItems: RoadmapItem[] = [
  rootItem,

  ...stages.flatMap((stage) => [stage, ...(stage.children ?? [])]),

  ...milestones,
];

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT" ||
    target.isContentEditable
  );
}

export default function App() {
  // ------------------------------------------------------------
  // Workspace state
  // ------------------------------------------------------------

  const [mobile, setMobile] = useState(() => window.innerWidth <= 900);

  const [desktopSidebar, setDesktopSidebar] = usePreference(
    "desktop-sidebar",
    true,
  );

  const [mobileSidebar, setMobileSidebar] = useState(false);

  const sidebarOpen = mobile ? mobileSidebar : desktopSidebar;

  const [minimap, setMinimap] = usePreference("show-minimap", true);

  const [selected, setSelected] = useState<RoadmapItem | null>(null);

  const [active, setActive] = useState("ROOT");

  const [searchOpen, setSearchOpen] = useState(false);

  const [helpOpen, setHelpOpen] = useState(false);

  const [focus, setFocus] = useState({
    id: "ROOT",
    key: 0,
  });

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const {
    supported: fullscreenSupported,
    isFullscreen,
    toggleFullscreen,
  } = useFullscreen();

  // ------------------------------------------------------------
  // Responsive layout
  // ------------------------------------------------------------

  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");

    function updateLayout() {
      setMobile(media.matches);

      if (!media.matches) {
        setMobileSidebar(false);
      }
    }

    updateLayout();

    media.addEventListener("change", updateLayout);

    return () => {
      media.removeEventListener("change", updateLayout);
    };
  }, []);

  // ------------------------------------------------------------
  // Navigation
  // ------------------------------------------------------------

  const toggleSidebar = useCallback(() => {
    if (mobile) {
      setMobileSidebar((previous) => !previous);

      return;
    }

    setDesktopSidebar((previous) => !previous);
  }, [mobile, setDesktopSidebar]);

  const toggleNode = useCallback((id: string) => {
    setExpanded((previous) => {
      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }, []);

  const inspectNode = useCallback((item: RoadmapItem) => {
    setSelected(item);

    setActive(item.id);

    setMobileSidebar(false);
  }, []);

  const navigateToNode = useCallback((item: RoadmapItem) => {
    const parent = stages.find((stage) =>
      stage.children?.some((child) => child.id === item.id),
    );

    if (parent) {
      setExpanded((previous) => {
        const next = new Set(previous);

        next.add(parent.id);

        return next;
      });
    }

    setActive(item.id);

    setSelected(item);

    setMobileSidebar(false);

    setFocus((previous) => ({
      id: item.id,
      key: previous.key + 1,
    }));
  }, []);

  const goToOverview = useCallback(() => {
    setSelected(null);

    setActive("ROOT");

    setMobileSidebar(false);

    setFocus((previous) => ({
      id: "ROOT",
      key: previous.key + 1,
    }));
  }, []);

  const openSearch = useCallback(() => {
    setHelpOpen(false);

    setMobileSidebar(false);

    setSearchOpen(true);
  }, []);

  const openHelp = useCallback(() => {
    setSearchOpen(false);

    setMobileSidebar(false);

    setHelpOpen(true);
  }, []);

  // ------------------------------------------------------------
  // Keyboard shortcuts
  // ------------------------------------------------------------

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const modifier = event.ctrlKey || event.metaKey;

      const key = event.key.toLowerCase();

      if (event.repeat) {
        return;
      }

      if (modifier && key === "k") {
        event.preventDefault();

        openSearch();

        return;
      }

      if (searchOpen || helpOpen) {
        return;
      }

      if (isTypingTarget(event.target)) {
        return;
      }

      if (modifier && key === "b") {
        event.preventDefault();

        toggleSidebar();

        return;
      }

      if (key === "f" && !modifier && !event.altKey && fullscreenSupported) {
        event.preventDefault();

        void toggleFullscreen();

        return;
      }

      if (event.key === "?" && !modifier) {
        event.preventDefault();

        openHelp();

        return;
      }

      if (event.key === "Escape") {
        if (mobileSidebar) {
          setMobileSidebar(false);

          return;
        }

        setSelected(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    searchOpen,
    helpOpen,
    mobileSidebar,
    fullscreenSupported,
    toggleFullscreen,
    toggleSidebar,
    openSearch,
    openHelp,
  ]);

  // ------------------------------------------------------------
  // Visible node statistics
  // ------------------------------------------------------------

  const visibleNodes = useMemo(() => {
    let count = 1 + stages.length + milestones.length;

    for (const stage of stages) {
      if (expanded.has(stage.id)) {
        count += stage.children?.length ?? 0;
      }
    }

    return count;
  }, [expanded]);

  // ------------------------------------------------------------
  // Application
  // ------------------------------------------------------------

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
            onFullscreen={() => {
              void toggleFullscreen();
            }}
            onHelp={openHelp}
            onOverview={goToOverview}
          />

          <main className="workspace">
            {sidebarOpen && (
              <>
                {mobile && (
                  <button
                    type="button"
                    className="mobile-backdrop"
                    aria-label="Close navigation"
                    onClick={() => {
                      setMobileSidebar(false);
                    }}
                  />
                )}

                <Sidebar
                  active={active}
                  onSelect={navigateToNode}
                  onOverview={goToOverview}
                />
              </>
            )}

            <RoadmapCanvas
              expanded={expanded}
              active={active}
              focusId={focus.id}
              focusKey={focus.key}
              onToggle={toggleNode}
              onInspect={inspectNode}
              minimap={minimap}
              onMinimap={() => {
                setMinimap((previous) => !previous);
              }}
            />

            {selected && (
              <Inspector
                item={selected}
                allItems={allItems}
                onNavigate={navigateToNode}
                onClose={() => {
                  setSelected(null);
                }}
              />
            )}
          </main>

          <StatusBar visibleNodes={visibleNodes} selectedId={selected?.id} />

          <RoadmapSearch
            open={searchOpen}
            onOpenChange={setSearchOpen}
            items={allItems}
            onSelect={navigateToNode}
          />

          <ShortcutDialog
            open={helpOpen}
            onOpenChange={setHelpOpen}
            fullscreenSupported={fullscreenSupported}
          />
        </div>
      </ReactFlowProvider>
    </TooltipProvider>
  );
}
