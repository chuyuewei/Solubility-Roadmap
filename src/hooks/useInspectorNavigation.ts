import { useCallback, useEffect, useRef, useState } from "react";
import { getRoadmapItem } from "@/lib/roadmap-index";
import { buildAbsoluteNodeLink, buildNodeHash, createNavigationHistory, moveHistory, parseNodeHash, pushNavigationEntry, type NavigationHistory } from "@/lib/navigation";
import type { RoadmapItem } from "@/types/roadmap";

export function getNodeDirectLink(id:string,tab:"overview"|"tasks"|"resources"|"lifecycle"|"related"="overview"):string{return buildAbsoluteNodeLink(id,tab)}
export function useInspectorNavigation(onNavigate:(item:RoadmapItem)=>void){
 const [history,setHistory]=useState<NavigationHistory>(createNavigationHistory);const historyRef=useRef(history);const callback=useRef(onNavigate);const restoring=useRef(false);
 useEffect(()=>{callback.current=onNavigate},[onNavigate]);
 const commit=useCallback((next:NavigationHistory)=>{historyRef.current=next;setHistory(next)},[]);
 const navigate=useCallback((item:RoadmapItem)=>{const parsed=parseNodeHash(window.location.hash);const tab=parsed.status==="valid"&&parsed.target.nodeId===item.id?parsed.target.tab:"overview";const entry={entryId:`${Date.now()}-${Math.random().toString(36).slice(2)}`,target:{nodeId:item.id,tab},snapshot:null,source:"other" as const,createdAt:Date.now()};commit(pushNavigationEntry(historyRef.current,entry));if(!restoring.current){const hash=buildNodeHash(entry.target);if(window.location.hash!==hash)window.history.pushState({roadmapNavigation:true},"",hash)}restoring.current=false;callback.current(item)},[commit]);
 const record=navigate;
 const move=useCallback((delta:number)=>{const result=moveHistory(historyRef.current,delta);if(!result.entry)return;commit(result.history);const item=getRoadmapItem(result.entry.target.nodeId);if(!item)return;restoring.current=true;const hash=buildNodeHash(result.entry.target);if(window.location.hash!==hash)window.history.replaceState({roadmapNavigation:true},"",hash);callback.current(item)},[commit]);
 const goBack=useCallback(()=>move(-1),[move]);const goForward=useCallback(()=>move(1),[move]);
 const clear=useCallback(()=>{commit(createNavigationHistory());if(window.location.hash)window.history.replaceState(window.history.state,"",window.location.pathname+window.location.search)},[commit]);
 useEffect(()=>{const applyLocation=()=>{const parsed=parseNodeHash(window.location.hash);if(parsed.status!=="valid")return;const item=getRoadmapItem(parsed.target.nodeId);if(!item)return;const current=historyRef.current.entries[historyRef.current.index];if(current?.target.nodeId===item.id&&current.target.tab===parsed.target.tab){callback.current(item);return}restoring.current=true;commit(pushNavigationEntry(historyRef.current,{entryId:`${Date.now()}-${Math.random().toString(36).slice(2)}`,target:parsed.target,snapshot:null,source:"browser-history",createdAt:Date.now()}));callback.current(item)};const onHash=()=>applyLocation();window.addEventListener("popstate",onHash);window.addEventListener("hashchange",onHash);applyLocation();return()=>{window.removeEventListener("popstate",onHash);window.removeEventListener("hashchange",onHash)}},[commit]);
 return{navigate,record,goBack,goForward,clear,canGoBack:history.index>0,canGoForward:history.index>=0&&history.index<history.entries.length-1};
}
