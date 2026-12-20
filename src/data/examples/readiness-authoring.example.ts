import type { RoadmapItem } from "@/types/roadmap";

/** Fictional, type-checked authoring examples. This module is never imported into production roadmap data. */
const setup = { id:"EX-SETUP", title:"Project Setup", description:"Example only.", type:"task", status:"not_started", priority:"P0" } satisfies RoadmapItem;
const permission = { id:"EX-PERMISSION", title:"Permission Framework", description:"Example only.", type:"task", status:"not_started", priority:"P0" } satisfies RoadmapItem;
const audio = { id:"EX-AUDIO", title:"Door Audio", description:"Example only.", type:"task", status:"not_started" } satisfies RoadmapItem;
const framework = { id:"EX-FRAMEWORK", title:"Interaction Framework", description:"Aggregate example.", type:"system", status:"not_started", children:[setup,permission] } satisfies RoadmapItem;

export const readinessAuthoringExamples = [
  setup,
  permission,
  audio,
  framework,
  { id:"EX-REQUIRED", title:"Door Interaction", description:"Example only.", type:"task", status:"not_started", dependencies:[setup.id,permission.id] },
  { id:"EX-RECOMMENDED", title:"Door Feedback", description:"Example only.", type:"task", status:"not_started", dependencies:[setup.id], recommendedDependencies:[audio.id], relatedIds:["EX-LOCKDOWN"] },
  { id:"EX-INHERITED-SYSTEM", title:"Shared Foundation Gate", description:"Explicit all-descendant prerequisite example.", type:"system", status:"not_started", dependencies:[setup.id], dependencyScope:"descendants", children:[
    { id:"EX-INHERITED-CHILD", title:"Inherited Work", description:"Example only.", type:"task", status:"not_started" },
    { id:"EX-INHERITED-CHILD-2", title:"Also Gated Work", description:"Example only.", type:"task", status:"not_started" },
  ] },
  { id:"EX-PARALLEL-SYSTEM", title:"Parallel Work", description:"No authored dependency means its children can be independently Ready.", type:"system", status:"not_started", children:[
    { id:"EX-PARALLEL-1", title:"Parallel Task One", description:"Example only.", type:"task", status:"not_started" },
    { id:"EX-PARALLEL-2", title:"Parallel Task Two", description:"Example only.", type:"task", status:"not_started" },
  ] },
  { id:"EX-AGGREGATE-CONSUMER", title:"Framework Consumer", description:"Aggregate prerequisite uses unique structural leaves.", type:"task", status:"not_started", dependencies:[framework.id] },
  { id:"EX-KEYCARD", title:"Keycard Reader", description:"Example Asset.", type:"asset", status:"not_started", workKind:"deliverable" },
  { id:"EX-KEYCARD-HARD", title:"Integrate Keycard Reader", description:"Explicit hard Asset prerequisite.", type:"task", status:"not_started", dependencies:["EX-KEYCARD"] },
  { id:"EX-KEYCARD-REFERENCE", title:"Placeholder Prototype", description:"Reference alone never blocks.", type:"task", status:"not_started", assetIds:["EX-KEYCARD"] },
  { id:"EX-BLOCKED", title:"Blocked Work", description:"Example only.", type:"task", status:"blocked" },
  { id:"EX-ON-HOLD", title:"Paused Work", description:"Example only.", type:"task", status:"on_hold" },
  { id:"EX-CROSS-STAGE", title:"Cross-stage Work", description:"Dependencies can cross structural Stage ownership.", type:"task", status:"not_started", dependencies:[setup.id] },
  { id:"EX-MILESTONE", title:"Example Milestone", description:"Membership does not create a hard dependency.", type:"milestone", status:"not_started", scopeIds:["EX-CROSS-STAGE"], scopeMode:"fixed" },
] satisfies RoadmapItem[];
