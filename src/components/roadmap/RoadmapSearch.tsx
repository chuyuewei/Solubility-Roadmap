import { useState } from "react";

import * as Dialog from "@radix-ui/react-dialog";

import { Search, CornerDownLeft } from "lucide-react";

import type { RoadmapItem } from "@/types/roadmap";

interface Props {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  items: RoadmapItem[];
  onSelect: (item: RoadmapItem) => void;
}

export function RoadmapSearch({
  open,
  onOpenChange,
  items,
  onSelect,
}: Props) {
  const [query, setQuery] = useState("");

  const results = items.filter((item) =>
    [
      item.title,
      item.description,
      item.id,
      item.version ?? "",
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  function select(item: RoadmapItem) {
    onSelect(item);
    setQuery("");
    onOpenChange(false);
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={onOpenChange}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="search-overlay" />

        <Dialog.Content
          className="search-dialog"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">
            Search roadmap
          </Dialog.Title>

          <div className="search-input">
            <Search size={17} />

            <input
              placeholder="Search nodes, systems, assets..."
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
              }}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  results[0]
                ) {
                  select(results[0]);
                }
              }}
            />

            <Dialog.Close asChild>
              <button className="search-escape">
                ESC
              </button>
            </Dialog.Close>
          </div>

          <div className="search-results">
            <div className="section-label px-3 py-2">
              Results · {results.length}
            </div>

            {results.length === 0 && (
              <div className="p-8 text-center text-sm text-zinc-500">
                No matching nodes found.
              </div>
            )}

            {results.map((item) => (
              <button
                key={item.id}
                className="search-result"
                onClick={() => select(item)}
              >
                <div className="min-w-0 text-left">
                  <div className="truncate text-[13px]">
                    {item.title}
                  </div>

                  <div className="technical-text mt-1">
                    {item.id} · {item.type}
                  </div>
                </div>

                <CornerDownLeft
                  size={14}
                  className="text-zinc-500"
                />
              </button>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
