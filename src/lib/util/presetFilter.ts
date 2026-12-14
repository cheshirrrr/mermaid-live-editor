import type { SampleExample } from '#lib/util/mermaid.js';

export interface FilteredSampleGroup {
  examples: SampleExample[];
  name: string;
}

/**
 * Filter sample diagram categories and their examples by a search query.
 * - Empty/whitespace queries return all groups in `order`.
 * - If a category name matches the query, all examples in that category are included.
 * - Otherwise, only examples whose title matches the query are included.
 */
export const filterSampleDiagrams = (
  samples: Record<string, SampleExample[]>,
  order: readonly string[],
  query: string
): FilteredSampleGroup[] => {
  const normalized = query.trim().toLowerCase();
  const results: FilteredSampleGroup[] = [];

  for (const name of order) {
    const examples = samples[name];
    if (!examples || examples.length === 0) {
      continue;
    }

    if (!normalized || name.toLowerCase().includes(normalized)) {
      results.push({ examples, name });
      continue;
    }

    const matchedExamples = examples.filter((example) =>
      example.title.toLowerCase().includes(normalized)
    );
    if (matchedExamples.length > 0) {
      results.push({ examples: matchedExamples, name });
    }
  }

  return results;
};
