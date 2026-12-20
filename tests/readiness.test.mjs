import test from "node:test";
import assert from "node:assert/strict";
import { analyzeReadiness, readinessCounts, recommendReadyTasks } from "../src/lib/readiness.ts";
import { searchRoadmapDetailed, matchesStructuredFilters } from "../src/lib/roadmap-search.ts";
import { allItems, roadmapIndex } from "../src/lib/roadmap-index.ts";
import { formatDevelopmentBrief } from "../src/lib/development-brief.ts";

const task = (id, status="not_started", extra={}) => ({ id, title:id, description:"fixture", type:"task", status, ...extra });

test("readiness is separate from authored status and classifies each supported state", () => {
  const result = analyzeReadiness([task("T1"),task("T2","not_started",{dependencies:["T1"]}),task("T3","in_progress"),task("T4","testing"),task("T5","review"),task("T6","completed"),task("T7","blocked"),task("T8","on_hold"),task("T9","not_started",{dependencies:["MISSING-ID"]})]);
  assert.deepEqual(readinessCounts(result),{ready:1,active:3,waiting:1,blocked:1,on_hold:1,completed:1,invalid:1});
  assert.deepEqual(recommendReadyTasks(result),["T1"]);
  assert.deepEqual(result.taskIds.filter(id=>result.records.get(id).isActive).sort(),["T3","T4","T5"]);
  assert.equal(result.records.get("T9").state,"invalid");
});

test("active work preserves active execution state while surfacing required prerequisite problems",()=>{
 const result=analyzeReadiness([task("WAIT","in_progress",{dependencies:["LATER"]}),task("INVALID-ACTIVE","review",{dependencies:["MISSING"]}),task("LATER","blocked")]);
 assert.equal(result.records.get("WAIT").state,"active");assert.equal(result.records.get("WAIT").isActive,true);assert.deepEqual(result.records.get("WAIT").unresolvedIds,["LATER"]);
 assert.equal(result.records.get("INVALID-ACTIVE").state,"invalid");assert.equal(result.records.get("INVALID-ACTIVE").isActive,true);
 assert.equal(result.records.get("WAIT").unresolvedIds.length,1);
});

test("only Required dependencies block; duplicate IDs are deduped and diagnosed",()=>{
 const roots=[task("A","completed"),task("B"),task("C"),task("D"),task("T1","not_started",{dependencies:["A"],recommendedDependencies:["B"],relatedIds:["C"],assetIds:["D"]}),task("T2","not_started",{dependencies:["A","B"]}),task("T3","not_started",{dependencies:["A","A"]})];
 const result=analyzeReadiness(roots);
 assert.equal(result.records.get("T1").state,"ready"); assert.equal(result.records.get("T2").state,"waiting");
 assert.equal(result.records.get("T3").requiredIds.length,1); assert.ok(result.diagnostics.some(d=>d.code==="duplicate_required"&&d.ownerId==="T3"));
});

test("direct dependents, immediate unlocks and downstream impact are distinct and deduplicated",()=>{
 const rows=[task("I"),task("P"),task("N","completed"),task("D","not_started",{dependencies:["I","P"]}),task("E","not_started",{dependencies:["I"]}),task("S","not_started",{dependencies:["I","N"]}),task("DI","not_started",{dependencies:["D"]}),task("FI","not_started",{dependencies:["DI"]}),task("EI","not_started",{dependencies:["E"]}),task("ST","not_started",{dependencies:["S"]})];
 const result=analyzeReadiness(rows);
 assert.deepEqual(result.directDependentsById.get("I"),["D","E","S"]);
 assert.deepEqual(result.immediateUnlocksById.get("I"),["E","S"]);
 assert.equal(result.downstreamImpactCountById.get("I"),7); assert.equal(result.getDownstreamImpactIds("I").length,7);
 assert.deepEqual(result.immediateUnlocksById.get("P"),[]);
 const altered=rows.map(item=>item.id==="I"?{...item,status:"completed"}:item); const after=analyzeReadiness(altered);
 assert.deepEqual(after.immediateUnlocksById.get("P"),["D"]);
 assert.equal(rows.find(item=>item.id==="I").status,"not_started");
});

test("blocked and paused candidates are not counted as newly unlockable",()=>{
 const rows=[task("A"),task("B","blocked",{dependencies:["A"]}),task("C","on_hold",{dependencies:["A"]}),task("D","in_progress",{dependencies:["A"]})];const result=analyzeReadiness(rows);
 assert.deepEqual(result.immediateUnlocksById.get("A"),[]);
});

test("diamond dependencies deduplicate impact and cycles mark members but not downstream nodes",()=>{
 const diamond=analyzeReadiness([task("A"),task("B","not_started",{dependencies:["A"]}),task("C","not_started",{dependencies:["A"]}),task("D","not_started",{dependencies:["B","C"]})]);
 assert.equal(diamond.directDependentsById.get("A").length,2); assert.equal(diamond.immediateUnlocksById.get("A").length,2); assert.equal(diamond.downstreamImpactCountById.get("A"),3);
 const cycle=analyzeReadiness([task("A","completed",{dependencies:["B"]}),task("B","not_started",{dependencies:["C"]}),task("C","not_started",{dependencies:["A"]}),task("D","not_started",{dependencies:["A"]})]);
 for(const id of ["A","B","C"])assert.equal(cycle.records.get(id).state,id==="A"?"completed":"invalid");
 assert.equal(cycle.records.get("D").state,"invalid"); assert.ok(!cycle.diagnostics.some(issue=>issue.cycle?.includes("D")));
});

test("duplicate IDs make owners and references to ambiguous prerequisite targets Invalid",()=>{
 const first=task("DUP","not_started");const second=task("DUP","completed");const consumer=task("CONSUMER","not_started",{dependencies:["DUP"]});
 const result=analyzeReadiness([first,second,consumer]);
 assert.equal(result.records.get("DUP").state,"invalid");assert.equal(result.records.get("CONSUMER").state,"invalid");
 assert.ok(result.diagnostics.some(issue=>issue.code==="ambiguous_target"&&issue.ownerId==="CONSUMER"));
});

test("self references and unsupported prerequisite targets are Invalid, not silently satisfied",()=>{
 const result=analyzeReadiness([task("SELF","not_started",{dependencies:["SELF"]}),{id:"EMPTY",title:"Empty",description:"fixture",type:"system",status:"not_started"},task("CONSUMER","not_started",{dependencies:["EMPTY"]})]);
 assert.equal(result.records.get("SELF").state,"invalid"); assert.equal(result.records.get("CONSUMER").state,"invalid");
 assert.ok(result.diagnostics.some(issue=>issue.code==="self_dependency")); assert.ok(result.diagnostics.some(issue=>issue.code==="invalid_target"&&issue.targetId==="EMPTY"));
});

test("aggregate prerequisite expands to unique structural work and is not satisfied by parent status",()=>{
 const aggregate={id:"Framework",title:"Framework",description:"fixture",type:"system",status:"completed",children:[task("F1","completed"),task("F2")]};
 const consumer=task("C","not_started",{dependencies:["Framework"]});
 const result=analyzeReadiness([aggregate,consumer]);
 assert.equal(result.records.get("C").state,"waiting"); assert.deepEqual(result.records.get("C").unresolvedIds,["F2"]);assert.deepEqual(result.records.get("C").dependencyTargets.F2,["Framework"]);assert.deepEqual(result.records.get("C").dependencySources.F2,["C"]);
 assert.deepEqual(result.immediateUnlocksById.get("F2"),["C"]);
 const withThird={...aggregate,children:[...aggregate.children,task("F3")]};const waitingForTwo=analyzeReadiness([withThird,consumer]);assert.deepEqual(waitingForTwo.immediateUnlocksById.get("F2"),[]);
});

test("dependency inheritance and ancestor execution policies require explicit scope",()=>{
 const framework=task("Framework");
 const system={id:"S",title:"System",description:"fixture",type:"system",status:"not_started",dependencies:["Framework"],dependencyScope:"descendants",children:[task("T1","not_started",{dependencies:["Framework"]}),task("T2"),task("T3")]};
 const result=analyzeReadiness([framework,system]);
 assert.equal(result.records.get("T1").state,"waiting"); assert.equal(result.records.get("T2").state,"waiting"); assert.equal(result.records.get("T3").state,"waiting");
 assert.equal(result.records.get("T1").requiredIds.length,1); assert.deepEqual(result.records.get("T1").dependencySources.Framework,["T1","S"]);
 const unscoped={...system,dependencyScope:"self",children:[task("U1"),task("U2")]}; const noInheritance=analyzeReadiness([framework,unscoped]);
 assert.equal(noInheritance.records.get("U1").state,"ready");
 const held={...system,status:"on_hold",dependencies:undefined,dependencyScope:undefined,executionPolicy:"descendants"}; const holdResult=analyzeReadiness([framework,held]);
 assert.equal(holdResult.records.get("T2").state,"on_hold"); assert.equal(holdResult.records.get("T2").pausedAncestor,"S");
 const cycleSystem={id:"CS",title:"Cycle System",description:"fixture",type:"system",status:"not_started",dependencies:["CT"],dependencyScope:"descendants",children:[task("CT")]};const inheritedCycle=analyzeReadiness([cycleSystem]);assert.equal(inheritedCycle.records.get("CT").state,"invalid");assert.ok(inheritedCycle.diagnostics.some(issue=>issue.code==="self_dependency"));
});

test("global Search and Filter distinguish computed readiness from authored status",()=>{
 const ready=searchRoadmapDetailed("is:ready").results.map(row=>row.item.id);
 assert.ok(ready.length>0);
 assert.ok(ready.every(id=>allItems.some(item=>item.id===id&&item.status==="not_started")));
 assert.ok(!searchRoadmapDetailed("status:not-started").results.every(row=>ready.includes(row.item.id)));
 const selected=allItems.find(item=>item.id===ready[0]);
 assert.ok(matchesStructuredFilters(selected,[{key:"is",value:"ready",negative:false}]));
 assert.ok(!matchesStructuredFilters(selected,[{key:"status",value:"blocked",negative:false}]));
});

test("dependency chains are bounded, expose authored prerequisites, and terminate on cycles",()=>{
 const chain=analyzeReadiness([task("A"),task("B","not_started",{dependencies:["A"]}),task("C","not_started",{dependencies:["B"]}),task("D","not_started",{dependencies:["C"]})]);
 const short=chain.getDependencyChain("D",2);assert.equal(short.id,"D");assert.equal(short.children[0].children[0].truncated,true);
 const cyclic=analyzeReadiness([task("X","not_started",{dependencies:["Y"]}),task("Y","not_started",{dependencies:["X"]})]);
 const tree=cyclic.getDependencyChain("X");assert.equal(tree.children[0].children[0].cycle,true);
});

test("Development Brief retains authored content and adds computed readiness without mutating status",()=>{
 const item=roadmapIndex.byId.get("STG-01-01");const status=item.status;const brief=formatDevelopmentBrief(item,roadmapIndex);
 assert.match(brief,/## Development Readiness/);assert.match(brief,/Computed readiness: Ready/);assert.match(brief,/No Required prerequisites are configured/);assert.match(brief,/Description/);assert.equal(item.status,status);
});

test("recommendations use priority, current Stage, impact and stable authored order",()=>{
 const item=(id,priority,stage)=>({id,title:id,description:"fixture",type:"task",status:"not_started",priority});
 const tasks=[item("T1","P0","B"),item("T2","P0","A"),item("T3","P0","A"),item("T4","P1","A"),item("T5","P0","A"),item("T6",undefined,"A")];
 const aStage={id:"A",title:"Stage A",description:"",type:"stage",status:"not_started",children:tasks.filter((_,i)=>i>0)};
 const bStage={id:"B",title:"Stage B",description:"",type:"stage",status:"not_started",children:[tasks[0]]};
 const byId=new Map([["A",aStage],["B",bStage],...tasks.map(row=>[row.id,row])]); const ids=tasks.map(row=>row.id);
 const analysis={itemsById:byId,taskIds:ids,records:new Map(ids.map(id=>[id,{state:"ready"}])),immediateUnlocksById:new Map(ids.map((id,i)=>[id,Array.from({length:[20,1,3,50,8,100][i]},(_,n)=>`${id}-U${n}`)])),downstreamImpactCountById:new Map(ids.map((id,i)=>[id,[20,1,3,50,8,100][i]]))};
 assert.deepEqual(recommendReadyTasks(analysis,"A",10),["T5","T3","T2","T1","T4","T6"]);
 assert.deepEqual(recommendReadyTasks(analysis,undefined,10),["T1","T5","T3","T2","T4","T6"]);
});
