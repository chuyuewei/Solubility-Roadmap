import type { RoadmapItem } from "@/types/roadmap";
import { createEmptyFilterState, evaluateFilterState, scopeForBranch, activeFilterGroupCount, getFilterFacetOptions, setFilterValue, clearFilterField, FILTER_PRESETS, applyFilterPreset, type FilterState, type FilterFieldId, type FilterProjection } from "@/lib/filter-engine";
export type { FilterFieldId, FilterProjection } from "@/lib/filter-engine";
export type FilterPriority = "P0"|"P1"|"P2"|"P3"|"unassigned";
export type RoadmapFilters = FilterState;
export interface FilterResult extends FilterProjection { count:number; visibleIds:Set<string> }
export const createEmptyFilters=createEmptyFilterState;
export const getActiveFilterCount=activeFilterGroupCount;
export const toggleFilterValue=setFilterValue;
export { clearFilterField, getFilterFacetOptions, FILTER_PRESETS, applyFilterPreset };
export function matchesFilters(item:RoadmapItem,filters:RoadmapFilters):boolean { return evaluateFilterState(filters,[item]).matchedIds.has(item.id); }
export function filterRoadmap(filters:RoadmapFilters,scopeRootId?:string):FilterResult { const result=evaluateFilterState(filters,undefined,scopeRootId?scopeForBranch(scopeRootId):undefined);return {...result,count:result.matchingCount,visibleIds:result.projectedIds}; }
/** Legacy preset IDs remain supported for existing call sites while the registry is authoritative. */
export function createFilterPreset(preset:"incomplete"|"progress"|"blocked"|"critical"|"assets"){const ids:Record<string,string>={progress:"in-progress",assets:"all-assets"};return applyFilterPreset(ids[preset]??preset)}
