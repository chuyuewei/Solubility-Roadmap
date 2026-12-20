import type { RoadmapItem } from "@/types/roadmap";
import type { RoadmapIndex } from "@/lib/roadmap-index";

const clean = (value: string) => value.replace(/\r\n?/g, "\n").trim();
const bullets = (values?: readonly string[]) => values?.map(value => clean(value)).filter(Boolean).map(value => `- ${value}`).join("\n") ?? "";
const statusLabel = (status: string) => status.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());

export function formatDevelopmentBrief(item: RoadmapItem, index: Pick<RoadmapIndex, "byId" | "parentById" | "relationships">): string {
  const sections = ["# SOLUBILITY — Development Brief", "", `## ${item.type === "milestone" ? "Milestone" : "Task"}`, "", item.title, `ID: ${item.id}`, `Type: ${statusLabel(item.type)}`, `Status: ${statusLabel(item.status)}`];
  if (item.priority) sections.push(`Priority: ${item.priority}`);
  if (item.version) sections.push(`Target Version: ${item.version}`);
  sections.push("", "## Project Context", "", "Project: Solubility", "Platform: Roblox");
  const path: string[] = []; let id: string | undefined = item.id; const seen = new Set<string>();
  while (id && !seen.has(id)) { seen.add(id); const node = index.byId.get(id); if (node && node.id !== "ROOT") path.unshift(node.title); id = index.parentById.get(id); }
  if (path.length) sections.push("", "## Structural Path", "", path.join(" > "));
  if (item.description.trim()) sections.push("", "## Description", "", clean(item.description));
  const fields: Array<[string, readonly string[] | undefined]> = [["Objectives", item.objectives], ["Requirements", item.requirements], ["Implementation Steps", item.implementation], ["Testing", undefined], ["Acceptance Criteria", item.acceptanceCriteria], ["Notes", item.notes]];
  for (const [heading, values] of fields) { const content = bullets(values); if (content) sections.push("", `## ${heading}`, "", content); }
  for (const relationType of ["required", "recommended", "asset"] as const) {
    const refs = index.relationships.incomingById.get(item.id)?.filter(relation => relation.type === relationType) ?? [];
    const unique = [...new Map(refs.map(relation => [relation.source, relation])).values()];
    if (!unique.length) continue;
    const heading = relationType === "required" ? "Required Dependencies" : relationType === "recommended" ? "Recommended Dependencies" : "Referenced Assets";
    const lines = unique.map(ref => { const target = index.byId.get(ref.source); return target ? `- ${target.title} — ${target.id} — ${statusLabel(target.status)}` : `- Unresolved reference: ${ref.source}`; });
    sections.push("", `## ${heading}`, "", ...lines);
  }
  if (item.children?.length) {
    sections.push("", "## Direct Subtasks", "");
    for (const child of item.children) sections.push(`- [${child.status === "completed" ? "x" : " "}] ${child.title} — ${child.id}${child.priority ? ` — ${child.priority}` : ""}${child.status !== "not_started" && child.status !== "completed" ? ` — ${statusLabel(child.status)}` : ""}`);
  }
  if (item.type === "milestone") {
    if (!item.scopeIds?.length) sections.push("", "## Scope", "", "Scope not configured");
    else sections.push("", "## Scope", "", ...[...new Set(item.scopeIds)].map(scopeId => { const target = index.byId.get(scopeId); return target ? `- ${target.title} — ${target.id} — ${statusLabel(target.status)}` : `- Unresolved reference: ${scopeId}`; }));
  }
  const resources = (item.resources ?? []).flatMap(resource => { try { const url = new URL(resource.url); return [url.protocol === "https:" || url.protocol === "http:" ? `- [${clean(resource.title).replace(/[\[\]]/g, "")}](${url.href})` : ""]; } catch { return []; } }).filter(Boolean);
  if (resources.length) sections.push("", "## Resources", "", ...resources);
  return sections.join("\n").trim() + "\n";
}
