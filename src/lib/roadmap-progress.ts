import { mainSequence, rootItem } from "@/lib/roadmap-index";
import { stages } from "@/data/roadmap";
import { milestones } from "@/data/milestones";
import { createWorkAnalysis, getActionableTaskIds, getProgressSummary, getRecurringActivityIds, type ProgressSummary } from "@/lib/progress";
import { getMilestoneProgress } from "@/lib/milestone-progress";
import type { RoadmapItem } from "@/types/roadmap";

export const roadmapWorkAnalysis=createWorkAnalysis([rootItem,...mainSequence]);
const progressByNodeId=new Map<string,ProgressSummary>();
const knownStatusKeys=["not_started","in_progress","review","testing","completed","blocked","on_hold"];
for(const item of [...roadmapWorkAnalysis.itemsById.values()].reverse()){
 const children=(item.children??[]).filter(child=>roadmapWorkAnalysis.parentById.get(child.id)===item.id);
 let taskIds:string[]=[];let statuses:Record<string,number>={};let total=0,completed=0;
 if(children.length){for(const child of children){const summary=progressByNodeId.get(child.id);if(!summary)continue;total+=summary.total;completed+=summary.completed;for(const [key,value] of Object.entries(summary.statusCounts))statuses[key]=(statuses[key]??0)+value;taskIds.push(...summary.taskIds)}}
 else if(item.workKind!=="recurring"&&item.workKind!=="informational"&&(item.workKind==="deliverable"||item.type==="task")){taskIds=[item.id];total=1;completed=item.status==="completed"?1:0;statuses[String(item.status)]=1}
 for(const key of knownStatusKeys)statuses[key]??=0;const ratio=total?completed/total:null;
 progressByNodeId.set(item.id,{taskIds,total,completed,remaining:total-completed,notStarted:statuses.not_started??0,inProgress:statuses.in_progress??0,review:statuses.review??0,testing:statuses.testing??0,blocked:statuses.blocked??0,onHold:statuses.on_hold??0,unknown:Object.entries(statuses).filter(([key])=>!knownStatusKeys.includes(key)).reduce((sum,[,value])=>sum+value,0),completionRatio:ratio,percentage:ratio===null?null:ratio*100,statusCounts:statuses});
}
export const projectTaskIds=[...new Set(stages.flatMap(stage=>getActionableTaskIds(stage.id,roadmapWorkAnalysis.itemsById,roadmapWorkAnalysis.diagnostics)))];
export const projectProgress=getProgressSummary(projectTaskIds,roadmapWorkAnalysis.itemsById);
export const recurringActivityIds=getRecurringActivityIds(stages);
export function getItemProgress(item:RoadmapItem):ProgressSummary{return progressByNodeId.get(item.id)??getProgressSummary([],roadmapWorkAnalysis.itemsById)}
export function getStageProgress(stageId:string):ProgressSummary{const stage=roadmapWorkAnalysis.itemsById.get(stageId);return stage?.type==="stage"?getItemProgress(stage):getProgressSummary([],roadmapWorkAnalysis.itemsById)}
export const milestoneProgressById=new Map(milestones.map(milestone=>[milestone.id,getMilestoneProgress(milestone,roadmapWorkAnalysis)]));
export function getProjectProgress():ProgressSummary{return projectProgress}
