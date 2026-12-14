import type { SampleExample } from '#lib/util/mermaid.js';
import { describe, expect, it } from 'vitest';
import { filterSampleDiagrams } from './presetFilter';

const makeExample = (title: string, isDefault = false): SampleExample => ({
  code: `graph TD\n  A[${title}] --> B`,
  isDefault,
  title
});

const samples: Record<string, SampleExample[]> = {
  Class: [makeExample('Animal Hierarchy', true), makeExample('Bank Account')],
  Flowchart: [makeExample('Basic Flow', true), makeExample('Decision Tree')],
  Sequence: [makeExample('Auth Handshake', true)],
  ZenUML: [makeExample('Order Service', true)]
};

const order = ['Flowchart', 'Class', 'Sequence', 'ZenUML'];

describe('filterSampleDiagrams', () => {
  it('returns all sample groups in order when query is empty or whitespace', () => {
    expect(filterSampleDiagrams(samples, order, '').map((g) => g.name)).toEqual(order);
    expect(filterSampleDiagrams(samples, order, '   ').map((g) => g.name)).toEqual(order);
  });

  it('matches diagram category names case-insensitively and keeps all examples', () => {
    const result = filterSampleDiagrams(samples, order, '  CLASS ');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Class');
    expect(result[0].examples).toHaveLength(2);
  });

  it('matches individual example titles when category name does not match', () => {
    const result = filterSampleDiagrams(samples, order, 'decision');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Flowchart');
    expect(result[0].examples.map((e) => e.title)).toEqual(['Decision Tree']);
  });

  it('preserves diagramOrder across multiple matches', () => {
    const result = filterSampleDiagrams(samples, order, 'a');
    expect(result.map((g) => g.name)).toEqual(['Flowchart', 'Class', 'Sequence']);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterSampleDiagrams(samples, order, 'nonexistent-diagram')).toEqual([]);
  });

  it('skips missing or empty categories in order', () => {
    const sparseSamples: Record<string, SampleExample[]> = {
      Empty: [],
      Flowchart: samples.Flowchart
    };
    const result = filterSampleDiagrams(sparseSamples, ['Missing', 'Empty', 'Flowchart'], '');
    expect(result.map((g) => g.name)).toEqual(['Flowchart']);
  });
});
