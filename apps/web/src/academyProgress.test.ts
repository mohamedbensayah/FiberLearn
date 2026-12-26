import { describe, expect, it } from 'vitest';
import { normalizeCompletedLessonIds } from './academyProgress';

describe('academy progress storage', () => {
  const validIds = ['guiding', 'power', 'otdr'];

  it('removes unknown ids and duplicate completions', () => {
    expect(
      normalizeCompletedLessonIds(
        ['guiding', 'unknown', 'power', 'guiding', 42, null],
        validIds,
      ),
    ).toEqual(['guiding', 'power']);
  });

  it('rejects non-array storage values', () => {
    expect(normalizeCompletedLessonIds({ guiding: true }, validIds)).toEqual([]);
    expect(normalizeCompletedLessonIds(null, validIds)).toEqual([]);
  });

  it('preserves valid identifiers in their original order', () => {
    expect(normalizeCompletedLessonIds(['otdr', 'power'], validIds)).toEqual([
      'otdr',
      'power',
    ]);
  });
});
