import { useCallback, useEffect, useRef, useState } from "react";
import { getRoadmapItem } from "@/lib/roadmap-index";
import { buildAbsoluteNodeLink, buildNodeHash, createNavigationHistory, jumpHistory, moveHistory, parseNodeHash, pushNavigationEntry, saveCurrentSnapshot, type NavigationHistory, type NavigationSource, type NavigationTarget } from "@/lib/navigation";
import type { RoadmapItem } from "@/types/roadmap";

export function getNodeDirectLink(id:string,tab:"overview"|"tasks"|"resources"|"lifecycle"|"related"="overview"):string{return buildAbsoluteNodeLink(id,tab)}
type NavigationCallback<T>=(item:RoadmapItem|null,snapshot?:T|null,target?:NavigationTarget|null)=>void;
export function useInspectorNavigation<T=unknown>(onNavigate:NavigationCallback<T>,captureSnapshot:()=>T){
 const [history,setHistory]=useState<NavigationHistory>(createNavigationHistory);const historyRef=useRef(history);const callback=useRef(onNavigate);const capture=useRef(captureSnapshot);const lastLocation=useRef("");
 useEffect(()=>{callback.current=onNavigate},[onNavigate]);useEffect(()=>{capture.current=captureSnapshot},[captureSnapshot]);
 const commit=useCallback((next:NavigationHistory)=>{historyRef.current=next;setHistory(next)},[]);
 const writeLocation=useCallback((target:NavigationTarget,entryId:string,method:"push"|"replace")=>{const hash=buildNodeHash(target);const state={...(window.history.state&&typeof window.history.state==="object"?window.history.state:{}),roadmapNavigation:true,navEntryId:entryId};if(window.location.hash!==hash||window.history.state?.navEntryId!==entryId){if(method==="push")window.history.pushState(state,"",hash);else window.history.replaceState(state,"",hash)}lastLocation.current=`${hash}:${entryId}`},[]);
 const navigate=useCallback((item:RoadmapItem,requestedTab?:NavigationTarget["tab"],source:NavigationSource="other")=>{
  const parsed=parseNodeHash(window.location.hash);const currentTab=parsed.status==="valid"&&parsed.target.nodeId===item.id?parsed.target.tab:"overview";const target={nodeId:item.id,tab:requestedTab??currentTab};
  const before=saveCurrentSnapshot(historyRef.current,capture.current());
  const entry={entryId:`${Date.now()}-${Math.random().toString(36).slice(2)}`,target,snapshot:null,source,createdAt:Date.now()};
  const next=pushNavigationEntry(before,entry);commit(next);const current=next.entries[next.index];writeLocation(current.target,current.entryId,"push");callback.current(item,null,current.target);
 },[commit,writeLocation]);
 const move=useCallback((delta:number)=>{
  const before=saveCurrentSnapshot(historyRef.current,capture.current());const result=moveHistory(before,delta);if(!result.entry)return;commit(result.history);const item=getRoadmapItem(result.entry.target.nodeId);if(!item)return;writeLocation(result.entry.target,result.entry.entryId,"replace");callback.current(item,result.entry.snapshot as T|null,result.entry.target);
 },[commit,writeLocation]);
 const goBack=useCallback(()=>move(-1),[move]);const goForward=useCallback(()=>move(1),[move]);
 const updateTab=useCallback((tab:NavigationTarget["tab"])=>{const current=historyRef.current.entries[historyRef.current.index];if(!current)return;const item=getRoadmapItem(current.target.nodeId);if(!item||(tab==="lifecycle"&&item.type!=="asset"))return;const target={...current.target,tab};const entries=historyRef.current.entries.slice();entries[historyRef.current.index]={...current,target};commit({...historyRef.current,entries});writeLocation(target,current.entryId,"replace")},[commit,writeLocation]);
 const clear=useCallback(()=>{commit(createNavigationHistory());if(window.location.hash)window.history.replaceState({roadmapNavigation:false},"",window.location.pathname+window.location.search);lastLocation.current=""},[commit]);
 useEffect(()=>{
  const applyLocation=(event?:PopStateEvent)=>{
   const parsed=parseNodeHash(window.location.hash);const state=event?.state??window.history.state;const entryId=typeof state?.navEntryId==="string"?state.navEntryId:null;const signature=`${window.location.hash}:${entryId??""}`;if(signature===lastLocation.current)return;lastLocation.current=signature;
   if(parsed.status!=="valid"){
    if(window.location.hash){window.history.replaceState({roadmapNavigation:false},"",window.location.pathname+window.location.search)}
    callback.current(null,null,null);return;
   }
   const item=getRoadmapItem(parsed.target.nodeId);if(!item){window.history.replaceState({roadmapNavigation:false},"",window.location.pathname+window.location.search);callback.current(null,null,null);return;}
   const currentEntry=historyRef.current.entries[historyRef.current.index];
   if(entryId){const saved=saveCurrentSnapshot(historyRef.current,capture.current());const located=jumpHistory(saved,entryId);if(located.entry&&located.entry.target.nodeId===parsed.target.nodeId&&located.entry.target.tab===parsed.target.tab){commit(located.history);callback.current(item,located.entry.snapshot as T|null,located.entry.target);return;}}
   if(currentEntry?.target.nodeId===item.id&&currentEntry.target.tab===parsed.target.tab){callback.current(item,currentEntry.snapshot as T|null,currentEntry.target);return;}
   const entry={entryId:`${Date.now()}-${Math.random().toString(36).slice(2)}`,target:parsed.target,snapshot:null,source:"browser-history" as const,createdAt:Date.now()};const next=pushNavigationEntry(saveCurrentSnapshot(historyRef.current,capture.current()),entry);commit(next);const current=next.entries[next.index];window.history.replaceState({...state,roadmapNavigation:true,navEntryId:current.entryId},"",buildNodeHash(current.target));lastLocation.current=`${buildNodeHash(current.target)}:${current.entryId}`;callback.current(item,null,current.target);
  };
  const onPop=(event:PopStateEvent)=>applyLocation(event);const onHash=()=>applyLocation();window.addEventListener("popstate",onPop);window.addEventListener("hashchange",onHash);applyLocation();return()=>{window.removeEventListener("popstate",onPop);window.removeEventListener("hashchange",onHash)};
 },[commit]);
 return{navigate,record:navigate,goBack,goForward,clear,updateTab,canGoBack:history.index>0,canGoForward:history.index>=0&&history.index<history.entries.length-1};
}
