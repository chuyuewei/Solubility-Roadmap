import type { RoadmapItem, RoadmapStatus } from "@/types/roadmap";

export const statusLabels: Record<RoadmapStatus, string> = {
  not_started: "Not Started", in_progress: "In Progress", review: "Under Review", testing: "Testing", completed: "Completed", blocked: "Blocked", on_hold: "On Hold",
};

export interface ProgressSummary {
  taskIds: string[]; total: number; completed: number; remaining: number;
  notStarted: number; inProgress: number; review: number; testing: number;
  blocked: number; onHold: number; unknown: number;
  completionRatio: number | null; percentage: number | null;
  statusCounts: Record<string, number>;
}
export interface ProgressDiagnostic { code: "duplicate_id"|"object_cycle"|"unknown_status"|"parent_completed_with_incomplete_children"|"invalid_scope"|"duplicate_scope"|"scope_overlap"; message: string; nodeId?: string }
export interface WorkAnalysis { itemsById: Map<string,RoadmapItem>; parentById: Map<string,string>; diagnostics: ProgressDiagnostic[] }

const KNOWN_STATUSES = new Set<string>(Object.keys(statusLabels));
export function createWorkAnalysis(roots: readonly RoadmapItem[]): WorkAnalysis {
  const itemsById = new Map<string,RoadmapItem>(); const parentById = new Map<string,string>(); const diagnostics: ProgressDiagnostic[]=[];
  const visitedObjects=new WeakSet<object>(); const activeObjects=new WeakSet<object>();
  const stack:Array<{item:RoadmapItem;parentId:string;exit?:boolean}>=roots.map(item=>({item,parentId:""})).reverse();
  while(stack.length){const frame=stack.pop()!;const {item,parentId}=frame;
    if(frame.exit){activeObjects.delete(item);continue;}
    if(activeObjects.has(item)){diagnostics.push({code:"object_cycle",message:`Structural object cycle at ${item.id}.`,nodeId:item.id});continue;}
    if(visitedObjects.has(item)){diagnostics.push({code:"scope_overlap",message:`Repeated structural object reference ${item.id} ignored after its first owner.`,nodeId:item.id});continue;}
    visitedObjects.add(item);
    if(itemsById.has(item.id)){diagnostics.push({code:"duplicate_id",message:`Duplicate Roadmap ID ${item.id}; first occurrence retained for lookup.`,nodeId:item.id});continue;}
    itemsById.set(item.id,item);if(parentId)parentById.set(item.id,parentId);
    activeObjects.add(item);stack.push({item,parentId:"",exit:true});
    const children=item.children??[];for(let index=children.length-1;index>=0;index--)stack.push({item:children[index],parentId:item.id});
  }
  // Bottom-up summary detects parent/child status inconsistency in linear time.
  const hasWorkById=new Map<string,boolean>();const incompleteWorkById=new Map<string,boolean>();
  const indexed=[...itemsById.values()];
  for(const item of indexed){if(!KNOWN_STATUSES.has(item.status))diagnostics.push({code:"unknown_status",message:`Unknown status "${String(item.status)}"; counted as unknown.`,nodeId:item.id});}
  for(let index=indexed.length-1;index>=0;index--){const item=indexed[index];const children=(item.children??[]).filter(child=>parentById.get(child.id)===item.id);let hasWork=false,incomplete=false;
    if(children.length){for(const child of children){if(hasWorkById.get(child.id)){hasWork=true;if(incompleteWorkById.get(child.id))incomplete=true;}}
      if(item.workKind==="deliverable")diagnostics.push({code:"scope_overlap",message:`${item.id} is configured as deliverable but also aggregates children; parent is treated as a container.`,nodeId:item.id});
      if(item.status==="completed"&&hasWork&&incomplete)diagnostics.push({code:"parent_completed_with_incomplete_children",message:"Parent is authored Completed while one or more counted child tasks are incomplete.",nodeId:item.id});
    }else if(isActionableWorkItem(item)){hasWork=true;incomplete=item.status!=="completed";}
    hasWorkById.set(item.id,hasWork);incompleteWorkById.set(item.id,incomplete);
  }
  return{itemsById,parentById,diagnostics};
}

export function isActionableWorkItem(item:RoadmapItem):boolean {
  if(item.children?.length)return false;
  if(item.workKind==="recurring"||item.workKind==="informational")return false;
  if(item.workKind==="deliverable")return true;
  return item.type==="task";
}
export function getActionableTaskIds(nodeId:string,itemsById:Map<string,RoadmapItem>,diagnostics:ProgressDiagnostic[]=[]):string[]{
  const root=itemsById.get(nodeId);if(!root)return[];const found:string[]=[];const seen=new Set<string>();const stack=[root];const objectSeen=new WeakSet<object>();
  while(stack.length){const item=stack.pop()!;if(objectSeen.has(item)){diagnostics.push({code:"object_cycle",message:`Structural cycle encountered under ${nodeId}.`,nodeId:item.id});continue;}objectSeen.add(item);if(seen.has(item.id)){diagnostics.push({code:"duplicate_id",message:`Duplicate task ID ${item.id} ignored in this scope.`,nodeId:item.id});continue;}seen.add(item.id);const children=item.children??[];if(children.length){if(item.workKind==="deliverable")diagnostics.push({code:"scope_overlap",message:`${item.id} is configured as deliverable but also aggregates children; parent not counted.`,nodeId:item.id});for(let i=children.length-1;i>=0;i--)stack.push(children[i]);}else if(isActionableWorkItem(item))found.push(item.id);}
  return found;
}
export function getProgressSummary(taskIds:readonly string[],itemsById:Map<string,RoadmapItem>):ProgressSummary{
 const unique=[...new Set(taskIds)].filter(id=>itemsById.has(id));const counts:Record<string,number>={};let completed=0,notStarted=0,inProgress=0,review=0,testing=0,blocked=0,onHold=0,unknown=0;
 for(const id of unique){const status=String(itemsById.get(id)?.status??"");counts[status]=(counts[status]??0)+1;if(status==="completed")completed++;else if(status==="not_started")notStarted++;else if(status==="in_progress")inProgress++;else if(status==="review")review++;else if(status==="testing")testing++;else if(status==="blocked")blocked++;else if(status==="on_hold")onHold++;else unknown++;}
 const total=unique.length;const ratio=total?completed/total:null;return{taskIds:unique,total,completed,remaining:total-completed,notStarted,inProgress,review,testing,blocked,onHold,unknown,completionRatio:ratio,percentage:ratio===null?null:ratio*100,statusCounts:counts};
}
export function getProgress(items:RoadmapItem[]):{total:number;completed:number;percentage:number}{
 const analysis=createWorkAnalysis(items);const ids=items.flatMap(item=>getActionableTaskIds(item.id,analysis.itemsById,analysis.diagnostics));const summary=getProgressSummary(ids,analysis.itemsById);return{total:summary.total,completed:summary.completed,percentage:summary.completionRatio===null?0:Math.min(summary.completionRatio<1?99:100,Math.round(summary.completionRatio*100))};
}
export function formatProgressPercent(ratio:number|null,digits=0):string|null{
 if(ratio===null||!Number.isFinite(ratio)||ratio<0||ratio>1)return null;if(ratio===1)return"100";if(ratio===0)return"0";const factor=10**Math.max(0,Math.min(3,digits));let value=Math.round(ratio*100*factor)/factor;if(value>=100)value=100-1/factor;if(value===0)return`<${1/factor}`;return String(Number(value.toFixed(3)));
}
export function getRecurringActivityIds(roots:readonly RoadmapItem[]):string[]{const result:string[]=[];const visited=new WeakSet<object>();const stack=[...roots];while(stack.length){const item=stack.pop()!;if(visited.has(item))continue;visited.add(item);if(item.workKind==="recurring")result.push(item.id);for(const child of item.children??[])stack.push(child);}return[...new Set(result)];}
