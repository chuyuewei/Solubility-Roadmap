import { useMemo, useState } from "react";

import * as Dialog from "@radix-ui/react-dialog";

import { Check, SlidersHorizontal, X } from "lucide-react";

import { stages } from "@/data/roadmap";

import { statusLabels } from "@/lib/progress";

import { nodeTypePresentation } from "@/lib/node-presentation";

import {
  availableVersions,
  createEmptyFilters,
  createFilterPreset,
  filterRoadmap,
  getActiveFilterCount,
  toggleFilterValue,
  type FilterPriority,
  type RoadmapFilters as FilterValues,
} from "@/lib/roadmap-filters";

import type { RoadmapStatus, RoadmapType } from "@/types/roadmap";

interface RoadmapFiltersProps {
  open: boolean;

  onOpenChange: (value: boolean) => void;

  filters: FilterValues;

  onApply: (filters: FilterValues) => void;
}

const statuses: RoadmapStatus[] = [
  "not_started",

  "in_progress",

  "review",

  "testing",

  "completed",

  "blocked",

  "on_hold",
];

const priorities: FilterPriority[] = ["P0", "P1", "P2", "P3", "unassigned"];

const types: RoadmapType[] = [
  "stage",

  "system",

  "task",

  "asset",

  "milestone",

  "operations",
];

const presets = [
  {
    id: "incomplete",

    label: "Incomplete",
  },

  {
    id: "progress",

    label: "In progress",
  },

  {
    id: "blocked",

    label: "Blocked",
  },

  {
    id: "critical",

    label: "P0 only",
  },

  {
    id: "assets",

    label: "Assets",
  },
] as const;

function FilterChip({
  active,

  label,

  onClick,
}: {
  active: boolean;

  label: string;

  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="slb-filter-chip"
      data-active={active}
      aria-pressed={active}
      onClick={onClick}
    >
      {active && <Check size={12} strokeWidth={2} />}

      {label}
    </button>
  );
}

export function RoadmapFilters({
  open,

  onOpenChange,

  filters,

  onApply,
}: RoadmapFiltersProps) {
  const [draft, setDraft] = useState<FilterValues>(filters);

  const activeCount = getActiveFilterCount(filters);

  const preview = useMemo(
    () => filterRoadmap(draft),

    [draft],
  );

  function changeOpen(value: boolean) {
    if (value) {
      setDraft(filters);
    }

    onOpenChange(value);
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <div className="slb-filter-launcher">
        <Dialog.Trigger asChild>
          <button
            type="button"
            className="slb-filter-trigger"
            data-active={activeCount > 0}
          >
            <SlidersHorizontal size={15} strokeWidth={1.7} />

            <span>Filters</span>

            {activeCount > 0 && (
              <span className="slb-filter-count">{activeCount}</span>
            )}
          </button>
        </Dialog.Trigger>

        {activeCount > 0 && (
          <button
            type="button"
            className="slb-filter-clear"
            aria-label="Clear filters"
            title="Clear filters"
            onClick={() => {
              onApply(createEmptyFilters());
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      <Dialog.Portal>
        <Dialog.Overlay className="slb-filter-overlay" />

        <Dialog.Content className="slb-filter-dialog">
          <div className="slb-filter-header">
            <Dialog.Title>Filters</Dialog.Title>

            <div>
              <button
                type="button"
                className="slb-filter-reset"
                onClick={() => {
                  setDraft(createEmptyFilters());
                }}
              >
                Reset
              </button>

              <Dialog.Close asChild>
                <button
                  type="button"
                  className="slb-search-close"
                  aria-label="Close filters"
                >
                  <X size={17} />
                </button>
              </Dialog.Close>
            </div>
          </div>

          <Dialog.Description className="sr-only">
            Filter roadmap nodes by status, priority, type, stage and version.
          </Dialog.Description>

          <div className="slb-filter-body">
            <section>
              <h3>Quick filters</h3>

              <div className="slb-filter-chips">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="slb-filter-preset"
                    onClick={() => {
                      setDraft(createFilterPreset(preset.id));
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h3>Status</h3>

              <div className="slb-filter-chips">
                {statuses.map((status) => (
                  <FilterChip
                    key={status}
                    label={statusLabels[status]}
                    active={draft.statuses.includes(status)}
                    onClick={() => {
                      setDraft((previous) => ({
                        ...previous,

                        statuses: toggleFilterValue(
                          previous.statuses,

                          status,
                        ),
                      }));
                    }}
                  />
                ))}
              </div>
            </section>

            <section>
              <h3>Priority</h3>

              <div className="slb-filter-chips">
                {priorities.map((priority) => (
                  <FilterChip
                    key={priority}
                    label={priority === "unassigned" ? "Unassigned" : priority}
                    active={draft.priorities.includes(priority)}
                    onClick={() => {
                      setDraft((previous) => ({
                        ...previous,

                        priorities: toggleFilterValue(
                          previous.priorities,

                          priority,
                        ),
                      }));
                    }}
                  />
                ))}
              </div>
            </section>

            <section>
              <h3>Node type</h3>

              <div className="slb-filter-chips">
                {types.map((type) => (
                  <FilterChip
                    key={type}
                    label={nodeTypePresentation[type].label}
                    active={draft.types.includes(type)}
                    onClick={() => {
                      setDraft((previous) => ({
                        ...previous,

                        types: toggleFilterValue(
                          previous.types,

                          type,
                        ),
                      }));
                    }}
                  />
                ))}
              </div>
            </section>

            <section>
              <label htmlFor="filter-stage">Development stage</label>

              <select
                id="filter-stage"
                value={draft.stage}
                onChange={(event) => {
                  setDraft((previous) => ({
                    ...previous,

                    stage: event.target.value,
                  }));
                }}
              >
                <option value="">All stages</option>

                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.title}
                  </option>
                ))}
              </select>
            </section>

            <section>
              <label htmlFor="filter-version">Game version</label>

              <select
                id="filter-version"
                value={draft.version}
                onChange={(event) => {
                  setDraft((previous) => ({
                    ...previous,

                    version: event.target.value,
                  }));
                }}
              >
                <option value="">All versions</option>

                {availableVersions.map((version) => (
                  <option key={version} value={version}>
                    {version}
                  </option>
                ))}
              </select>
            </section>
          </div>

          <div className="slb-filter-footer">
            <span aria-live="polite">
              {preview.count}
              {" matching nodes"}
            </span>

            <button
              type="button"
              className="slb-filter-apply"
              onClick={() => {
                onApply(draft);

                onOpenChange(false);
              }}
            >
              Apply filters
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
