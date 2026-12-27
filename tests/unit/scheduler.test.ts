import { describe, expect, it } from 'vitest';
import { stepTime, swingHumanizeOffset } from '../../src/scheduler';

describe('swing humanize', () => {
  it('is deterministic and zero without swing', () => {
    expect(swingHumanizeOffset(120, 0, 3)).toBe(0);
    const a = swingHumanizeOffset(120, 60, 3);
    const b = swingHumanizeOffset(120, 60, 3);
    expect(a).toBe(b);
    expect(Math.abs(a)).toBeGreaterThan(0);
    expect(Math.abs(a)).toBeLessThan(0.02);
  });

  it('adds micro timing to stepTime', () => {
    expect(stepTime(1, 2, 120, 0)).toBeCloseTo(1 + 2 * (60 / 120 / 4), 5);
    expect(stepTime(1, 3, 120, 60)).not.toBeCloseTo(
      1 + 3 * (60 / 120 / 4) + (60 / 120 / 4) * 0.3,
      6,
    );
  });
});

import { lfoRateForSync } from '../../src/synth-playback';

describe('lfo sync', () => {
  it('maps divisions at 120 bpm', () => {
    expect(lfoRateForSync('off', 120, 3)).toBe(3);
    expect(lfoRateForSync('1/4', 120, 1)).toBe(2);
    expect(lfoRateForSync('1/8', 120, 1)).toBe(1);
    expect(lfoRateForSync('1/16', 120, 1)).toBe(0.5);
  });
});
