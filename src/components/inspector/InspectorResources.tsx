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

export function InspectorResources({ item }: InspectorResourcesProps) {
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
          title="Search keywords"
          icon={Search}
          count={keywords.length}
        >
          <div className="slb-ins-keywords">
            {keywords.map((keyword) => (
              <a
                key={keyword}
                className="slb-ins-keyword"
                href={
                  "https://www.google.com/search?q=" +
                  encodeURIComponent(keyword)
                }
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
              >
                <Search size={12} strokeWidth={1.7} />

                <span>{keyword}</span>
              </a>
            ))}
          </div>

          <p className="slb-ins-caption">
            Select a keyword to search on Google.
          </p>
        </InspectorSection>
      )}
    </div>
  );
}
