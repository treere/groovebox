import { describe, expect, it } from 'vitest';
import { humanizeOffset, ratchetOffsets, stepTriggers } from '../../src/performance';

describe('performance helpers', () => {
  it('handles probability bounds', () => {
    expect(stepTriggers(100)).toBe(true);
    expect(stepTriggers(0)).toBe(false);
    for (let i = 0; i < 20; i++) {
      expect(typeof stepTriggers(50)).toBe('boolean');
    }
  });

  it('computes ratchet offsets and humanize bounds', () => {
    expect(ratchetOffsets(1, 0.5)).toEqual([0]);
    expect(ratchetOffsets(4, 0.4)).toHaveLength(4);
    expect(ratchetOffsets(4, 0.4)[1]).toBeCloseTo(0.1);
    expect(Math.abs(humanizeOffset(100))).toBeLessThanOrEqual(0.0200001);
    expect(humanizeOffset(0)).toBe(0);
  });
});
