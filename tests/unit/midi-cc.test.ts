import { describe, expect, it } from 'vitest';
import { ccTarget, ccValueToUnit, DEFAULT_CC_MAP } from '../../src/midi-cc';

describe('midi cc mapping', () => {
  it('has defaults for volume, resonance and cutoff', () => {
    expect(ccTarget(7, DEFAULT_CC_MAP)).toBe('masterVolume');
    expect(ccTarget(71, DEFAULT_CC_MAP)).toBe('synthResonance');
    expect(ccTarget(74, DEFAULT_CC_MAP)).toBe('synthCutoff');
    expect(ccTarget(99, DEFAULT_CC_MAP)).toBeNull();
  });

  it('normalizes CC values', () => {
    expect(ccValueToUnit(0)).toBe(0);
    expect(ccValueToUnit(64)).toBeCloseTo(0.504, 2);
    expect(ccValueToUnit(127)).toBe(1);
    expect(ccValueToUnit(300)).toBe(1);
    expect(ccValueToUnit(-5)).toBe(0);
  });
});
