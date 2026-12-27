import { describe, expect, it } from 'vitest';
import { createSynthLine, emptyPattern } from '../../src/pattern';
import { parseCopiedSlot, serializeCopiedSlot } from '../../src/slot-clipboard';

describe('slot clipboard module', () => {
  it('rejects invalid payloads', () => {
    expect(parseCopiedSlot(null)).toBeNull();
    expect(parseCopiedSlot('bad')).toBeNull();
    expect(parseCopiedSlot('{"pattern":{}}')).toBeNull();
  });

  it('round-trips a copied slot', () => {
    const pattern = emptyPattern(16);
    pattern.lines[0] = createSynthLine(16);
    const slot = { pattern, steps: 16 as const, bpm: 128 };
    expect(parseCopiedSlot(serializeCopiedSlot(slot))).toEqual(slot);
  });
});
