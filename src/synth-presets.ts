import type { SynthLine } from './pattern';
import type { SynthWaveform } from './voices';

export interface SynthSoundPreset {
  id: string;
  name: string;
  waveform: SynthWaveform;
  cutoff: number;
  octave: number;
  transpose: number;
  decay: number;
  attack: number;
  resonance: number;
  level: number;
}

export const SYNTH_SOUND_PRESETS: SynthSoundPreset[] = [
  {
    id: 'bass',
    name: 'Bass',
    waveform: 'square',
    cutoff: 600,
    octave: -2,
    transpose: 0,
    decay: 0.35,
    attack: 0.005,
    resonance: 1.5,
    level: 1,
  },
  {
    id: 'lead',
    name: 'Lead',
    waveform: 'sawtooth',
    cutoff: 3200,
    octave: 0,
    transpose: 0,
    decay: 0.25,
    attack: 0.01,
    resonance: 2.2,
    level: 0.9,
  },
  {
    id: 'pluck',
    name: 'Pluck',
    waveform: 'triangle',
    cutoff: 2200,
    octave: 0,
    transpose: 0,
    decay: 0.12,
    attack: 0.002,
    resonance: 3.5,
    level: 1,
  },
  {
    id: 'pad',
    name: 'Pad',
    waveform: 'sawtooth',
    cutoff: 1200,
    octave: -1,
    transpose: 0,
    decay: 1,
    attack: 0.25,
    resonance: 0.8,
    level: 0.85,
  },
  {
    id: 'acid',
    name: 'Acid',
    waveform: 'sawtooth',
    cutoff: 750,
    octave: -1,
    transpose: 0,
    decay: 0.18,
    attack: 0.003,
    resonance: 9,
    level: 0.95,
  },
  {
    id: 'bell',
    name: 'Bell',
    waveform: 'sine',
    cutoff: 5000,
    octave: 1,
    transpose: 0,
    decay: 0.8,
    attack: 0.002,
    resonance: 0.5,
    level: 0.8,
  },
];

export function applySynthSoundPreset(line: SynthLine, preset: SynthSoundPreset): void {
  line.waveform = preset.waveform;
  line.cutoff = preset.cutoff;
  line.octave = preset.octave;
  line.transpose = preset.transpose;
  line.decay = preset.decay;
  line.attack = preset.attack;
  line.resonance = preset.resonance;
  line.level = preset.level;
}
