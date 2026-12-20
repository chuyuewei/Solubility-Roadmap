import { performance } from "node:perf_hooks";
import { generateStressDataset } from "./stress-dataset.ts";
import { buildRelationshipIndex } from "@/lib/relationship-index";
import { createWorkAnalysis, getProgressSummary, getActionableTaskIds } from "@/lib/progress";
import { analyzeReadiness, recommendReadyTasks } from "@/lib/readiness";
import { layoutRoadmapTree } from "@/lib/layout-engine";
import { buildSearchDocument, searchRoadmapDetailed } from "@/lib/roadmap-search";
import { evaluateFilterState } from "@/lib/filter-engine";
import { preflightRoadmap } from "@/lib/project-health";
import type { LayoutTreeNode } from "@/lib/layout-engine";
const parseSizes=()=>{const arg=process.argv.find(value=>value.startsWith("--sizes="));return arg?arg.slice(8).split(",").map(Number):[100,250,500,1000,1500,2000];};
const samples=Number(process.argv.find(value=>value.startsWith("--runs="))?.slice(7)??5);
function summarize(values:number[]){const sorted=[...values].sort((a,b)=>a-b);const percentile=(p:number)=>sorted[Math.min(sorted.length-1,Math.ceil(p*sorted.length)-1)];return{runs:values.length,minMs:+sorted[0].toFixed(3),medianMs:+percentile(.5).toFixed(3),meanMs:+(values.reduce((a,b)=>a+b,0)/values.length).toFixed(3),p95Ms:+percentile(.95).toFixed(3),maxMs:+sorted.at(-1)!.toFixed(3)};}
function measure(fn:()=>unknown){const start=performance.now();const result=fn();return{elapsed:performance.now()-start,result};}
const reports=[];
for(const size of parseSizes()){
 const generationStart=performance.now();const generated=generateStressDataset({totalNodes:size,seed:202601,profile:"mixed",documentation:"normal"});const generationMs=performance.now()-generationStart;const{roots,allItems,metadata}=generated;const structural=allItems.filter(node=>node.children?.length);const expanded=new Set(structural.map(node=>node.id));const layoutRoots=roots as LayoutTreeNode[];const taskIds=allItems.filter(node=>node.type==="task"&&!(node.children?.length)&&node.workKind!=="recurring").map(node=>node.id);const docs=allItems.map((node,index)=>buildSearchDocument(node,index));const relationshipRuns:number[]=[],progressRuns:number[]=[],readinessRuns:number[]=[],layoutRuns:number[]=[],preflightRuns:number[]=[],searchBuildRuns:number[]=[],searchQueryRuns:number[]=[],filterRuns:number[]=[];let relationshipCount=0,progressCount=0,readinessCount=0,layoutNodeCount=0;
 const run=(target:number[],fn:()=>unknown)=>{for(let i=0;i<1;i++)fn();for(let i=0;i<samples;i++){const result=measure(fn);target.push(result.elapsed);}};
 run(preflightRuns,()=>preflightRoadmap(roots));
 run(relationshipRuns,()=>{const result=buildRelationshipIndex(allItems);relationshipCount=result.relationships.length;return result;});
 run(progressRuns,()=>{const result=createWorkAnalysis(roots);const scoped=new Set(roots.filter(node=>node.type==="stage").flatMap(stage=>getActionableTaskIds(stage.id,result.itemsById)));progressCount=getProgressSummary([...scoped],result.itemsById).total;return result;});
 run(readinessRuns,()=>{const result=analyzeReadiness(roots);readinessCount=result.taskIds.length;recommendReadyTasks(result,roots[0].id,20);return result;});
 run(layoutRuns,()=>{const result=layoutRoadmapTree(layoutRoots,expanded,{nodeWidth:280,nodeHeight:120,mainGap:80,branchGap:35,siblingGap:20,horizontalGap:150});layoutNodeCount=result.positions.size;return result;});
 run(searchBuildRuns,()=>allItems.map((node,index)=>buildSearchDocument(node,index)));
 run(searchQueryRuns,()=>searchRoadmapDetailed("door 门禁", "all",{documents:docs}));
 run(filterRuns,()=>evaluateFilterState({conditions:[{key:"type",value:"task",negative:false},{key:"status",value:"not-started",negative:false}]},allItems));
 const serialized=JSON.stringify({structuralIndex:"unavailable: index builder is coupled to formal singleton",preflight:preflightRuns,relationships:relationshipRuns,progress:progressRuns,readiness:readinessRuns,layout:layoutRuns,searchBuild:searchBuildRuns,searchQuery:searchQueryRuns,filter:filterRuns});
 reports.push({dataset:`Mixed-${size}`,generationMs:+generationMs.toFixed(3),seed:metadata.seed,requestedNodes:metadata.requestedNodes,actualNodes:metadata.actualNodes,counts:metadata.counts,maximumDepth:metadata.maximumDepth,maximumBranchWidth:metadata.maximumBranchWidth,statusCounts:metadata.statusCounts,serializedBytes:metadata.serializedBytes,searchableCharacters:metadata.searchableCharacters,relationshipCount,actionableTaskCount:taskIds.length,progressAnalyzedTaskCount:progressCount,readinessTaskCount:readinessCount,layoutVisibleNodeCount:layoutNodeCount,benchmarkRuns:samples,measurements:{rawPreflight:summarize(preflightRuns),relationshipIndex:summarize(relationshipRuns),progressAnalysis:summarize(progressRuns),readinessAndRecommendations:summarize(readinessRuns),layoutAllExpanded:summarize(layoutRuns),searchDocumentBuild:summarize(searchBuildRuns),searchQuery:summarize(searchQueryRuns),filterEvaluation:summarize(filterRuns)},discardedOutputBytes:Buffer.byteLength(serialized)});
}
console.log(JSON.stringify({benchmark:"R10.1 pure data / algorithm baseline",node:process.version,platform:process.platform,arch:process.arch,logicalProcessors:typeof navigator!=="undefined"?navigator.hardwareConcurrency:"unavailable",nodeHeapTotalBytes:process.memoryUsage().heapTotal,seed:202601,profile:"mixed",documentation:"normal",note:"Node.js measurements are not browser rendering/FPS. Synthetic data generation excluded from timed operations; one warm-up plus measured repetitions.",results:reports},null,2));
