import { describe, expect, it } from 'vitest';
import { applyDrumKit, DRUM_KITS } from '../../src/drum-presets';
import { emptyPattern, VOICES } from '../../src/pattern';

describe('drum style kits', () => {
  it('includes classic and style kits with unique ids', () => {
    const ids = DRUM_KITS.map((kit) => kit.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ['808', '909', 'lofi', 'house', 'techno', 'rock', 'trap', 'dub']) {
      expect(ids).toContain(id);
    }
  });

  it('applies every kit to all voices with valid ranges', () => {
    for (const kit of DRUM_KITS) {
      const pattern = emptyPattern(16);
      expect(applyDrumKit(pattern, kit.id)).toBe(true);
      for (const voice of VOICES) {
        const sound = pattern.drumSound[voice];
        expect(sound.tune).toBeGreaterThanOrEqual(-12);
        expect(sound.tune).toBeLessThanOrEqual(12);
        expect(sound.decay).toBeGreaterThan(0.1);
        expect(sound.decay).toBeLessThanOrEqual(3);
        expect(sound.tone).toBeGreaterThanOrEqual(0);
        expect(sound.tone).toBeLessThanOrEqual(1);
      }
    }
  });
});

import { PRESETS, presetDrums } from '../../src/pattern';

describe('drum groove presets', () => {
  it('includes all style grooves with valid 16-step rows', () => {
    const ids = PRESETS.map((preset) => preset.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of [
      'four-on-the-floor',
      'deep-house',
      'rock',
      'breakbeat',
      'dub',
      'afrobeat',
      'reggaeton',
      'trap',
      'techno',
      'boom-bap',
    ]) {
      expect(ids).toContain(id);
    }
    for (const preset of PRESETS) {
      for (const row of Object.values(preset.drums)) {
        expect(row).toHaveLength(16);
      }
      const drums = presetDrums(preset, 32);
      expect(drums.kick).toHaveLength(32);
      expect(drums.kick.some(Boolean)).toBe(true);
    }
  });
});
