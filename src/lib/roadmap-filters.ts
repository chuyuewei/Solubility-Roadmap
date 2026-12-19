import {
  allItems,
  getAncestorIds,
  getSectionId,
  rootItem,
} from "@/lib/roadmap-index";

import type {
  RoadmapItem,
  RoadmapPriority,
  RoadmapStatus,
  RoadmapType,
} from "@/types/roadmap";

export type FilterPriority = RoadmapPriority | "unassigned";

export interface RoadmapFilters {
  statuses: RoadmapStatus[];

  priorities: FilterPriority[];

  types: RoadmapType[];

  stage: string;

  version: string;
}

export interface FilterResult {
  active: boolean;

  count: number;

  matchedIds: Set<string>;

  visibleIds: Set<string>;

  expandedIds: Set<string>;
}

export function createEmptyFilters(): RoadmapFilters {
  return {
    statuses: [],

    priorities: [],

    types: [],

    stage: "",

    version: "",
  };
}

export const availableVersions = [
  ...new Set(
    allItems
      .map((item) => item.version)
      .filter((version): version is string => Boolean(version)),
  ),
].sort((a, b) =>
  a.localeCompare(
    b,

    "en",

    {
      numeric: true,
    },
  ),
);

export function getActiveFilterCount(filters: RoadmapFilters): number {
  return (
    filters.statuses.length +
    filters.priorities.length +
    filters.types.length +
    Number(Boolean(filters.stage)) +
    Number(Boolean(filters.version))
  );
}

export function matchesFilters(
  item: RoadmapItem,

  filters: RoadmapFilters,
): boolean {
  if (filters.statuses.length && !filters.statuses.includes(item.status)) {
    return false;
  }

  if (
    filters.priorities.length &&
    !filters.priorities.includes(item.priority ?? "unassigned")
  ) {
    return false;
  }

  if (filters.types.length && !filters.types.includes(item.type)) {
    return false;
  }

  if (filters.stage && getSectionId(item.id) !== filters.stage) {
    return false;
  }

  if (filters.version && item.version !== filters.version) {
    return false;
  }

  return true;
}

export function filterRoadmap(filters: RoadmapFilters): FilterResult {
  const active = getActiveFilterCount(filters) > 0;

  const matchedIds = new Set<string>();

  const visibleIds = new Set<string>();

  const expandedIds = new Set<string>();

  visibleIds.add(rootItem.id);

  for (const item of allItems) {
    if (item.id === rootItem.id) {
      continue;
    }

    if (active && !matchesFilters(item, filters)) {
      continue;
    }

    matchedIds.add(item.id);

    visibleIds.add(item.id);

    if (active) {
      for (const ancestorId of getAncestorIds(item.id)) {
        visibleIds.add(ancestorId);

        expandedIds.add(ancestorId);
      }
    }
  }

  return {
    active,

    count: matchedIds.size,

    matchedIds,

    visibleIds,

    expandedIds,
  };
}

export function toggleFilterValue<T>(
  values: T[],

  value: T,
): T[] {
  return values.includes(value)
    ? values.filter((entry) => entry !== value)
    : [...values, value];
}

export function createFilterPreset(
  preset: "incomplete" | "progress" | "blocked" | "critical" | "assets",
): RoadmapFilters {
  const filters = createEmptyFilters();

  switch (preset) {
    case "incomplete":
      filters.statuses = [
        "not_started",

        "in_progress",

        "review",

        "testing",

        "blocked",

        "on_hold",
      ];

      break;

    case "progress":
      filters.statuses = ["in_progress"];

      break;

    case "blocked":
      filters.statuses = ["blocked"];

      break;

    case "critical":
      filters.priorities = ["P0"];

      break;

    case "assets":
      filters.types = ["asset"];

      break;
  }

  return filters;
}
