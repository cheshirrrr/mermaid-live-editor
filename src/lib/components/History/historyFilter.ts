import type { HistoryEntry } from '#lib/types.js';

export type HistorySortOrder = 'name' | 'newest' | 'oldest';

/**
 * Filter history entries by name or diagram code (case-insensitive) and sort them
 * without mutating the input array.
 */
export const filterAndSortHistory = <T extends HistoryEntry>(
  entries: readonly T[],
  query: string,
  sortOrder: HistorySortOrder
): T[] => {
  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? entries.filter(
        (entry) =>
          (entry.name?.toLowerCase().includes(normalized) ?? false) ||
          entry.state.code.toLowerCase().includes(normalized)
      )
    : [...entries];

  return filtered.sort((a, b) => {
    switch (sortOrder) {
      case 'name': {
        return (
          (a.name ?? '').localeCompare(b.name ?? '', undefined, { sensitivity: 'base' }) ||
          b.time - a.time
        );
      }
      case 'oldest': {
        return a.time - b.time;
      }
      case 'newest': {
        return b.time - a.time;
      }
    }
  });
};
