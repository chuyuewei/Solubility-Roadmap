import { useCallback, useEffect, useRef, useState } from "react";

import { getRoadmapItem } from "@/lib/roadmap-index";

import type { RoadmapItem } from "@/types/roadmap";

interface HistoryState {
  entries: string[];

  index: number;
}

function readNodeId(): string | null {
  const hash = window.location.hash.slice(1);

  const params = new URLSearchParams(hash);

  return params.get("node");
}

export function getNodeDirectLink(id: string): string {
  const url = new URL(window.location.href);

  const hash = new URLSearchParams();

  hash.set("node", id);

  url.hash = hash.toString();

  return url.toString();
}

function updateNodeUrl(id: string | null) {
  const url = new URL(window.location.href);

  if (id) {
    const hash = new URLSearchParams();

    hash.set("node", id);

    url.hash = hash.toString();
  } else {
    url.hash = "";
  }

  window.history.replaceState(window.history.state, "", url);
}

export function useInspectorNavigation(
  onNavigate: (item: RoadmapItem) => void,
) {
  const [history, setHistory] = useState<HistoryState>({
    entries: [],

    index: -1,
  });

  const historyRef = useRef<HistoryState>({
    entries: [],

    index: -1,
  });

  const navigateRef = useRef(onNavigate);

  useEffect(() => {
    navigateRef.current = onNavigate;
  }, [onNavigate]);

  const commitHistory = useCallback((next: HistoryState) => {
    historyRef.current = next;

    setHistory(next);
  }, []);

  const record = useCallback(
    (item: RoadmapItem) => {
      const previous = historyRef.current;

      if (previous.entries[previous.index] === item.id) {
        updateNodeUrl(item.id);

        return;
      }

      const entries = previous.entries.slice(0, previous.index + 1);

      entries.push(item.id);

      /*
       * Bound inspector navigation memory.
       */
      if (entries.length > 100) {
        entries.shift();
      }

      commitHistory({
        entries,

        index: entries.length - 1,
      });

      updateNodeUrl(item.id);
    },
    [commitHistory],
  );

  const navigate = useCallback(
    (item: RoadmapItem) => {
      record(item);

      navigateRef.current(item);
    },
    [record],
  );

  const goBack = useCallback(() => {
    const previous = historyRef.current;

    if (previous.index <= 0) {
      return;
    }

    const index = previous.index - 1;

    const item = getRoadmapItem(previous.entries[index]);

    if (!item) {
      return;
    }

    commitHistory({
      ...previous,

      index,
    });

    updateNodeUrl(item.id);

    navigateRef.current(item);
  }, [commitHistory]);

  const goForward = useCallback(() => {
    const previous = historyRef.current;

    if (previous.index >= previous.entries.length - 1) {
      return;
    }

    const index = previous.index + 1;

    const item = getRoadmapItem(previous.entries[index]);

    if (!item) {
      return;
    }

    commitHistory({
      ...previous,

      index,
    });

    updateNodeUrl(item.id);

    navigateRef.current(item);
  }, [commitHistory]);

  const clear = useCallback(() => {
    commitHistory({
      entries: [],

      index: -1,
    });

    updateNodeUrl(null);
  }, [commitHistory]);

  useEffect(() => {
    function handleLocation() {
      const id = readNodeId();

      if (!id) {
        return;
      }

      const item = getRoadmapItem(id);

      if (!item) {
        console.warn(`[Roadmap] Unknown node ID: ${id}`);

        return;
      }

      navigate(item);
    }

    handleLocation();

    window.addEventListener("hashchange", handleLocation);

    return () => {
      window.removeEventListener("hashchange", handleLocation);
    };
  }, [navigate]);

  return {
    navigate,

    record,

    goBack,

    goForward,

    clear,

    canGoBack: history.index > 0,

    canGoForward:
      history.index >= 0 && history.index < history.entries.length - 1,
  };
}
