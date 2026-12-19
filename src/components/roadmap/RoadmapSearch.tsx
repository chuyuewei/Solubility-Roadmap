import { Fragment, useEffect, useMemo, useRef, useState } from "react";

import * as Dialog from "@radix-ui/react-dialog";

import {
  ArrowDown,
  ArrowUp,
  CornerDownLeft,
  History,
  Search,
  SearchX,
  X,
} from "lucide-react";

import {
  getNodeIcon,
  nodeTypePresentation,
  priorityPresentation,
} from "@/lib/node-presentation";

import {
  getNodePath,
  getSearchTokens,
  searchRoadmap,
  type SearchCategory,
  type SearchResult,
} from "@/lib/roadmap-search";

import type { RoadmapItem } from "@/types/roadmap";

interface RoadmapSearchProps {
  open: boolean;

  onOpenChange: (open: boolean) => void;

  onSelect: (item: RoadmapItem) => void;

  recentItems: RoadmapItem[];

  onClearRecent: () => void;
}

const categories: {
  id: SearchCategory;

  label: string;
}[] = [
  {
    id: "all",

    label: "All",
  },

  {
    id: "stage",

    label: "Stages",
  },

  {
    id: "system",

    label: "Systems",
  },

  {
    id: "task",

    label: "Tasks",
  },

  {
    id: "asset",

    label: "Assets",
  },

  {
    id: "milestone",

    label: "Milestones",
  },

  {
    id: "operations",

    label: "Operations",
  },
];

const RESULT_PAGE_SIZE = 60;

function HighlightText({
  text,

  query,
}: {
  text: string;

  query: string;
}) {
  const tokens = getSearchTokens(query);

  if (!tokens.length) {
    return <>{text}</>;
  }

  const escaped = tokens
    .sort((a, b) => b.length - a.length)
    .map((token) =>
      token.replace(
        /[.*+?^${}()|[\]\\]/g,

        "\\$&",
      ),
    );

  const expression = new RegExp(
    `(${escaped.join("|")})`,

    "gi",
  );

  return (
    <>
      {text
        .split(expression)
        .map((part, index) =>
          index % 2 === 1 ? (
            <mark key={index}>{part}</mark>
          ) : (
            <Fragment key={index}>{part}</Fragment>
          ),
        )}
    </>
  );
}

export function RoadmapSearch({
  open,

  onOpenChange,

  onSelect,

  recentItems,

  onClearRecent,
}: RoadmapSearchProps) {
  const [query, setQuery] = useState("");

  const [category, setCategory] = useState<SearchCategory>("all");

  const [activeIndex, setActiveIndex] = useState(0);

  const [limit, setLimit] = useState(RESULT_PAGE_SIZE);

  const inputRef = useRef<HTMLInputElement>(null);

  const listRef = useRef<HTMLDivElement>(null);

  const showRecent =
    !query.trim() && category === "all" && recentItems.length > 0;

  const results = useMemo<SearchResult[]>(() => {
    if (!open) {
      return [];
    }

    if (showRecent) {
      return recentItems.map((item) => ({
        item,

        score: 0,

        path: getNodePath(item),
      }));
    }

    return searchRoadmap(
      query,

      category,
    );
  }, [open, query, category, recentItems, showRecent]);

  const visibleResults = results.slice(0, limit);

  const selectedIndex = Math.min(
    activeIndex,

    Math.max(
      0,

      visibleResults.length - 1,
    ),
  );

  useEffect(() => {
    setActiveIndex(0);

    setLimit(RESULT_PAGE_SIZE);

    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [query, category, showRecent]);

  useEffect(() => {
    if (!open) {
      setQuery("");

      setCategory("all");

      setActiveIndex(0);

      setLimit(RESULT_PAGE_SIZE);
    }
  }, [open]);

  useEffect(() => {
    const item = listRef.current?.querySelector(
      `[data-result-index="${selectedIndex}"]`,
    );

    item?.scrollIntoView({
      block: "nearest",
    });
  }, [selectedIndex, limit]);

  function selectItem(item: RoadmapItem) {
    onOpenChange(false);

    onSelect(item);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="slb-search-overlay" />

        <Dialog.Content
          className="slb-search-dialog"
          onOpenAutoFocus={(event) => {
            event.preventDefault();

            inputRef.current?.focus();
          }}
        >
          <Dialog.Title className="sr-only">Search roadmap</Dialog.Title>

          <Dialog.Description className="sr-only">
            Search development nodes, documentation and resources.
          </Dialog.Description>

          <div className="slb-search-input-row">
            <Search size={19} strokeWidth={1.7} />

            <input
              ref={inputRef}
              value={query}
              role="combobox"
              aria-label="Search roadmap"
              aria-expanded={true}
              aria-controls="roadmap-search-results"
              aria-autocomplete="list"
              aria-activedescendant={
                visibleResults.length
                  ? `search-result-${selectedIndex}`
                  : undefined
              }
              placeholder="Search nodes, systems, assets or documentation..."
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => {
                setQuery(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) {
                  return;
                }

                if (event.key === "ArrowDown") {
                  event.preventDefault();

                  if (
                    selectedIndex === visibleResults.length - 1 &&
                    visibleResults.length < results.length
                  ) {
                    setLimit((value) => value + RESULT_PAGE_SIZE);
                  }

                  setActiveIndex(
                    Math.max(
                      0,

                      Math.min(
                        selectedIndex + 1,

                        results.length - 1,
                      ),
                    ),
                  );
                }

                if (event.key === "ArrowUp") {
                  event.preventDefault();

                  setActiveIndex(
                    Math.max(
                      0,

                      selectedIndex - 1,
                    ),
                  );
                }

                if (event.key === "Enter") {
                  event.preventDefault();

                  const result = visibleResults[selectedIndex];

                  if (result) {
                    selectItem(result.item);
                  }
                }
              }}
            />

            {query && (
              <button
                type="button"
                className="slb-search-close"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");

                  inputRef.current?.focus();
                }}
              >
                <X size={16} />
              </button>
            )}

            <Dialog.Close asChild>
              <button
                type="button"
                className="slb-search-escape"
                aria-label="Close search"
              >
                Esc
              </button>
            </Dialog.Close>
          </div>

          <div className="slb-search-categories">
            {categories.map((entry) => (
              <button
                key={entry.id}
                type="button"
                data-active={category === entry.id}
                aria-pressed={category === entry.id}
                onClick={() => {
                  setCategory(entry.id);

                  inputRef.current?.focus();
                }}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div className="slb-search-result-heading">
            <div>
              {showRecent && <History size={13} />}

              <span aria-live="polite">
                {showRecent ? "Recently viewed" : `${results.length} results`}
              </span>
            </div>

            {showRecent && (
              <button type="button" onClick={onClearRecent}>
                Clear history
              </button>
            )}
          </div>

          <div
            ref={listRef}
            id="roadmap-search-results"
            role="listbox"
            aria-label="Roadmap results"
            className="slb-search-results"
          >
            {!visibleResults.length && (
              <div className="slb-search-empty">
                <SearchX size={29} strokeWidth={1.5} />

                <strong>No results found</strong>

                <p>Try another keyword or category.</p>
              </div>
            )}

            {visibleResults.map((result, index) => {
              const { item } = result;

              const Icon = getNodeIcon(item);

              const presentation = nodeTypePresentation[item.type];

              const priority = item.priority
                ? priorityPresentation[item.priority]
                : null;

              return (
                <div
                  key={item.id}
                  id={`search-result-${index}`}
                  role="option"
                  aria-selected={selectedIndex === index}
                  data-active={selectedIndex === index}
                  data-result-index={index}
                  className="slb-search-result"
                  onMouseEnter={() => {
                    setActiveIndex(index);
                  }}
                  onClick={() => {
                    selectItem(item);
                  }}
                >
                  <div
                    className="slb-search-result-icon"
                    style={{
                      color: presentation.color,

                      background: presentation.surface,
                    }}
                  >
                    <Icon size={18} strokeWidth={1.7} />
                  </div>

                  <div className="slb-search-result-info">
                    <div className="slb-search-result-title">
                      <HighlightText text={item.title} query={query} />
                    </div>

                    <div className="slb-search-result-path">
                      <HighlightText text={result.path} query={query} />
                    </div>

                    {result.snippet && (
                      <div className="slb-search-snippet" lang="zh-CN">
                        <HighlightText text={result.snippet} query={query} />
                      </div>
                    )}
                  </div>

                  <div className="slb-search-result-meta">
                    {priority && (
                      <span
                        style={{
                          color: priority.color,
                        }}
                      >
                        {item.priority}
                      </span>
                    )}

                    <code>
                      <HighlightText text={item.id} query={query} />
                    </code>
                  </div>
                </div>
              );
            })}
          </div>

          {visibleResults.length < results.length && (
            <button
              type="button"
              className="slb-search-more"
              onClick={() => {
                setLimit((value) => value + RESULT_PAGE_SIZE);

                inputRef.current?.focus();
              }}
            >
              Show more results
            </button>
          )}

          <div className="slb-search-footer">
            <div>
              <kbd>
                <ArrowUp size={11} />
              </kbd>

              <kbd>
                <ArrowDown size={11} />
              </kbd>

              <span>Navigate</span>
            </div>

            <div>
              <kbd>
                <CornerDownLeft size={11} />
              </kbd>

              <span>Open node</span>
            </div>

            <div>
              <kbd>Esc</kbd>

              <span>Close</span>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
