import { describe, expect, it } from 'vitest';
import { createSynthLine } from '../../src/pattern';
import {
  applyUserPreset,
  captureLinePreset,
  parseUserPresets,
  serializeUserPresets,
} from '../../src/user-presets';

describe('user presets module', () => {
  it('parses, filters and round-trips presets', () => {
    expect(parseUserPresets(null)).toEqual([]);
    expect(parseUserPresets('not json')).toEqual([]);
    expect(parseUserPresets('[{"name":"A","data":{"cutoff":900}}]')).toHaveLength(1);
    expect(parseUserPresets('[{"bad":true}]')).toEqual([]);
    const preset = { name: 'Bright', data: { cutoff: 2400, waveform: 'sawtooth' as const } };
    expect(parseUserPresets(serializeUserPresets([preset]))).toEqual([preset]);
  });

  it('captures and applies synth sound fields', () => {
    const line = createSynthLine(16);
    line.cutoff = 1800;
    line.waveform = 'square';
    const data = captureLinePreset(line);
    expect(data.cutoff).toBe(1800);
    expect(data.waveform).toBe('square');
    expect(data.notes).toBeUndefined();
    const target = createSynthLine(16);
    applyUserPreset(target, { name: 'X', data });
    expect(target.cutoff).toBe(1800);
    expect(target.waveform).toBe('square');
  });
});
