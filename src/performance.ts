export function stepTriggers(probability: number): boolean {
  if (probability >= 100) {
    return true;
  }
  if (probability <= 0) {
    return false;
  }
  return Math.random() * 100 < probability;
}

export function humanizeOffset(humanize: number): number {
  const amount = Math.min(100, Math.max(0, humanize)) / 100;
  if (amount === 0) {
    return 0;
  }
  return (Math.random() * 2 - 1) * 0.02 * amount;
}

export function ratchetOffsets(ratchet: number, stepDuration: number): number[] {
  const count = Math.min(4, Math.max(1, Math.round(ratchet)));
  return Array.from({ length: count }, (_, index) => (index * stepDuration) / count);
}
