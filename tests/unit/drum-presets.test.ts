import { describe, expect, it } from 'vitest';
import { applyDrumKit, DRUM_KITS } from '../../src/drum-presets';
import { emptyPattern } from '../../src/pattern';

describe('drum kits', () => {
  it('contains three kits and applies their sounds', () => {
    expect(DRUM_KITS.map((kit) => kit.id)).toEqual(['808', '909', 'lofi']);
    const pattern = emptyPattern(16);
    expect(applyDrumKit(pattern, '808')).toBe(true);
    expect(pattern.drumSound.kick).toEqual({ tune: -5, decay: 2.1, tone: 0.3 });
    expect(applyDrumKit(pattern, 'unknown')).toBe(false);
  });
});
