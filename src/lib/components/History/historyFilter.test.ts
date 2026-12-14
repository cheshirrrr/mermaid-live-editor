import type { HistoryEntry } from '#lib/types.js';
import { defaultState } from '#lib/constants.js';
import { describe, expect, it } from 'vitest';
import { filterAndSortHistory } from './historyFilter';

const makeEntry = (id: string, name: string, time: number, code: string): HistoryEntry => ({
  id,
  name,
  state: { ...defaultState, code },
  time,
  type: 'manual'
});

const entries: HistoryEntry[] = [
  makeEntry('1', 'beta-flow', 2000, 'flowchart TD\n  A[Start] --> B[Checkout]'),
  makeEntry('2', 'Alpha-Seq', 1000, 'sequenceDiagram\n  Alice->>Bob: Hello'),
  makeEntry('3', 'gamma-er', 3000, 'erDiagram\n  USER ||--o{ ORDER : places')
];

describe('filterAndSortHistory', () => {
  it('sorts by newest first without mutating input', () => {
    const snapshot = entries.map((e) => e.id);
    const result = filterAndSortHistory(entries, '', 'newest');
    expect(result.map((e) => e.id)).toEqual(['3', '1', '2']);
    expect(entries.map((e) => e.id)).toEqual(snapshot);
  });

  it('sorts by oldest first', () => {
    const result = filterAndSortHistory(entries, '', 'oldest');
    expect(result.map((e) => e.id)).toEqual(['2', '1', '3']);
  });

  it('sorts alphabetically by name case-insensitively with newest tiebreaker', () => {
    const withDuplicateName = [
      ...entries,
      makeEntry('4', 'alpha-seq', 4000, 'sequenceDiagram\n  Bob->>Alice: Hi')
    ];
    const result = filterAndSortHistory(withDuplicateName, '', 'name');
    expect(result.map((e) => e.id)).toEqual(['4', '2', '1', '3']);
  });

  it('filters by entry name case-insensitively', () => {
    const result = filterAndSortHistory(entries, '  ALPHA ', 'newest');
    expect(result.map((e) => e.id)).toEqual(['2']);
  });

  it('filters by diagram code content', () => {
    const result = filterAndSortHistory(entries, 'checkout', 'newest');
    expect(result.map((e) => e.id)).toEqual(['1']);
  });

  it('returns an empty array when no entry matches', () => {
    expect(filterAndSortHistory(entries, 'nonexistent-query', 'newest')).toEqual([]);
  });
});
