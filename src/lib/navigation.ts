export type InspectorTabId="overview"|"tasks"|"resources"|"lifecycle"|"related";
export type NavigationSource="canvas"|"sidebar"|"search"|"favorite"|"recent"|"breadcrumb"|"related"|"dependency"|"asset"|"project-overview"|"deep-link"|"browser-history"|"history-restore"|"other";
export interface NavigationTarget {nodeId:string;tab:InspectorTabId}
export interface NavigationSnapshot {expandedNodeIds:string[];stagesOnly:boolean;focusRootId:string|null;filters:{conditions:Array<{key:string;value:string;negative:boolean}>};selectedNodeId:string|null;activeNodeId:string;inspectorTab:InspectorTabId;inspectorScrollTop:number;viewport:{x:number;y:number;zoom:number};filterSession:{expandedNodeIds:string[];stagesOnly:boolean;selectedNodeId:string|null;activeNodeId:string;inspectorTab:InspectorTabId;viewport:{x:number;y:number;zoom:number}}|null}
export interface NavigationEntry {entryId:string;target:NavigationTarget;snapshot:NavigationSnapshot|null;source:NavigationSource;createdAt:number}
export interface NavigationHistory {entries:NavigationEntry[];index:number}
export const MAX_NAVIGATION_ENTRIES=40;
export const INSPECTOR_TABS:readonly InspectorTabId[]=["overview","tasks","resources","lifecycle","related"];
export function isInspectorTab(value:string):value is InspectorTabId{return INSPECTOR_TABS.includes(value as InspectorTabId)}
export function isTabApplicable(tab:InspectorTabId,isAsset:boolean):boolean{return tab!=="lifecycle"||isAsset}
export function createNavigationHistory():NavigationHistory{return{entries:[],index:-1}}
export function sameNavigationTarget(a:NavigationTarget,b:NavigationTarget):boolean{return a.nodeId===b.nodeId&&a.tab===b.tab}
export function pushNavigationEntry(history:NavigationHistory,entry:NavigationEntry,max=MAX_NAVIGATION_ENTRIES):NavigationHistory{
 const current=history.entries[history.index];
 if(current&&sameNavigationTarget(current.target,entry.target))return {...history,entries:history.entries.map((value,index)=>index===history.index?{...value,snapshot:entry.snapshot??value.snapshot,source:entry.source}:value)};
 const entries=[...history.entries.slice(0,history.index+1),entry];
 const overflow=Math.max(0,entries.length-max);
 return{entries:entries.slice(overflow),index:entries.length-overflow-1};
}
export function replaceCurrentEntry(history:NavigationHistory,target:NavigationTarget,snapshot?:NavigationSnapshot|null):NavigationHistory{
 if(history.index<0)return history;
 const entries=history.entries.slice();const current=entries[history.index];entries[history.index]={...current,target,snapshot:snapshot===undefined?current.snapshot:snapshot};return{entries,index:history.index};
}
export function saveCurrentSnapshot(history:NavigationHistory,snapshot:NavigationSnapshot):NavigationHistory{
 if(history.index<0)return history;const entries=history.entries.slice();entries[history.index]={...entries[history.index],snapshot};return{entries,index:history.index};
}
export function moveHistory(history:NavigationHistory,delta:number):{history:NavigationHistory;entry:NavigationEntry|null}{const index=history.index+delta;if(index<0||index>=history.entries.length)return{history,entry:null};return{history:{...history,index},entry:history.entries[index]};}
export function jumpHistory(history:NavigationHistory,entryId:string):{history:NavigationHistory;entry:NavigationEntry|null}{const index=history.entries.findIndex(entry=>entry.entryId===entryId);if(index<0)return{history,entry:null};return{history:{...history,index},entry:history.entries[index]};}
export function buildNodeHash(target:NavigationTarget):string{const params=new URLSearchParams();params.set("node",target.nodeId);if(target.tab!=="overview")params.set("tab",target.tab);return `#${params.toString()}`}
export type ParsedNodeHash={status:"empty"}|{status:"valid";target:NavigationTarget;canonicalHash:string}|{status:"invalid";reason:string};
export function parseNodeHash(hash:string):ParsedNodeHash{
 if(!hash||hash==="#")return{status:"empty"};
 const params=new URLSearchParams(hash.startsWith("#")?hash.slice(1):hash);const keys=[...params.keys()];
 if(keys.length===0||keys.some(key=>!['node','tab'].includes(key)))return{status:"invalid",reason:"Unsupported or empty navigation parameter."};
 if(new Set(keys).size!==keys.length)return{status:"invalid",reason:"Duplicate navigation parameter."};
 const nodeId=params.get("node")??"";if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(nodeId))return{status:"invalid",reason:"Invalid node ID."};
 const rawTab=params.get("tab")??"overview";if(!isInspectorTab(rawTab))return{status:"invalid",reason:"Unsupported Inspector tab."};
 const target={nodeId,tab:rawTab};return{status:"valid",target,canonicalHash:buildNodeHash(target)};
}
export function buildAbsoluteNodeLink(id:string,tab:InspectorTabId="overview",href?:string):string{
 const base=href??(typeof window!=="undefined"?window.location.href:"https://example.invalid/");const url=new URL(base);url.search="";url.hash=buildNodeHash({nodeId:id,tab});return url.toString();
}
