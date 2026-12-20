import { AlertTriangle, Flag, ListTree } from "lucide-react";
import { formatProgressPercent, getActionableTaskIds, getProgressSummary } from "@/lib/progress";
import { roadmapWorkAnalysis } from "@/lib/roadmap-progress";
import { getMilestoneProgress } from "@/lib/milestone-progress";
import type { RoadmapItem } from "@/types/roadmap";
import { InspectorEmpty } from "@/components/inspector/InspectorShared";
import { InspectorSection } from "@/components/inspector/InspectorShared";
import { NodeStatus } from "@/components/nodes/NodeStatus";

export function InspectorMilestoneScope({item,onNavigate}:{item:RoadmapItem;onNavigate:(item:RoadmapItem)=>void}){
 const result=getMilestoneProgress(item,roadmapWorkAnalysis);const ids=result.taskIds;
 if(!result.configured)return <InspectorEmpty icon={Flag} title="Scope not configured" description="Milestone scope must be explicitly maintained in the roadmap source."/>;
 return <div className="slb-ins-content">
  <div className="slb-ins-summary"><div className="slb-ins-summary-heading"><span>Unique scope task progress</span><strong>{result.summary.total?`${result.summary.completed} / ${result.summary.total}`:"—"}</strong></div>{result.summary.total>0&&<><div className="slb-prod-progress" role="progressbar" aria-label="Milestone unique scope task completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={result.summary.percentage??0}><span style={{width:`${result.summary.percentage??0}%`}}/></div><div className="slb-ins-summary-caption">{formatProgressPercent(result.summary.completionRatio,1)}% · {result.summary.remaining} remaining · totals are deduplicated across direct scope entries</div></>}</div>
  <InspectorSection title="Direct scope entries" icon={ListTree} count={result.directEntryCount}>
   {item.scopeIds?.length===0&&<p className="slb-ins-caption">Scope is configured but currently contains no entries.</p>}
   {item.scopeIds?.map((id,index)=>{const target=roadmapWorkAnalysis.itemsById.get(id);if(!target||target.type==="root"||target.type==="milestone")return <div className="slb-ins-row" key={`${id}-${index}`}><AlertTriangle size={13}/><span>Unresolved scope reference</span><code>{id}</code></div>;const taskIds=getActionableTaskIds(id,roadmapWorkAnalysis.itemsById,roadmapWorkAnalysis.diagnostics);const summary=getProgressSummary(taskIds,roadmapWorkAnalysis.itemsById);return <button type="button" className="slb-ins-row slb-ins-scope-entry" key={`${id}-${index}`} onClick={()=>onNavigate(target)}><Flag size={13}/><span>{target.title}</span><small>{taskIds.length?`${summary.completed}/${summary.total} tasks`:"No applicable tasks"}</small></button>})}
   {result.duplicateIds.length>0&&<p className="slb-ins-note"><AlertTriangle size={13}/>Duplicate scope entries: {result.duplicateIds.join(", ")}</p>}{result.unresolvedIds.length>0&&<p className="slb-ins-note"><AlertTriangle size={13}/>Scope is incomplete; unresolved IDs prevent a complete milestone claim.</p>}
  </InspectorSection>
  {ids.length>0&&<InspectorSection title="Effective unique tasks" icon={ListTree} count={ids.length}>{ids.map(id=>{const task=roadmapWorkAnalysis.itemsById.get(id)!;return <button type="button" className="slb-ins-row slb-ins-scope-entry" key={id} onClick={()=>onNavigate(task)}><NodeStatus status={task.status}/><span>{task.title}</span><code>{id}</code></button>})}</InspectorSection>}
 </div>
}
