import { allItems, getAncestorIds, getRoadmapItem } from "@/lib/roadmap-index";

import { getNodeTypeLabel } from "@/lib/node-presentation";

import { statusLabels } from "@/lib/progress";

import type { RoadmapItem, RoadmapType } from "@/types/roadmap";

export type SearchCategory = "all" | RoadmapType;

interface SearchField {
  text: string;

  normalized: string;

  weight: number;
}

interface SearchDocument {
  item: RoadmapItem;

  path: string;

  fields: SearchField[];

  order: number;
}

export interface SearchResult {
  item: RoadmapItem;

  score: number;

  path: string;

  snippet?: string;
}

export function normalizeSearchText(value: string): string {
  return value.normalize("NFKC").toLowerCase().trim().replace(/\s+/g, " ");
}

function createField(
  value: string | undefined,

  weight: number,
): SearchField | null {
  if (!value?.trim()) {
    return null;
  }

  return {
    text: value,

    normalized: normalizeSearchText(value),

    weight,
  };
}

export function getNodePath(item: RoadmapItem): string {
  const ancestors = getAncestorIds(item.id)
    .map((id) => getRoadmapItem(id)?.title)
    .filter((title): title is string => Boolean(title));

  if (!ancestors.length) {
    return getNodeTypeLabel(item);
  }

  return ancestors.join(" / ");
}

function createSearchDocument(
  item: RoadmapItem,

  order: number,
): SearchDocument {
  const path = getNodePath(item);

  const fields = [
    createField(item.id, 150),

    createField(item.title, 130),

    createField(item.version, 80),

    createField(
      item.keywords?.join(" "),

      75,
    ),

    createField(path, 45),

    createField(
      getNodeTypeLabel(item),

      40,
    ),

    createField(item.type, 40),

    createField(
      statusLabels[item.status],

      40,
    ),

    createField(item.priority, 40),

    createField(
      item.description,

      35,
    ),

    createField(
      item.objectives?.join(" "),

      30,
    ),

    createField(
      item.requirements?.join(" "),

      25,
    ),

    createField(
      item.implementation?.join(" "),

      20,
    ),

    createField(
      item.acceptanceCriteria?.join(" "),

      20,
    ),

    createField(
      item.notes?.join(" "),

      15,
    ),

    createField(
      item.resources
        ?.map((resource) =>
          [resource.title, resource.description, resource.url]
            .filter(Boolean)
            .join(" "),
        )
        .join(" "),

      15,
    ),
  ].filter((field): field is SearchField => field !== null);

  return {
    item,

    path,

    fields,

    order,
  };
}

const searchIndex = allItems.map(createSearchDocument);

export function getSearchTokens(query: string): string[] {
  return [...new Set(normalizeSearchText(query).split(" ").filter(Boolean))];
}

function createSnippet(
  text: string,

  tokens: string[],
): string {
  const normalized = text.toLowerCase();

  const positions = tokens
    .map((token) => normalized.indexOf(token))
    .filter((position) => position >= 0);

  const position = positions.length ? Math.min(...positions) : 0;

  const start = Math.max(
    0,

    position - 24,
  );

  const end = Math.min(
    text.length,

    start + 95,
  );

  return [
    start > 0 ? "…" : "",

    text.slice(start, end),

    end < text.length ? "…" : "",
  ].join("");
}

export function searchRoadmap(
  query: string,

  category: SearchCategory = "all",
): SearchResult[] {
  const tokens = getSearchTokens(query);

  const normalizedQuery = normalizeSearchText(query);

  const results: (SearchResult & {
    order: number;
  })[] = [];

  for (const document of searchIndex) {
    const {
      item,

      fields,

      path,

      order,
    } = document;

    if (category !== "all" && item.type !== category) {
      continue;
    }

    if (!tokens.length) {
      results.push({
        item,

        path,

        score: 0,

        order,
      });

      continue;
    }

    let score = 0;

    let matched = true;

    let snippet: string | undefined;

    for (const token of tokens) {
      let bestScore = 0;

      let bestField: SearchField | undefined;

      for (const field of fields) {
        const value = field.normalized;

        if (!value.includes(token)) {
          continue;
        }

        let fieldScore = field.weight;

        if (value === token) {
          fieldScore += 100;
        } else if (value.startsWith(token)) {
          fieldScore += 35;
        }

        if (fieldScore > bestScore) {
          bestScore = fieldScore;

          bestField = field;
        }
      }

      if (!bestScore) {
        matched = false;

        break;
      }

      score += bestScore;

      if (!snippet && bestField && bestField.weight <= 35) {
        snippet = createSnippet(
          bestField.text,

          tokens,
        );
      }
    }

    if (!matched) {
      continue;
    }

    if (normalizeSearchText(item.title) === normalizedQuery) {
      score += 500;
    }

    if (normalizeSearchText(item.id) === normalizedQuery) {
      score += 600;
    }

    results.push({
      item,

      path,

      score,

      snippet,

      order,
    });
  }

  results.sort((a, b) => b.score - a.score || a.order - b.order);

  return results;
}
