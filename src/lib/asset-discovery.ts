import type { RoadmapItem } from "@/types/roadmap";

export type SearchIntent = "assets" | "references" | "tutorials";
export type PlatformCategory = "Roblox" | "3D Models" | "Materials" | "Audio" | "Icons & UI" | "Documentation" | "Reference" | "Web Search";
export type SearchCapability = "direct" | "website";
export interface SearchPlatform { id: string; name: string; category: PlatformCategory; officialUrl: string; capability: SearchCapability; intents: SearchIntent[]; aliases: string[]; buildSearch?: (query: string) => string }
const q = (query: string) => new URLSearchParams({ q: query }).toString();
const queryUrl = (base: string, key = "q") => (query: string) => `${base}?${new URLSearchParams({ [key]: query })}`;

/** Central registry; only entries marked direct expose an explicit query builder. */
export const SEARCH_PLATFORMS: readonly SearchPlatform[] = [
  { id:"roblox-store",name:"Roblox Creator Store",category:"Roblox",officialUrl:"https://create.roblox.com/store",capability:"direct",intents:["assets"],aliases:["roblox","creator","marketplace"],buildSearch:queryUrl("https://create.roblox.com/store/models","keyword") },
  { id:"creator-hub",name:"Roblox Creator Hub",category:"Documentation",officialUrl:"https://create.roblox.com/docs",capability:"website",intents:["tutorials"],aliases:["roblox docs","documentation"] },
  { id:"devforum",name:"Roblox DevForum",category:"Roblox",officialUrl:"https://devforum.roblox.com/",capability:"website",intents:["tutorials","references"],aliases:["forum","dev forum"] },
  { id:"sketchfab",name:"Sketchfab",category:"3D Models",officialUrl:"https://sketchfab.com/",capability:"direct",intents:["assets","references"],aliases:["3d","models"],buildSearch:(query)=>`https://sketchfab.com/search?type=models&${q(query)}` },
  { id:"fab",name:"Fab",category:"3D Models",officialUrl:"https://www.fab.com/",capability:"direct",intents:["assets"],aliases:["unreal marketplace"],buildSearch:queryUrl("https://www.fab.com/search") },
  { id:"cgtrader",name:"CGTrader",category:"3D Models",officialUrl:"https://www.cgtrader.com/",capability:"website",intents:["assets"],aliases:["cg trader"] },
  { id:"blenderkit",name:"BlenderKit",category:"3D Models",officialUrl:"https://www.blenderkit.com/",capability:"website",intents:["assets","tutorials"],aliases:["blender"] },
  { id:"polyhaven",name:"Poly Haven",category:"Materials",officialUrl:"https://polyhaven.com/",capability:"website",intents:["assets","references"],aliases:["hdri","textures"] },
  { id:"ambientcg",name:"ambientCG",category:"Materials",officialUrl:"https://ambientcg.com/",capability:"direct",intents:["assets"],aliases:["ambient cg","pbr"],buildSearch:queryUrl("https://ambientcg.com/list","search") },
  { id:"freesound",name:"Freesound",category:"Audio",officialUrl:"https://freesound.org/",capability:"direct",intents:["assets"],aliases:["sound","sfx"],buildSearch:queryUrl("https://freesound.org/search/","q") },
  { id:"pixabay",name:"Pixabay",category:"Audio",officialUrl:"https://pixabay.com/",capability:"website",intents:["assets","references"],aliases:["images","music"] },
  { id:"google-fonts",name:"Google Fonts",category:"Icons & UI",officialUrl:"https://fonts.google.com/",capability:"website",intents:["assets"],aliases:["fonts"] },
  { id:"lucide",name:"Lucide",category:"Icons & UI",officialUrl:"https://lucide.dev/",capability:"website",intents:["assets"],aliases:["icons"] },
  { id:"github",name:"GitHub",category:"Documentation",officialUrl:"https://github.com/",capability:"website",intents:["tutorials","assets"],aliases:["code","repository"] },
  { id:"youtube",name:"YouTube",category:"Documentation",officialUrl:"https://www.youtube.com/",capability:"website",intents:["tutorials","references"],aliases:["video"] },
  { id:"google",name:"Google Search",category:"Web Search",officialUrl:"https://www.google.com/",capability:"direct",intents:["assets","references","tutorials"],aliases:["web","search"],buildSearch:queryUrl("https://www.google.com/search") },
  { id:"google-images",name:"Google Images",category:"Reference",officialUrl:"https://images.google.com/",capability:"website",intents:["references"],aliases:["images","visual"] },
  { id:"bing-images",name:"Bing Images",category:"Reference",officialUrl:"https://www.bing.com/images",capability:"website",intents:["references"],aliases:["bing","images"] },
  { id:"pinterest",name:"Pinterest",category:"Reference",officialUrl:"https://www.pinterest.com/",capability:"website",intents:["references"],aliases:["moodboard"] },
  { id:"artstation",name:"ArtStation",category:"Reference",officialUrl:"https://www.artstation.com/",capability:"website",intents:["references"],aliases:["art"] },
] as const;
const byId = new Map(SEARCH_PLATFORMS.map(platform => [platform.id, platform]));
export function getSearchPlatform(id: string | null | undefined): SearchPlatform { return byId.get(id ?? "") ?? byId.get("google")!; }
export function buildSearchAction(platformId: string, query: string): { kind:"direct"; url:string } | { kind:"website"; url:string } | { kind:"unavailable" } {
  const platform = byId.get(platformId), text = query.trim();
  if (!platform || !text || text.length > 300) return { kind:"unavailable" };
  const candidate = platform.buildSearch?.(text);
  if (!candidate) return { kind:"website", url:platform.officialUrl };
  try { const url = new URL(candidate); if (url.protocol !== "https:" || url.username || url.password || url.hostname !== new URL(platform.officialUrl).hostname) return { kind:"unavailable" }; return { kind:"direct", url:url.href }; } catch { return { kind:"unavailable" }; }
}
const recommendations: Record<string, Partial<Record<SearchIntent,string[]>>> = {
 model:{assets:["roblox-store","sketchfab","fab","cgtrader","blenderkit"],references:["google-images","sketchfab","artstation","pinterest"],tutorials:["youtube","creator-hub","devforum","github"]},
 material:{assets:["polyhaven","ambientcg","google"],references:["google-images","bing-images"],tutorials:["creator-hub","youtube"]},
 texture:{assets:["polyhaven","ambientcg","google"],references:["google-images","bing-images"],tutorials:["creator-hub","youtube"]},
 audio:{assets:["roblox-store","freesound","pixabay"],references:["youtube","google-images"],tutorials:["creator-hub","youtube","devforum"]},
 icon:{assets:["lucide","google-fonts","github"],references:["behance","pinterest","google-images"],tutorials:["creator-hub","devforum","youtube"]},
 font:{assets:["google-fonts","google"],references:["behance","google-images"],tutorials:["creator-hub","devforum"]},
 system:{assets:["creator-hub","devforum","github"],references:["google","youtube"],tutorials:["creator-hub","devforum","youtube","github"]},
};
export function recommendPlatforms(item: RoadmapItem, intent: SearchIntent): SearchPlatform[] {
 const category=(item.asset?.subcategory ?? item.asset?.category ?? item.type).toLowerCase();
 const key= /audio|sound|music|voice/.test(category) ? "audio" : /material|texture|decal/.test(category) ? "material" : /icon|ui|font/.test(category) ? (/font/.test(category)?"font":"icon") : /system|task|stage/.test(category) ? "system" : "model";
 const ids=recommendations[key]?.[intent] ?? recommendations.model[intent] ?? ["google"];
 return [...new Set(ids)].map(id=>byId.get(id)).filter((p):p is SearchPlatform=>p !== undefined).filter(p=>p.intents.includes(intent));
}
export function searchPlatformsForIntent(intent: SearchIntent): SearchPlatform[] { return SEARCH_PLATFORMS.filter(platform=>platform.intents.includes(intent)); }
export function normalizeKeyword(value: string) { return value.normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase(); }
export function getKeywords(item: RoadmapItem) { const seen=new Set<string>(); return [...(item.keywords ?? []),...(item.asset?.keywordGroups ?? []).flatMap(group=>group.keywords)].map(value=>value.trim()).filter(value=>{const key=normalizeKeyword(value);if(!key||seen.has(key))return false;seen.add(key);return true;}); }
export function composeQuery(base: string, modifiers: readonly string[]) {
 const seen=new Set<string>(); const unique=modifiers.map(value=>value.trim()).filter(value=>{const key=normalizeKeyword(value);if(!key||seen.has(key))return false;seen.add(key);return true;});
 const words=base.trim().split(/\s+/).filter(Boolean); const normalized=words.map(normalizeKeyword);
 for(const modifier of unique){const phrase=modifier.split(/\s+/).map(normalizeKeyword);for(let i=0;i<=normalized.length-phrase.length;){if(phrase.every((word,j)=>normalized[i+j]===word)){words.splice(i,phrase.length);normalized.splice(i,phrase.length);}else i++;}}
 const remaining=words.join(' '); return [...unique,remaining].filter(Boolean).join(' ');
}
