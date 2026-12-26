import { describe, expect, it } from 'vitest';
import { encodeMidi } from '../../src/midi';
import { emptyPattern, setDrumStep, setSynthStep } from '../../src/pattern';

describe('midi export', () => {
  it('writes a format 0 SMF with tempo, drums and synth notes', () => {
    const pattern = emptyPattern(16);
    setDrumStep(pattern, 'kick', 0, true, 1);
    setSynthStep(pattern, 0, 0, 0, true, 2);
    const bytes = encodeMidi({ steps: 16, bpm: 120, pattern, activeSlot: 'a', chain: '' });
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text.startsWith('MThd')).toBe(true);
    expect(text).toContain('MTrk');
    expect(bytes.length).toBeGreaterThan(40);
    expect(text).toContain(String.fromCharCode(0xff, 0x51, 0x03));
  });
});
