import { describe, expect, it } from 'vitest';
import { createSynthLine } from '../../src/pattern';
import { applySynthSoundPreset, SYNTH_SOUND_PRESETS } from '../../src/synth-presets';

describe('synth sound presets', () => {
  it('applies every preset to a line', () => {
    expect(SYNTH_SOUND_PRESETS.length).toBeGreaterThanOrEqual(6);
    for (const preset of SYNTH_SOUND_PRESETS) {
      const line = createSynthLine(16);
      applySynthSoundPreset(line, preset);
      expect(line.waveform).toBe(preset.waveform);
      expect(line.cutoff).toBe(preset.cutoff);
      expect(line.octave).toBe(preset.octave);
      expect(line.decay).toBe(preset.decay);
      expect(line.resonance).toBe(preset.resonance);
      expect(line.level).toBe(preset.level);
    }
  });
});
