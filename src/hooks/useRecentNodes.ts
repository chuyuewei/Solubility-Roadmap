import { useCallback, useMemo } from "react";

import { usePreference } from "@/hooks/usePreference";

import { getRoadmapItem } from "@/lib/roadmap-index";

import type { RoadmapItem } from "@/types/roadmap";

const MAX_RECENT_NODES = 15;

export function useRecentNodes() {
  const [savedIds, setSavedIds] = usePreference<string[]>(
    "recent-nodes",

    [],
  );

  const recentItems = useMemo(() => {
    if (!Array.isArray(savedIds)) {
      return [];
    }

    return [...new Set(savedIds.filter((id) => typeof id === "string"))]
      .map((id) => getRoadmapItem(id))
      .filter((item): item is RoadmapItem => item !== undefined)
      .slice(0, MAX_RECENT_NODES);
  }, [savedIds]);

  const rememberNode = useCallback(
    (id: string) => {
      if (!getRoadmapItem(id)) {
        return;
      }

      setSavedIds((previous) => {
        const valid = Array.isArray(previous) ? previous : [];

        if (valid[0] === id) {
          return valid;
        }

        return [
          id,

          ...valid.filter((entry) => typeof entry === "string" && entry !== id),
        ].slice(0, MAX_RECENT_NODES);
      });
    },
    [setSavedIds],
  );

  const clearRecent = useCallback(() => {
    setSavedIds([]);
  }, [setSavedIds]);

  return {
    recentItems,

    rememberNode,

    clearRecent,
  };
}
