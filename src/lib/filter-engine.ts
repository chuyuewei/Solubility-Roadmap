import { allItems, getAncestorIds, getRoadmapItem, getSectionId } from "@/lib/roadmap-index";
import { projectConfig } from "@/config/project";
import { statusLabels } from "@/lib/progress";
import { nodeTypePresentation } from "@/lib/node-presentation";
import { matchesStructuredFilters, normalizeSearchText, OR_FILTERS } from "@/lib/roadmap-search";
import type { RoadmapItem } from "@/types/roadmap";
import type { SearchFilter, SearchQualifier } from "@/lib/search-query";

export type FilterFieldId = SearchQualifier;
export interface FilterFieldDefinition { id: FilterFieldId; label: string; values: readonly string[]; applicable?: (item: RoadmapItem) => boolean; group: "Roadmap"|"Assets"|"Dependencies"|"Relationships"; }
export interface FilterCondition { key:FilterFieldId; value:string; negative:boolean }
export interface FilterState { conditions: FilterCondition[] }
export interface FacetOption { value: string; count: number; selected: boolean; excluded:boolean }
export interface FilterProjection { active: boolean; matchedIds: Set<string>; contextIds: Set<string>; projectedIds: Set<string>; expandedIds: Set<string>; matchingCount: number; contextCount: number; hiddenMatches: number }
export const EMPTY_FILTER_STATE: FilterState = Object.freeze({ conditions: [] });
const unique = (values: (string | undefined)[]) => [...new Set(values.filter((value): value is string => Boolean(value)))].sort((a,b)=>a.localeCompare(b,"en",{numeric:true,sensitivity:"base"}));
const assetValues = (selector: (item: RoadmapItem) => string | undefined) => unique(allItems.filter(item=>item.type==="asset").map(selector));
const lifecycleValues = assetValues(item=>item.asset?.lifecycle);
const familyValues = assetValues(item=>item.asset?.lifecycleData?.family?.id);
const acquisitionValues = unique(allItems.filter(item=>item.type==="asset").flatMap(item=>[item.asset?.acquisitionMethod,...(item.asset?.acquisition??[])]));
const productionMethodValues=assetValues(item=>item.asset?.productionMethod);
const nodeTargetIds=allItems.filter(item=>item.type!=="root").map(item=>item.id);
const fields: FilterFieldDefinition[] = [
 {id:"type",label:"Node type",values:Object.keys(nodeTypePresentation).filter(type=>type!=="root"),group:"Roadmap"},
 {id:"status",label:"Status",values:Object.keys(statusLabels),group:"Roadmap"},
 {id:"priority",label:"Priority",values:["P0","P1","P2","P3","unassigned"],group:"Roadmap"},
 {id:"stage",label:"Development stage",values:[...unique(allItems.filter(item=>item.type==="stage").map(item=>item.id)),"unassigned"],group:"Roadmap"}, 
 {id:"version",label:"Target game version",values:[...unique(allItems.map(item=>item.version)),"unassigned"],group:"Roadmap"}, 
 {id:"category",label:"Asset category",values:[...assetValues(item=>item.asset?.category),"unassigned"],applicable:item=>item.type==="asset",group:"Assets"}, 
 {id:"acquisition",label:"Acquisition",values:[...acquisitionValues,"unassigned"],applicable:item=>item.type==="asset",group:"Assets"},
 {id:"production-method",label:"Production method",values:[...productionMethodValues,"unassigned"],applicable:item=>item.type==="asset",group:"Assets"}, 
 {id:"lifecycle",label:"Asset lifecycle",values:[...lifecycleValues,"unassigned"],applicable:item=>item.type==="asset",group:"Assets"}, 
 {id:"family",label:"Asset family",values:[...familyValues,"unassigned"],applicable:item=>item.type==="asset",group:"Assets"},
 {id:"asset-version",label:"Current asset version",values:[...assetValues(item=>item.asset?.lifecycleData?.versions?.find(version=>version.id===item.asset?.lifecycleData?.currentVersionId)?.version??item.asset?.assetVersion),"unassigned"],applicable:item=>item.type==="asset",group:"Assets"}, 
 {id:"license",label:"License review",values:["missing","unverified","pending","verified","restricted","rejected"],applicable:item=>item.type==="asset",group:"Assets"},
 {id:"is",label:"Readiness / predicates",values:["ready","active","waiting","blocked","on-hold","completed","invalid","has-unresolved-dependencies","placeholder","shared","reusable","deprecated","archived"],group:"Roadmap"},
 {id:"has",label:"Has",values:["resources","dependencies","required-dependencies","recommended-dependencies","dependents","unresolved-dependencies","assets","children","related","integrations","milestone-membership","replacement"],group:"Relationships"},
 {id:"id",label:"Node ID",values:nodeTargetIds,group:"Roadmap"},
 {id:"depends-on",label:"Depends on node ID",values:nodeTargetIds,group:"Dependencies"},  
 {id:"uses",label:"Uses asset ID",values:allItems.filter(item=>item.type==="asset").map(item=>item.id),group:"Relationships"},
 {id:"related",label:"Related node ID",values:nodeTargetIds,group:"Relationships"}, 
];
export const FILTER_FIELDS: readonly FilterFieldDefinition[] = fields;
export const FILTER_FIELD_BY_ID = new Map(fields.map(field=>[field.id,field]));
export const createEmptyFilterState = (): FilterState => ({conditions:[]});
export function convertSearchFilters(filters:readonly SearchFilter[]):FilterState|null{const converted:FilterCondition[]=[];for(const filter of filters){const key=filter.key as FilterFieldId;const field=FILTER_FIELD_BY_ID.get(key);if(!field)return null;const canonical=(value:string)=>normalizeSearchText(value).replace(/_/g,"-");let resolved=field.values.find(option=>canonical(option)===canonical(filter.value));if(!resolved&&key==="stage"){const stage=allItems.find(item=>item.type==="stage"&&(canonical(item.title)===canonical(filter.value)||item.id.match(/(\d+)$/)?.[1]===filter.value.replace(/^0+/,"")));resolved=stage?.id;}if(!resolved&&key==="family"){const asset=allItems.find(item=>item.type==="asset"&&item.asset?.lifecycleData?.family&&(canonical(item.asset.lifecycleData.family.id)===canonical(filter.value)||canonical(item.asset.lifecycleData.family.title)===canonical(filter.value)));resolved=asset?.asset?.lifecycleData?.family?.id;}if(!resolved)return null;if(key==="id"&&resolved==="ROOT")return null;converted.push({key,value:resolved,negative:filter.negative});}return{conditions:converted};}
export function setFilterValue(state:FilterState,key:FilterFieldId,value:string,negative=false):FilterState {
 const exists=state.conditions.some(condition=>condition.key===key&&condition.value===value&&condition.negative===negative);
 return {conditions:exists?state.conditions.filter(condition=>!(condition.key===key&&condition.value===value&&condition.negative===negative)):[...state.conditions,{key,value,negative}]};
}
export function clearFilterField(state:FilterState,key:FilterFieldId):FilterState{return{conditions:state.conditions.filter(condition=>condition.key!==key)}};
export function toggleFilterExclusion(state:FilterState,key:FilterFieldId,value:string):FilterState{const excluded=state.conditions.some(condition=>condition.key===key&&condition.value===value&&condition.negative);return{conditions:[...state.conditions.filter(condition=>!(condition.key===key&&condition.value===value)),...(excluded?[]:[{key,value,negative:true}])]};}
export function activeFilterGroupCount(state:FilterState):number{return new Set(state.conditions.map(condition=>condition.key)).size;}
export function evaluateFilterState(state:FilterState,items:readonly RoadmapItem[]=allItems,scopeIds?:ReadonlySet<string>):FilterProjection {
 const active=state.conditions.length>0;
 const matchedIds=new Set<string>();
 const parentById=new Map<string,string>();const visit=(item:RoadmapItem,parent?:string)=>{if(parent)parentById.set(item.id,parent);for(const child of item.children??[])visit(child,item.id);};for(const item of items)visit(item);
 const ancestors=(id:string)=>{const result:string[]=[];let parent=parentById.get(id);if(!parent)result.push(...getAncestorIds(id));else while(parent){result.unshift(parent);parent=parentById.get(parent);}return result;};
 for(const item of items){if(item.type==="root"||scopeIds&&!scopeIds.has(item.id))continue;if(matchesStructuredFilters(item,state.conditions))matchedIds.add(item.id);}
 const contextIds=new Set<string>();
 for(const id of matchedIds)for(const ancestorId of ancestors(id)){if(ancestorId!=="ROOT"&&!matchedIds.has(ancestorId)&&(!scopeIds||scopeIds.has(ancestorId)))contextIds.add(ancestorId);}
 const projectedIds=new Set([...matchedIds,...contextIds]);
 if(active&&matchedIds.size)projectedIds.add("ROOT");
 const expandedIds=new Set<string>();for(const id of matchedIds)for(const ancestorId of ancestors(id))expandedIds.add(ancestorId);
 return {active,matchedIds,contextIds,projectedIds,expandedIds,matchingCount:matchedIds.size,contextCount:contextIds.size,hiddenMatches:0};
}
export function getFilterFacetOptions(state:FilterState,key:FilterFieldId,items:readonly RoadmapItem[]=allItems,scopeIds?:ReadonlySet<string>):FacetOption[]{
 const field=FILTER_FIELD_BY_ID.get(key);if(!field)return[];
 const selected=new Set(state.conditions.filter(condition=>condition.key===key&&!condition.negative).map(condition=>condition.value));
 const excluded=new Set(state.conditions.filter(condition=>condition.key===key&&condition.negative).map(condition=>condition.value));return field.values.map(value=>{const base=state.conditions.filter(condition=>condition.key!==key||condition.negative||(!OR_FILTERS.has(key)&&condition.value!==value));const eligible=items.filter(item=>item.type!=="root"&&(!scopeIds||scopeIds.has(item.id))&&(!field.applicable||field.applicable(item))&&matchesStructuredFilters(item,[...base,{key,value,negative:false}]));return{value,count:new Set(eligible.map(item=>item.id)).size,selected:selected.has(value),excluded:excluded.has(value)}});
}
function conditions(...entries: FilterCondition[]):FilterState{return{conditions:entries};}
export interface FilterPreset {id:string;label:string;description:string;state:FilterState;group:"General"|"Assets"|"Planning"}
const preset=(id:string,label:string,description:string,entries:FilterCondition[],group:FilterPreset["group"]="General"):FilterPreset=>({id,label,description,state:conditions(...entries),group});
export const FILTER_PRESETS:readonly FilterPreset[]=[
 preset("all","All nodes","Remove all filter conditions.",[]),
 preset("incomplete","Incomplete work","Non-root nodes not marked completed.",[...["not_started","in_progress","review","testing","blocked","on_hold"].map(value=>({key:"status" as FilterFieldId,value,negative:false}))]),
 preset("in-progress","In progress","Manually recorded in-progress nodes.",[{key:"status",value:"in-progress",negative:false}]),
 preset("critical","Critical priority","P0 priority only.",[{key:"priority",value:"p0",negative:false}]),
 preset("blocked","Blocked nodes","Computed Blocked readiness, including explicit descendant execution policy.",[{key:"is",value:"blocked",negative:false}]),
 preset("ready-work","Ready work","Actionable work whose configured Required prerequisites are satisfied.",[{key:"is",value:"ready",negative:false}],"Planning"),
 preset("waiting-work","Waiting work","Unstarted actionable work awaiting Required prerequisites.",[{key:"is",value:"waiting",negative:false}],"Planning"),
 preset("active-work","Active work","Authored In Progress, Review, or Testing work.",[{key:"is",value:"active",negative:false}],"Planning"),
 preset("on-hold-work","On Hold work","Computed On Hold readiness.",[{key:"is",value:"on-hold",negative:false}],"Planning"),
 preset("invalid-readiness","Invalid readiness","Actionable work with invalid required-dependency configuration.",[{key:"is",value:"invalid",negative:false}],"Planning"),
 preset("review-testing","Review and testing","Nodes in review or testing status.",[{key:"status",value:"review",negative:false},{key:"status",value:"testing",negative:false}]),
 preset("current-stage","Current stage","Configured project currentStageId.",[{key:"stage",value:projectConfig.currentStageId.toLowerCase(),negative:false}]),
 preset("all-assets","All assets","Asset nodes only.",[{key:"type",value:"asset",negative:false}],"Assets"),
 preset("custom-assets","Custom assets","Assets explicitly marked custom acquisition.",[{key:"type",value:"asset",negative:false},{key:"acquisition",value:"custom",negative:false}],"Assets"),
 preset("external-assets","External assets","Assets explicitly marked external acquisition.",[{key:"type",value:"asset",negative:false},{key:"acquisition",value:"external",negative:false}],"Assets"),
 preset("placeholders","Placeholder assets","Explicit placeholder asset records.",[{key:"is",value:"placeholder",negative:false}],"Assets"),
 preset("shared-assets","Shared assets","Assets with two or more unique recorded consumers.",[{key:"is",value:"shared",negative:false}],"Assets"),
 preset("license-review","License review","Applicable missing, unverified, or pending license records.",[{key:"license",value:"missing",negative:false},{key:"license",value:"unverified",negative:false},{key:"license",value:"pending",negative:false}],"Assets"),
 preset("deprecated-assets","Deprecated assets","Assets explicitly marked deprecated.",[{key:"lifecycle",value:"deprecated",negative:false}],"Assets"),
 preset("unassigned-priority","Unassigned priority","Nodes without an authored priority.",[{key:"priority",value:"unassigned",negative:false}],"Planning"),
 preset("with-dependencies","Nodes with required or recommended dependencies","Uses explicit dependency metadata.",[{key:"has",value:"dependencies",negative:false}],"Planning"),
];
export function getFilterPreset(id:string):FilterPreset|undefined{return FILTER_PRESETS.find(entry=>entry.id===id)}
export function applyFilterPreset(id:string):FilterState{return getFilterPreset(id)?.state??createEmptyFilterState()}
export function resolveStageLabel(id:string):string{return getRoadmapItem(getSectionId(id))?.title??id}
export function scopeForBranch(rootId:string):Set<string>{return new Set([rootId,...allItems.filter(item=>getAncestorIds(item.id).includes(rootId)).map(item=>item.id)])}
