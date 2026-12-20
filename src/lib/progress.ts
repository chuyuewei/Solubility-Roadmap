import type {
  RoadmapItem,
  RoadmapStatus,
} from "@/types/roadmap";

export const statusLabels: Record<RoadmapStatus, string> = {
  not_started: "Not Started",
  in_progress: "In Progress",
  review: "Under Review",
  testing: "Testing",
  completed: "Completed",
  blocked: "Blocked",
  on_hold: "On Hold",
};

export function getProgress(items: RoadmapItem[]) {
  let total = 0;
  let completed = 0;

  const visited = new Set<string>();

  function visit(item: RoadmapItem) {
    if (visited.has(item.id)) return;

    visited.add(item.id);

    if (item.children?.length) {
      item.children.forEach(visit);
      return;
    }

    if (item.type !== "task") return;
    total++;
    if (item.status === "completed") completed++;
  }

  items.forEach(visit);

  return {
    total,
    completed,
    percentage: total
      ? Math.round((completed / total) * 100)
      : 0,
  };
}
