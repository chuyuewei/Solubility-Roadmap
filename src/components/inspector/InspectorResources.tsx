import { useState } from "react";
import { BookOpen, ExternalLink, Globe, Search } from "lucide-react";

import {
  InspectorEmpty,
  InspectorSection,
} from "@/components/inspector/InspectorShared";

import type { RoadmapItem } from "@/types/roadmap";

interface InspectorResourcesProps {
  item: RoadmapItem;
}

function parseExternalUrl(value: string): URL | null {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    if (url.username || url.password) {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

const searchPlatforms = [
  { id: "roblox", label: "Roblox Creator Store", url: (q: string) => `https://create.roblox.com/store/models?keyword=${encodeURIComponent(q)}` },
  { id: "sketchfab", label: "Sketchfab", url: (q: string) => `https://sketchfab.com/search?type=models&q=${encodeURIComponent(q)}` },
  { id: "ambientcg", label: "ambientCG", url: (q: string) => `https://ambientcg.com/list?search=${encodeURIComponent(q)}` },
  { id: "freesound", label: "Freesound", url: (q: string) => `https://freesound.org/search/?q=${encodeURIComponent(q)}` },
  { id: "fab", label: "Fab", url: (q: string) => `https://www.fab.com/search?q=${encodeURIComponent(q)}` },
  { id: "google", label: "Web search", url: (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}` },
];

export function InspectorResources({ item }: InspectorResourcesProps) {
  const [platformId, setPlatformId] = useState(item.type === "asset" && /audio|sound/i.test(item.title) ? "freesound" : item.type === "asset" ? "roblox" : "google");
  const resources = item.resources ?? [];

  const keywords = [
    ...new Set(
      (item.keywords ?? []).map((keyword) => keyword.trim()).filter(Boolean),
    ),
  ];

  if (!resources.length && !keywords.length) {
    return (
      <InspectorEmpty
        icon={BookOpen}
        title="No resources"
        description="No reference links or search keywords have been added to this node."
      />
    );
  }

  return (
    <div className="slb-ins-content">
      {resources.length > 0 && (
        <InspectorSection
          title="Reference links"
          icon={Globe}
          count={resources.length}
        >
          <div className="slb-ins-resource-list">
            {resources.map((resource, index) => {
              const url = parseExternalUrl(resource.url);

              if (!url) {
                return (
                  <div
                    key={`${index}:${resource.title}`}
                    className="slb-ins-invalid-resource"
                  >
                    <strong>{resource.title}</strong>

                    <span>Invalid resource URL</span>
                  </div>
                );
              }

              return (
                <a
                  key={`${index}:${resource.url}`}
                  className="slb-ins-resource"
                  href={url.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                >
                  <div className="slb-ins-resource-icon">
                    <Globe size={17} strokeWidth={1.6} />
                  </div>

                  <div className="slb-ins-resource-content">
                    <div className="slb-ins-resource-title">
                      {resource.title}
                    </div>

                    <div className="slb-ins-resource-domain">
                      {url.hostname}
                    </div>

                    {resource.description && (
                      <div
                        className="slb-ins-resource-description"
                        lang="zh-CN"
                      >
                        {resource.description}
                      </div>
                    )}
                  </div>

                  <ExternalLink size={14} strokeWidth={1.6} />
                </a>
              );
            })}
          </div>
        </InspectorSection>
      )}

      {keywords.length > 0 && (
        <InspectorSection
          title={item.type === "asset" ? "Asset search" : "Search keywords"}
          icon={Search}
          count={keywords.length}
        >
          <label className="slb-ins-platform-picker">
            <span>Search platform</span>
            <select value={platformId} onChange={(event) => setPlatformId(event.target.value)}>
              {searchPlatforms.map((platform) => <option key={platform.id} value={platform.id}>{platform.label}</option>)}
            </select>
          </label>
          <div className="slb-ins-keywords">
            {keywords.map((keyword) => {
              const platform = searchPlatforms.find((entry) => entry.id === platformId) ?? searchPlatforms[0];
              return <a key={keyword} className="slb-ins-keyword" href={platform.url(keyword)} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
                <Search size={12} strokeWidth={1.7} /><span>{keyword}</span><ExternalLink size={11}/>
              </a>;
            })}
          </div>
          <p className="slb-ins-caption">Search opens the selected platform in a new tab. Check each listing’s license before use.</p>
        </InspectorSection>
      )}
    </div>
  );
}
