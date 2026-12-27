import type { SynthLine } from './pattern';

export interface UserPreset {
  name: string;
  data: Partial<SynthLine>;
}

export const USER_PRESET_KEY = 'groovebox/user-presets';

export function parseUserPresets(raw: string | null): UserPreset[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter(
          (entry): entry is UserPreset =>
            typeof entry === 'object' &&
            entry !== null &&
            typeof (entry as UserPreset).name === 'string' &&
            typeof (entry as UserPreset).data === 'object' &&
            (entry as UserPreset).data !== null,
        )
      : [];
  } catch {
    return [];
  }
}

export function serializeUserPresets(presets: UserPreset[]): string {
  return JSON.stringify(presets);
}

export function captureLinePreset(line: SynthLine): Partial<SynthLine> {
  return {
    waveform: line.waveform,
    cutoff: line.cutoff,
    octave: line.octave,
    transpose: line.transpose,
    decay: line.decay,
    attack: line.attack,
    resonance: line.resonance,
    level: line.level,
    arp: line.arp,
    chord: line.chord,
    filterType: line.filterType,
    delaySend: line.delaySend,
    delaySteps: line.delaySteps,
    lfoTarget: line.lfoTarget,
    lfoSync: line.lfoSync ?? 'off',
    lfoRate: line.lfoRate,
    lfoDepth: line.lfoDepth,
    vibratoDepth: line.vibratoDepth,
    vibratoRate: line.vibratoRate,
    filterEnv: line.filterEnv,
  };
}

export function applyUserPreset(line: SynthLine, preset: UserPreset): void {
  Object.assign(line, preset.data);
}
