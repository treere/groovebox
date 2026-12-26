import { describe, expect, it } from 'vitest';
import { metronomeAccent, quantizeStep } from '../../src/recording';

describe('recording helpers', () => {
  it('quantizes steps to grid multiples', () => {
    expect(quantizeStep(3, 16, 1)).toBe(3);
    expect(quantizeStep(3, 16, 2)).toBe(4);
    expect(quantizeStep(6, 16, 4)).toBe(8);
    expect(quantizeStep(15, 16, 8)).toBe(0);
    expect(quantizeStep(17, 16, 1)).toBe(1);
  });

  it('computes metronome accents', () => {
    expect(metronomeAccent(0, 'bar')).toBe(true);
    expect(metronomeAccent(16, 'bar')).toBe(true);
    expect(metronomeAccent(8, 'bar')).toBe(false);
    expect(metronomeAccent(8, 'half')).toBe(true);
    expect(metronomeAccent(4, 'beat')).toBe(true);
    expect(metronomeAccent(0, 'off')).toBe(false);
  });
});
