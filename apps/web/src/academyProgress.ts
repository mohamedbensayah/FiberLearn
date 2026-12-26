/** Keep browser-stored course progress limited to known, unique lesson identifiers. */
export function normalizeCompletedLessonIds(
  value: unknown,
  validLessonIds: readonly string[],
): string[] {
  if (!Array.isArray(value)) return [];

  const allowed = new Set(validLessonIds);
  return [
    ...new Set(
      value.filter(
        (item): item is string => typeof item === 'string' && allowed.has(item),
      ),
    ),
  ];
}
