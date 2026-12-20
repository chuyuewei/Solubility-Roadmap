import {
  ChevronRight,
  CircleHelp,
  Maximize,
  Minimize,
  PanelLeft,
  Search,
} from "lucide-react";

import { ProjectMark } from "@/components/branding/ProjectMark";

import { Button } from "@/components/ui/button";

import { Hint } from "@/components/ui/tooltip";

import { projectConfig } from "@/config/project";
import { getPrimaryModifierLabel } from "@/lib/keyboard";

interface HeaderProps {
  sidebarOpen: boolean;

  fullscreen: boolean;

  fullscreenSupported: boolean;
  fullscreenError: string | null;

  onToggleSidebar: () => void;

  onSearch: () => void;

  onFullscreen: () => void;

  onHelp: () => void;

  onRoadmapRoot: () => void;
}

export function Header({
  sidebarOpen,
  fullscreen,
  fullscreenSupported,
  fullscreenError,
  onToggleSidebar,
  onSearch,
  onFullscreen,
  onHelp,
  onRoadmapRoot,
}: HeaderProps) {
  const modifierLabel = getPrimaryModifierLabel();

  return (
    <header className="workspace-header">
      <div className="workspace-header-left">
        <Hint
          label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
          shortcut={`${modifierLabel} B`}
        >
          <Button
            size="icon"
            variant="ghost"
            className="workspace-icon-button"
            aria-label="Toggle sidebar"
            aria-pressed={sidebarOpen}
            onClick={onToggleSidebar}
          >
            <PanelLeft size={16} strokeWidth={1.7} />
          </Button>
        </Hint>

        <div className="header-divider" />

        <button
          type="button"
          className="workspace-brand"
          onClick={onRoadmapRoot}
          aria-label="Go to roadmap overview"
        >
          <ProjectMark size={23} className="text-foreground" />

          <span>{projectConfig.displayName}</span>
        </button>

        <div className="workspace-breadcrumb">
          <ChevronRight size={12} strokeWidth={1.5} />

          <span>Development</span>

          <ChevronRight size={12} strokeWidth={1.5} />

          <span className="breadcrumb-active">Roadmap</span>
        </div>
      </div>

      <div className="workspace-header-right">
        <button
          type="button"
          className="workspace-search"
          onClick={onSearch}
          aria-label="Search roadmap"
        >
          <Search size={14} strokeWidth={1.8} />

          <span>Search roadmap...</span>

          <kbd>{modifierLabel} K</kbd>
        </button>

        <div className="header-divider" />

        <Hint label={fullscreenError ?? (fullscreenSupported ? (fullscreen ? "Exit fullscreen" : "Enter fullscreen") : "Fullscreen unavailable in this preview") } shortcut={fullscreenSupported ? "F" : undefined}>
          <Button
            size="icon"
            variant="ghost"
            className="workspace-icon-button"
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            aria-pressed={fullscreen}
            aria-disabled={!fullscreenSupported}
            title={!fullscreenSupported ? "Fullscreen unavailable in this preview" : undefined}
            onClick={() => { if (fullscreenSupported) onFullscreen(); }}
          >
            {fullscreen ? <Minimize size={16} strokeWidth={1.7} /> : <Maximize size={16} strokeWidth={1.7} />}
          </Button>
        </Hint>

        <Hint label="Keyboard shortcuts" shortcut="?">
          <Button
            size="icon"
            variant="ghost"
            className="workspace-icon-button"
            aria-label="Keyboard shortcuts"
            onClick={onHelp}
          >
            <CircleHelp size={17} strokeWidth={1.7} />
          </Button>
        </Hint>
      </div>
    </header>
  );
}
