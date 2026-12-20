import type { RoadmapItem } from "@/types/roadmap";
import { adoptedSources, collectProvenanceIssues, safePublicUrl } from "./asset-provenance.ts";
import type { RoadmapIndex } from "@/lib/roadmap-index";

const clean = (value: string) => value.replace(/\r\n?/g, "\n").trim();
const bullets = (values?: readonly string[]) => values?.map(value => clean(value)).filter(Boolean).map(value => `- ${value}`).join("\n") ?? "";
const statusLabel = (status: string) => status.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
const safeUrl = (value: string) => { try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:" ? url.href : ""; } catch { return ""; } };

export function formatDevelopmentBrief(item: RoadmapItem, index: Pick<RoadmapIndex, "byId" | "parentById" | "relationships">): string {
  const isAsset = item.type === "asset";
  const sections = [isAsset ? "# SOLUBILITY — Asset Development Brief" : "# SOLUBILITY — Development Brief", "", `## ${isAsset ? "Asset Identity" : item.type === "milestone" ? "Milestone" : "Task"}`, "", item.title, `ID: ${item.id}`, `Type: ${statusLabel(item.type)}`, `Status: ${statusLabel(item.status)}`];
  if (item.priority) sections.push(`Priority: ${item.priority}`);
  if (item.version) sections.push(`Target Version: ${item.version}`);
  sections.push("", "## Project Context", "", "Project: Solubility", "Platform: Roblox");
  const path: string[] = []; let id: string | undefined = item.id; const seen = new Set<string>();
  while (id && !seen.has(id)) { seen.add(id); const node = index.byId.get(id); if (node && node.id !== "ROOT") path.unshift(node.title); id = index.parentById.get(id); }
  if (path.length) sections.push("", "## Structural Path", "", path.join(" > "));
  if (item.type === "asset" && item.asset) {
    const asset = item.asset;
    const fields: Array<[string, string | undefined]> = [["Category", asset.category], ["Subcategory", asset.subcategory], ["Acquisition", asset.acquisitionMethod ?? asset.acquisition?.join(", ")], ["Production Method", asset.productionMethod], ["Price Status", asset.price?.status], ["Reusability", asset.reusability], ["Placeholder Policy", asset.placeholderPolicy ?? (asset.placeholder ? "temporary placeholder" : undefined)], ["Lifecycle", asset.lifecycle], ["Asset Version", asset.assetVersion], ["License Status", asset.sources?.map(source => source.licenseStatus).filter(Boolean).join(", ") || (asset.license?.verified ? "verified" : asset.license ? "unverified" : undefined)]];
    const present = fields.filter(([, value]) => value);
    if (present.length) sections.push("", "## Asset Information", "", ...present.map(([key, value]) => `- ${key}: ${value}`));
    const specs = asset.technical;
    if (specs) {
      const specFields: Array<[string, string | undefined]> = [["Production Tool", specs.productionTool], ["Source Format", specs.sourceFormat], ["Export Format", specs.exportFormat], ["Triangle Budget", specs.triangleBudget?.toString()], ["Actual Triangles", specs.actualTriangles?.toString()], ["Texture Resolution", specs.textureResolution], ["Dimensions", specs.dimensions], ["Pivot", specs.pivot], ["Collision", specs.collision], ["Duration", specs.duration], ["Channels", specs.channels], ["Format", specs.format], ["Resolution", specs.resolution]];
      const rows = specFields.filter(([, value]) => value);
      if (rows.length) sections.push("", "## Technical Specifications", "", ...rows.map(([key, value]) => `- ${key}: ${value}`));
      const notes = bullets(specs.notes); if (notes) sections.push("", "### Specification Notes", "", notes);
    }
    const configuredKeywords = [...new Set([...(item.keywords ?? []), ...(asset.keywordGroups ?? []).flatMap(group => group.keywords)].map(value => value.trim()).filter(Boolean))];
    if (configuredKeywords.length) sections.push("", "## Configured Search Keywords", "", ...configuredKeywords.map(value => `- ${value}`));
    const sources = (asset.sources ?? []).map(source => [source.adopted ? "Adopted" : source.role === "candidate" ? "Candidate" : source.role ?? "Unselected", source.name ?? source.platform ?? "Source", source.author ? `by ${source.author}` : source.authors?.join(", ") ? `by ${source.authors.join(", ")}` : "", source.externalId ? `External ID: ${source.externalId}` : "", source.licenseName ? `Legacy license label: ${source.licenseName} (${source.licenseStatus ?? "unverified"})` : "", source.url && safeUrl(source.url) ? `<${safeUrl(source.url)}>` : ""].filter(Boolean).join(" — "));
    if (sources.length) sections.push("", "## Sources & License", "", ...sources.map(source => `- ${source}`));
    const licenses = asset.provenance?.licenses ?? [];
    if (licenses.length) sections.push("", "## License Records", "", ...licenses.map(license => `- ${license.name} — ${license.verification}${license.identifier ? ` (${license.identifier})` : ""}; applies to: ${license.sourceIds.join(", ") || "no linked source"}${safeUrl(license.url ?? "") ? `; ${safeUrl(license.url ?? "")}` : ""}`));
    const attributedSources = adoptedSources(item);
    if (attributedSources.length) {
      const permissions = licenses.flatMap(license => Object.entries(license.permissions ?? {}).map(([name, value]) => `- ${name}: ${value?.status ?? "Unknown"}${value?.conditions?.length ? ` — ${value.conditions.join("; ")}` : ""}`));
      if (permissions.length) sections.push("", "## Recorded Permissions", "", ...permissions);
      const issues = collectProvenanceIssues(item).filter(issue => issue.severity !== "info");
      if (issues.length) sections.push("", "## Outstanding Review Items", "", ...issues.map(issue => `- ${issue.title} — ${issue.action}`));
    }
  }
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
