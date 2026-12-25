/** Stable display order for quiz options, identical in every language. */
export function optionOrder(key: string, count: number): number[] {
  let hash = 2166136261;
  for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  const order = Array.from({ length: count }, (_, index) => index);
  for (let i = count - 1; i > 0; i -= 1) {
    hash = Math.imul(hash ^ i, 16777619) >>> 0;
    const j = (hash >>> 8) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
