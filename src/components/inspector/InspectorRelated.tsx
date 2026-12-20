import { AlertCircle, Link2 } from "lucide-react";
import { getBusinessRelationsForNode, getDependencyReadiness, getRoadmapItem, roadmapIndex } from "@/lib/roadmap-index";
import { InspectorEmpty, InspectorItemLink, InspectorSection } from "@/components/inspector/InspectorShared";
import type { RoadmapItem } from "@/types/roadmap";
import { calculateAssetImpact } from "@/lib/asset-lifecycle";

interface InspectorRelatedProps { item: RoadmapItem; onNavigate: (item: RoadmapItem) => void }
const LABELS: Record<string, string> = { required: "Required dependencies", recommended: "Recommended dependencies", asset: "Asset references / used by", integration: "Integrations", related: "Related nodes", milestoneScope: "Milestone scope", replacement: "Replacement" };
export function InspectorRelated({ item, onNavigate }: InspectorRelatedProps) {
  const relations = getBusinessRelationsForNode(item.id);
  const groups = new Map<string, RoadmapItem[]>();
  for (const relation of relations) {
    const otherId = relation.source === item.id ? relation.target : relation.source;
    const other = getRoadmapItem(otherId); if (!other) continue;
    const key = relation.type === "required" ? (relation.target === item.id ? "Required dependencies" : "Dependents") : relation.type === "asset" ? (relation.target === item.id ? "Asset consumers" : "Asset references") : LABELS[relation.type] ?? relation.type;
    const values = groups.get(key) ?? []; if (!values.some(value => value.id === other.id)) values.push(other); groups.set(key, values);
  }
  const invalid = roadmapIndex.relationships.invalidReferences.filter(ref => ref.ownerId === item.id);
  const readiness = getDependencyReadiness(item.id);
  if (!groups.size && !invalid.length) return <InspectorEmpty icon={Link2} title="No relationships" description="No business relationships are configured for this node."/>;
  return <div className="slb-ins-content">
    {readiness.state === "waiting" && readiness.waitingFor.length > 0 && <div className="slb-ins-warning"><AlertCircle size={16}/><div><strong>Waiting on prerequisites</strong><p>{readiness.waitingFor.length} required prerequisite(s) are incomplete.</p></div></div>}
    {item.type === "asset" && (() => { const impact = calculateAssetImpact(item.id, roadmapIndex.items); return impact.direct.length || impact.indirect.length ? <InspectorSection title="Potential Change Impact" icon={Link2} count={impact.direct.length + impact.indirect.length}><p>Potential impact only; this does not indicate failure or incompatibility.</p>{impact.direct.length > 0 && <><strong>Direct consumers · {impact.direct.length}</strong><div className="slb-ins-item-list">{impact.direct.slice(0,8).map(value=><InspectorItemLink key={value.id} item={value} onNavigate={onNavigate}/>)}</div></>}{impact.indirect.length > 0 && <><strong>Indirect dependents · {impact.indirect.length}</strong><div className="slb-ins-item-list">{impact.indirect.slice(0,8).map(value=><InspectorItemLink key={value.id} item={value} onNavigate={onNavigate}/>)}</div></>}</InspectorSection> : null; })()}
    {[...groups].map(([title, values]) => <InspectorSection key={title} title={title} icon={Link2} count={values.length}><div className="slb-ins-item-list">{values.map(value => <InspectorItemLink key={value.id} item={value} onNavigate={onNavigate}/>)}</div></InspectorSection>)}
    {invalid.length > 0 && <InspectorSection title="Invalid references" icon={AlertCircle} count={invalid.length}><div className="slb-ins-invalid-list">{invalid.map((ref,index)=><code key={`${ref.targetId}:${index}`}>{ref.type}: {ref.targetId} ({ref.reason})</code>)}</div></InspectorSection>}
  </div>;
}
