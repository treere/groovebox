import {
  SYNTH_DEFAULT_ATTACK,
  SYNTH_DEFAULT_CUTOFF,
  SYNTH_DEFAULT_DECAY,
  SYNTH_DEFAULT_RESONANCE,
  SYNTH_DEFAULT_WAVEFORM,
  type SynthWaveform,
} from './voices';

export const VOICES = [
  'kick',
  'snare',
  'clap',
  'closedHat',
  'openHat',
  'tom',
  'rim',
  'cowbell',
] as const;

export type Voice = (typeof VOICES)[number];

export const VOICE_LABELS: Record<Voice, string> = {
  kick: 'Kick',
  snare: 'Snare',
  clap: 'Clap',
  closedHat: 'Closed Hat',
  openHat: 'Open Hat',
  tom: 'Tom',
  rim: 'Rim',
  cowbell: 'Cowbell',
};

export const STEP_COUNTS = [8, 16, 32] as const;

export type StepCount = (typeof STEP_COUNTS)[number];

export const DEFAULT_STEPS: StepCount = 16;

export const PRESET_STEPS = 16;

export const SLOT_IDS = ['a', 'b', 'c', 'd'] as const;
export type SlotId = (typeof SLOT_IDS)[number];
export const MAX_CHAIN_LENGTH = 8;

export interface SongSection {
  slot: SlotId;
  repeats: number;
}

export const MAX_SONG_SECTIONS = 32;
export const MAX_SONG_REPEATS = 16;

export const DEFAULT_PROBABILITY = 100;
export const MIN_RATCHET = 1;
export const MAX_RATCHET = 4;
export const DEFAULT_RATCHET = 1;
export const DEFAULT_HUMANIZE = 0;
export const NOTE_LENGTH_OPTIONS = [0.5, 1, 2, 4] as const;
export type NoteLength = (typeof NOTE_LENGTH_OPTIONS)[number];
export const DEFAULT_NOTE_LENGTH: NoteLength = 1;

export function normalizeNoteLength(value: number): NoteLength {
  for (const option of NOTE_LENGTH_OPTIONS) {
    if (value === option) {
      return option;
    }
  }
  return DEFAULT_NOTE_LENGTH;
}
export type DelaySteps = 0 | EchoSteps;
export const DEFAULT_DELAY_STEPS: DelaySteps = 0;
export type LfoTarget = 'off' | 'cutoff' | 'level';
export type LfoSync = 'off' | '1/4' | '1/8' | '1/16';
export const LFO_SYNC_OPTIONS: LfoSync[] = ['off', '1/4', '1/8', '1/16'];
export const LFO_TARGETS: LfoTarget[] = ['off', 'cutoff', 'level'];
export const DEFAULT_LFO_TARGET: LfoTarget = 'off';
export const MIN_LFO_RATE = 0.1;
export const MAX_LFO_RATE = 10;
export const DEFAULT_LFO_RATE = 1;
export const DEFAULT_LFO_DEPTH = 0;
export const MIN_CHORUS_RATE = 0.1;
export const MAX_CHORUS_RATE = 5;
export const MIN_PHASER_RATE = 0.1;
export const MAX_PHASER_RATE = 5;
export const DEFAULT_CHORUS_MIX = 0;
export const DEFAULT_CHORUS_RATE = 0.8;
export const DEFAULT_CHORUS_DEPTH = 0.5;
export const DEFAULT_PHASER_MIX = 0;
export const DEFAULT_PHASER_RATE = 0.5;
export const DEFAULT_PHASER_DEPTH = 0.5;

export interface DrumSample {
  id: string;
  name: string;
  start: number;
  end: number;
}

export function emptyDrumSamples(): Record<Voice, DrumSample | null> {
  return {
    kick: null,
    snare: null,
    clap: null,
    closedHat: null,
    openHat: null,
    tom: null,
    rim: null,
    cowbell: null,
  };
}

export const VELOCITY_LEVELS = [1, 1.4, 0.45] as const;
export type VelocityLevel = 0 | 1 | 2;

export function normalizeVelocityLevel(value: number): VelocityLevel {
  if (value === 1) {
    return 1;
  }
  if (value === 2) {
    return 2;
  }
  return 0;
}

export function velocityGain(level: number): number {
  return VELOCITY_LEVELS[normalizeVelocityLevel(level)] ?? 1;
}

export function velocityName(level: number): string {
  const normalized = normalizeVelocityLevel(level);
  if (normalized === 1) {
    return 'accent';
  }
  if (normalized === 2) {
    return 'ghost';
  }
  return 'normal';
}

export const ECHO_STEP_OPTIONS = [1, 2, 3, 4] as const;
export type EchoSteps = (typeof ECHO_STEP_OPTIONS)[number];
export const DEFAULT_ECHO_MIX = 0;
export const DEFAULT_ECHO_FEEDBACK = 0.35;
export const MIN_ECHO_FEEDBACK = 0;
export const MAX_ECHO_FEEDBACK = 0.8;
export const DEFAULT_ECHO_STEPS: EchoSteps = 3;

export const DEFAULT_VIBRATO_DEPTH = 0;
export const MIN_VIBRATO_RATE = 0.5;
export const MAX_VIBRATO_RATE = 12;
export const DEFAULT_VIBRATO_RATE = 5.5;
export const DEFAULT_FILTER_ENV = 0;
export const DEFAULT_REVERB_MIX = 0;
export const MIN_REVERB_SIZE = 0.3;
export const MAX_REVERB_SIZE = 4;
export const DEFAULT_REVERB_SIZE = 1.8;
export const DEFAULT_DELAY_SEND = 1;

export function normalizeChain(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^ABCD]/g, '')
    .slice(0, MAX_CHAIN_LENGTH);
}

export const SYNTH_PITCHES: readonly number[] = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71];

export const SYNTH_PITCH_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function synthPitchLabel(index: number, octave = 0, transpose = 0): string {
  const midi = SYNTH_PITCHES[index];
  if (midi === undefined) {
    return '';
  }
  const shifted = midi + 12 * octave + transpose;
  const name = SYNTH_PITCH_NAMES[shifted % 12] ?? '';
  return `${name}${Math.floor(shifted / 12) - 1}`;
}

export const MIN_SYNTH_OCTAVE = -2;
export const MAX_SYNTH_OCTAVE = 2;
export const DEFAULT_SYNTH_OCTAVE = 0;
export const MIN_SYNTH_TRANSPOSE = -12;
export const MAX_SYNTH_TRANSPOSE = 12;
export const DEFAULT_SYNTH_TRANSPOSE = 0;
export const SYNTH_ARP_MODES = ['off', 'up', 'down'] as const;
export type SynthArp = (typeof SYNTH_ARP_MODES)[number];
export const DEFAULT_SYNTH_ARP: SynthArp = 'off';

export interface SynthLine {
  waveform: SynthWaveform;
  cutoff: number;
  octave: number;
  transpose: number;
  decay: number;
  attack: number;
  resonance: number;
  level: number;
  arp: SynthArp;
  chord: SynthChord;
  filterType: SynthFilterType;
  delaySend: number;
  delaySteps: DelaySteps;
  lfoTarget: LfoTarget;
  lfoSync?: LfoSync;
  lfoRate: number;
  lfoDepth: number;
  probability: number[][];
  ratchet: number[][];
  humanize: number[][];
  noteLength: number[][];
  vibratoDepth: number;
  vibratoRate: number;
  filterEnv: number;
  muted: boolean;
  solo: boolean;
  notes: boolean[][];
  velocity: number[][];
}

export function isLineAudible(lines: SynthLine[], line: SynthLine): boolean {
  const anySolo = lines.some((entry) => entry.solo);
  return anySolo ? line.solo : !line.muted;
}

export interface DrumMix {
  muted: boolean;
  solo: boolean;
  volume: number;
  pan: number;
  reverbSend: number;
}

export interface DrumSound {
  tune: number;
  decay: number;
  tone: number;
}

export const MIN_DRUM_TUNE = -12;
export const MAX_DRUM_TUNE = 12;
export const MIN_DRUM_DECAY = 0.25;
export const MAX_DRUM_DECAY = 2.5;
export const DEFAULT_DRUM_DECAY = 1;
export const DEFAULT_DRUM_TONE = 0.5;

export type SynthFilterType = 'lowpass' | 'bandpass' | 'highpass';
export type SynthChord = 'off' | 'major' | 'minor' | 'fifth';
export const CHORD_TYPES: SynthChord[] = ['off', 'major', 'minor', 'fifth'];
export const DEFAULT_SYNTH_CHORD: SynthChord = 'off';
export const SYNTH_FILTER_TYPES: SynthFilterType[] = ['lowpass', 'bandpass', 'highpass'];
export const DEFAULT_FILTER_TYPE: SynthFilterType = 'lowpass';

export function emptyDrumSound(): Record<Voice, DrumSound> {
  return {
    kick: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    snare: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    clap: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    closedHat: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    openHat: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    tom: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    rim: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    cowbell: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
  };
}

export interface Pattern {
  drums: Record<Voice, boolean[]>;
  drumVelocity: Record<Voice, number[]>;
  drumMix: Record<Voice, DrumMix>;
  drumSound: Record<Voice, DrumSound>;
  drumProbability: Record<Voice, number[]>;
  drumRatchet: Record<Voice, number[]>;
  drumHumanize: Record<Voice, number[]>;
  drumSamples: Record<Voice, DrumSample | null>;
  lines: SynthLine[];
}

export function emptyDrumMix(): Record<Voice, DrumMix> {
  return {
    kick: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    snare: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    clap: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    closedHat: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    openHat: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    tom: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    rim: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    cowbell: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
  };
}

export function isVoiceAudible(pattern: Pattern, voice: Voice): boolean {
  const anySolo = VOICES.some((entry) => pattern.drumMix[entry]?.solo ?? false);
  const mix = pattern.drumMix[voice];
  if (!mix) {
    return true;
  }
  return anySolo ? mix.solo : !mix.muted;
}

export interface Preset {
  id: string;
  name: string;
  drums: Record<Voice, string>;
}

function emptyDrums(steps: number): Record<Voice, boolean[]> {
  return {
    kick: Array<boolean>(steps).fill(false),
    snare: Array<boolean>(steps).fill(false),
    clap: Array<boolean>(steps).fill(false),
    closedHat: Array<boolean>(steps).fill(false),
    openHat: Array<boolean>(steps).fill(false),
    tom: Array<boolean>(steps).fill(false),
    rim: Array<boolean>(steps).fill(false),
    cowbell: Array<boolean>(steps).fill(false),
  };
}

export function emptyDrumVelocity(steps: number): Record<Voice, number[]> {
  return {
    kick: Array<number>(steps).fill(0),
    snare: Array<number>(steps).fill(0),
    clap: Array<number>(steps).fill(0),
    closedHat: Array<number>(steps).fill(0),
    openHat: Array<number>(steps).fill(0),
    tom: Array<number>(steps).fill(0),
    rim: Array<number>(steps).fill(0),
    cowbell: Array<number>(steps).fill(0),
  };
}

export function createSynthLine(
  steps: number,
  waveform: SynthWaveform = SYNTH_DEFAULT_WAVEFORM,
  cutoff: number = SYNTH_DEFAULT_CUTOFF,
  octave: number = DEFAULT_SYNTH_OCTAVE,
  decay: number = SYNTH_DEFAULT_DECAY,
  attack: number = SYNTH_DEFAULT_ATTACK,
  resonance: number = SYNTH_DEFAULT_RESONANCE,
  level = 1,
  transpose: number = DEFAULT_SYNTH_TRANSPOSE,
  arp: SynthArp = DEFAULT_SYNTH_ARP,
  chord: SynthChord = DEFAULT_SYNTH_CHORD,
  vibratoDepth: number = DEFAULT_VIBRATO_DEPTH,
  vibratoRate: number = DEFAULT_VIBRATO_RATE,
  filterEnv: number = DEFAULT_FILTER_ENV,
  delaySend: number = DEFAULT_DELAY_SEND,
  filterType: SynthFilterType = DEFAULT_FILTER_TYPE,
  delaySteps: DelaySteps = DEFAULT_DELAY_STEPS,
  lfoTarget: LfoTarget = DEFAULT_LFO_TARGET,
  lfoRate: number = DEFAULT_LFO_RATE,
  lfoDepth: number = DEFAULT_LFO_DEPTH,
): SynthLine {
  return {
    waveform,
    cutoff,
    octave,
    transpose,
    decay,
    attack,
    resonance,
    level,
    arp,
    chord,
    filterType,
    delaySend,
    delaySteps,
    lfoTarget,
    lfoSync: 'off',
    lfoRate,
    lfoDepth,
    vibratoDepth,
    vibratoRate,
    filterEnv,
    muted: false,
    solo: false,
    notes: SYNTH_PITCHES.map(() => Array<boolean>(steps).fill(false)),
    velocity: SYNTH_PITCHES.map(() => Array<number>(steps).fill(0)),
    probability: emptyLineProbability(steps),
    ratchet: emptyLineRatchet(steps),
    humanize: emptyLineHumanize(steps),
    noteLength: emptyLineNoteLength(steps),
  };
}

export function emptyDrumProbability(steps: number): Record<Voice, number[]> {
  const result = {} as Record<Voice, number[]>;
  for (const voice of VOICES) {
    result[voice] = Array<number>(steps).fill(DEFAULT_PROBABILITY);
  }
  return result;
}

export function emptyDrumRatchet(steps: number): Record<Voice, number[]> {
  const result = {} as Record<Voice, number[]>;
  for (const voice of VOICES) {
    result[voice] = Array<number>(steps).fill(DEFAULT_RATCHET);
  }
  return result;
}

export function emptyDrumHumanize(steps: number): Record<Voice, number[]> {
  const result = {} as Record<Voice, number[]>;
  for (const voice of VOICES) {
    result[voice] = Array<number>(steps).fill(DEFAULT_HUMANIZE);
  }
  return result;
}

export function emptyLineProbability(steps: number): number[][] {
  return SYNTH_PITCHES.map(() => Array<number>(steps).fill(DEFAULT_PROBABILITY));
}

export function emptyLineRatchet(steps: number): number[][] {
  return SYNTH_PITCHES.map(() => Array<number>(steps).fill(DEFAULT_RATCHET));
}

export function emptyLineHumanize(steps: number): number[][] {
  return SYNTH_PITCHES.map(() => Array<number>(steps).fill(DEFAULT_HUMANIZE));
}

export function emptyLineNoteLength(steps: number): number[][] {
  return SYNTH_PITCHES.map(() => Array<number>(steps).fill(DEFAULT_NOTE_LENGTH));
}

export function emptyPattern(steps: number = DEFAULT_STEPS): Pattern {
  return {
    drums: emptyDrums(steps),
    drumVelocity: emptyDrumVelocity(steps),
    drumMix: emptyDrumMix(),
    drumSound: emptyDrumSound(),
    drumProbability: emptyDrumProbability(steps),
    drumRatchet: emptyDrumRatchet(steps),
    drumHumanize: emptyDrumHumanize(steps),
    drumSamples: emptyDrumSamples(),
    lines: [createSynthLine(steps)],
  };
}

export const PRESETS: Preset[] = [
  {
    id: 'four-on-the-floor',
    name: 'Four on the Floor',
    drums: {
      kick: 'x...x...x...x...',
      snare: '................',
      clap: '....x.......x...',
      closedHat: '..x...x...x...x.',
      openHat: '..............x.',
      tom: '................',
      rim: '................',
      cowbell: '................',
    },
  },
  {
    id: 'boom-bap',
    name: 'Boom Bap',
    drums: {
      kick: 'x..x..x...x..x..',
      snare: '....x.......x...',
      clap: '................',
      closedHat: 'x.x.x.x.x.x.x.x.',
      openHat: '..............x.',
      tom: '...........x....',
      rim: '................',
      cowbell: '................',
    },
  },
  {
    id: 'trap',
    name: 'Trap',
    drums: {
      kick: 'x.....x...x.....',
      snare: '....x.......x...',
      clap: '................',
      closedHat: 'x.x.x.x.x.x.x.xx',
      openHat: '................',
      tom: '................',
      rim: '................',
      cowbell: '................',
    },
  },
  {
    id: 'techno',
    name: 'Techno',
    drums: {
      kick: 'x...x...x...x...',
      snare: '................',
      clap: '....x.......x...',
      closedHat: 'x.x.x.x.x.x.x.x.',
      openHat: '..x...x...x...x.',
      tom: '................',
      rim: '.......x.......x',
      cowbell: '................',
    },
  },
  {
    id: 'deep-house',
    name: 'Deep House',
    drums: {
      kick: 'x...x...x...x...',
      snare: '................',
      clap: '....x.......x...',
      closedHat: '.x.x.x.x.x.x.x.x',
      openHat: '..x...x...x...x.',
      tom: '................',
      rim: '................',
      cowbell: '................',
    },
  },
  {
    id: 'rock',
    name: 'Rock',
    drums: {
      kick: 'x.x.......x.....',
      snare: '....x.......x...',
      clap: '................',
      closedHat: 'x.x.x.x.x.x.x.x.',
      openHat: '......x.......x.',
      tom: '..............xx',
      rim: '................',
      cowbell: '................',
    },
  },
  {
    id: 'breakbeat',
    name: 'Breakbeat',
    drums: {
      kick: 'x.x...x.x.x.....',
      snare: '....x.......x...',
      clap: '................',
      closedHat: 'xxxxxxxxxxxxxxxx',
      openHat: '......x.......x.',
      tom: '................',
      rim: '................',
      cowbell: '................',
    },
  },
  {
    id: 'dub',
    name: 'Dub',
    drums: {
      kick: 'x...x...x...x...',
      snare: '..............x.',
      clap: '................',
      closedHat: '..x...x...x...x.',
      openHat: '..x...x...x...x.',
      tom: '................',
      rim: '....x.......x...',
      cowbell: '...x...x...x...x',
    },
  },
  {
    id: 'afrobeat',
    name: 'Afrobeat',
    drums: {
      kick: 'x..x..x.x..x..x.',
      snare: '................',
      clap: '................',
      closedHat: 'x.x.x.x.x.x.x.x.',
      openHat: '..x..x....x..x..',
      tom: '.....x.......x..',
      rim: '..x..x....x..x..',
      cowbell: 'x.......x.......',
    },
  },
  {
    id: 'reggaeton',
    name: 'Reggaeton',
    drums: {
      kick: 'x.......x.......',
      snare: '...x..x....x..x.',
      clap: '...x.......x....',
      closedHat: 'x.x.x.x.x.x.x.x.',
      openHat: 'x.......x.......',
      tom: '................',
      rim: '................',
      cowbell: '................',
    },
  },
];

function fitRow(notation: string, steps: number): boolean[] {
  if (notation.length !== PRESET_STEPS) {
    throw new Error(`Preset row must have ${PRESET_STEPS} characters, got ${notation.length}`);
  }
  return Array.from({ length: steps }, (_, i) => notation[i % notation.length] === 'x');
}

export function presetDrums(preset: Preset, steps: number): Record<Voice, boolean[]> {
  return {
    kick: fitRow(preset.drums.kick, steps),
    snare: fitRow(preset.drums.snare, steps),
    clap: fitRow(preset.drums.clap, steps),
    closedHat: fitRow(preset.drums.closedHat, steps),
    openHat: fitRow(preset.drums.openHat, steps),
    tom: fitRow(preset.drums.tom, steps),
    rim: fitRow(preset.drums.rim, steps),
    cowbell: fitRow(preset.drums.cowbell, steps),
  };
}

function fitRowState(row: boolean[] | undefined, steps: number): boolean[] {
  return Array.from({ length: steps }, (_, i) => row?.[i] ?? false);
}

function fitVelocityRow(row: number[] | undefined, steps: number): number[] {
  return Array.from({ length: steps }, (_, i) => normalizeVelocityLevel(row?.[i] ?? 0));
}

function fitNumberRow(
  row: number[] | undefined,
  steps: number,
  fallback: number,
  min: number,
  max: number,
  integer = false,
): number[] {
  return Array.from({ length: steps }, (_, i) => {
    const value = row?.[i] ?? fallback;
    const clamped = Math.min(max, Math.max(min, value));
    return integer ? Math.round(clamped) : clamped;
  });
}

function fitNoteLengthRow(row: number[] | undefined, steps: number): number[] {
  return Array.from({ length: steps }, (_, i) =>
    normalizeNoteLength(row?.[i] ?? DEFAULT_NOTE_LENGTH),
  );
}

export function resizePattern(pattern: Pattern, steps: number): Pattern {
  const drums = emptyDrums(steps);
  const drumVelocity = emptyDrumVelocity(steps);
  for (const voice of VOICES) {
    drums[voice] = fitRowState(pattern.drums[voice], steps);
    drumVelocity[voice] = fitVelocityRow(pattern.drumVelocity?.[voice], steps);
  }
  const lines = pattern.lines.map((line) => ({
    waveform: line.waveform,
    cutoff: line.cutoff,
    octave: line.octave,
    transpose: line.transpose,
    decay: line.decay,
    attack: line.attack,
    resonance: line.resonance,
    level: line.level,
    arp: line.arp,
    chord: line.chord ?? DEFAULT_SYNTH_CHORD,
    filterType: line.filterType ?? DEFAULT_FILTER_TYPE,
    delaySend: line.delaySend ?? DEFAULT_DELAY_SEND,
    delaySteps: line.delaySteps ?? DEFAULT_DELAY_STEPS,
    lfoTarget: line.lfoTarget ?? DEFAULT_LFO_TARGET,
    lfoSync: line.lfoSync ?? 'off',
    lfoRate: line.lfoRate ?? DEFAULT_LFO_RATE,
    lfoDepth: line.lfoDepth ?? DEFAULT_LFO_DEPTH,
    vibratoDepth: line.vibratoDepth ?? DEFAULT_VIBRATO_DEPTH,
    vibratoRate: line.vibratoRate ?? DEFAULT_VIBRATO_RATE,
    filterEnv: line.filterEnv ?? DEFAULT_FILTER_ENV,
    muted: line.muted,
    solo: line.solo,
    notes: SYNTH_PITCHES.map((_, pitchIndex) => fitRowState(line.notes[pitchIndex], steps)),
    velocity: SYNTH_PITCHES.map((_, pitchIndex) =>
      fitVelocityRow(line.velocity?.[pitchIndex], steps),
    ),
    probability: SYNTH_PITCHES.map((_, pitchIndex) =>
      fitNumberRow(line.probability?.[pitchIndex], steps, DEFAULT_PROBABILITY, 0, 100),
    ),
    ratchet: SYNTH_PITCHES.map((_, pitchIndex) =>
      fitNumberRow(
        line.ratchet?.[pitchIndex],
        steps,
        DEFAULT_RATCHET,
        MIN_RATCHET,
        MAX_RATCHET,
        true,
      ),
    ),
    humanize: SYNTH_PITCHES.map((_, pitchIndex) =>
      fitNumberRow(line.humanize?.[pitchIndex], steps, DEFAULT_HUMANIZE, 0, 100),
    ),
    noteLength: SYNTH_PITCHES.map((_, pitchIndex) =>
      fitNoteLengthRow(line.noteLength?.[pitchIndex], steps),
    ),
  }));
  const drumMix = emptyDrumMix();
  for (const voice of VOICES) {
    const mix = pattern.drumMix?.[voice];
    if (mix) {
      drumMix[voice] = {
        muted: mix.muted,
        solo: mix.solo,
        volume: Math.min(1, Math.max(0, mix.volume)),
        pan: Math.min(1, Math.max(-1, mix.pan ?? 0)),
        reverbSend: Math.min(1, Math.max(0, mix.reverbSend ?? 0)),
      };
    }
  }
  const drumSound = emptyDrumSound();
  for (const voice of VOICES) {
    const sound = pattern.drumSound?.[voice];
    if (sound) {
      drumSound[voice] = {
        tune: Math.min(MAX_DRUM_TUNE, Math.max(MIN_DRUM_TUNE, sound.tune)),
        decay: Math.min(MAX_DRUM_DECAY, Math.max(MIN_DRUM_DECAY, sound.decay)),
        tone: Math.min(1, Math.max(0, sound.tone)),
      };
    }
  }
  const drumProbability = emptyDrumProbability(steps);
  const drumRatchet = emptyDrumRatchet(steps);
  const drumHumanize = emptyDrumHumanize(steps);
  for (const voice of VOICES) {
    drumProbability[voice] = fitNumberRow(
      pattern.drumProbability?.[voice],
      steps,
      DEFAULT_PROBABILITY,
      0,
      100,
    );
    drumRatchet[voice] = fitNumberRow(
      pattern.drumRatchet?.[voice],
      steps,
      DEFAULT_RATCHET,
      MIN_RATCHET,
      MAX_RATCHET,
      true,
    );
    drumHumanize[voice] = fitNumberRow(
      pattern.drumHumanize?.[voice],
      steps,
      DEFAULT_HUMANIZE,
      0,
      100,
    );
  }
  const drumSamples = emptyDrumSamples();
  for (const voice of VOICES) {
    const sample = pattern.drumSamples?.[voice];
    if (sample) {
      drumSamples[voice] = { ...sample };
    }
  }
  return {
    drums,
    drumVelocity,
    drumMix,
    drumSound,
    drumProbability,
    drumRatchet,
    drumHumanize,
    drumSamples,
    lines,
  };
}

export function clonePattern(source: Pattern): Pattern {
  const steps = source.drums.kick.length;
  return {
    drums: {
      kick: [...source.drums.kick],
      snare: [...source.drums.snare],
      clap: [...source.drums.clap],
      closedHat: [...source.drums.closedHat],
      openHat: [...source.drums.openHat],
      tom: [...source.drums.tom],
      rim: [...source.drums.rim],
      cowbell: [...source.drums.cowbell],
    },
    drumMix: {
      kick: {
        ...(source.drumMix?.kick ?? {
          muted: false,
          solo: false,
          volume: 1,
          pan: 0,
          reverbSend: 0,
        }),
      },
      snare: {
        ...(source.drumMix?.snare ?? {
          muted: false,
          solo: false,
          volume: 1,
          pan: 0,
          reverbSend: 0,
        }),
      },
      clap: {
        ...(source.drumMix?.clap ?? {
          muted: false,
          solo: false,
          volume: 1,
          pan: 0,
          reverbSend: 0,
        }),
      },
      closedHat: {
        ...(source.drumMix?.closedHat ?? {
          muted: false,
          solo: false,
          volume: 1,
          pan: 0,
          reverbSend: 0,
        }),
      },
      openHat: {
        ...(source.drumMix?.openHat ?? {
          muted: false,
          solo: false,
          volume: 1,
          pan: 0,
          reverbSend: 0,
        }),
      },
      tom: {
        ...(source.drumMix?.tom ?? { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 }),
      },
      rim: {
        ...(source.drumMix?.rim ?? { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 }),
      },
      cowbell: {
        ...(source.drumMix?.cowbell ?? {
          muted: false,
          solo: false,
          volume: 1,
          pan: 0,
          reverbSend: 0,
        }),
      },
    },
    drumSound: {
      kick: { ...(source.drumSound?.kick ?? emptyDrumSound().kick) },
      snare: { ...(source.drumSound?.snare ?? emptyDrumSound().snare) },
      clap: { ...(source.drumSound?.clap ?? emptyDrumSound().clap) },
      closedHat: { ...(source.drumSound?.closedHat ?? emptyDrumSound().closedHat) },
      openHat: { ...(source.drumSound?.openHat ?? emptyDrumSound().openHat) },
      tom: { ...(source.drumSound?.tom ?? emptyDrumSound().tom) },
      rim: { ...(source.drumSound?.rim ?? emptyDrumSound().rim) },
      cowbell: { ...(source.drumSound?.cowbell ?? emptyDrumSound().cowbell) },
    },
    drumProbability: {
      kick: [...(source.drumProbability?.kick ?? Array<number>(steps).fill(DEFAULT_PROBABILITY))],
      snare: [...(source.drumProbability?.snare ?? Array<number>(steps).fill(DEFAULT_PROBABILITY))],
      clap: [...(source.drumProbability?.clap ?? Array<number>(steps).fill(DEFAULT_PROBABILITY))],
      closedHat: [
        ...(source.drumProbability?.closedHat ?? Array<number>(steps).fill(DEFAULT_PROBABILITY)),
      ],
      openHat: [
        ...(source.drumProbability?.openHat ?? Array<number>(steps).fill(DEFAULT_PROBABILITY)),
      ],
      tom: [...(source.drumProbability?.tom ?? Array<number>(steps).fill(DEFAULT_PROBABILITY))],
      rim: [...(source.drumProbability?.rim ?? Array<number>(steps).fill(DEFAULT_PROBABILITY))],
      cowbell: [
        ...(source.drumProbability?.cowbell ?? Array<number>(steps).fill(DEFAULT_PROBABILITY)),
      ],
    },
    drumRatchet: {
      kick: [...(source.drumRatchet?.kick ?? Array<number>(steps).fill(DEFAULT_RATCHET))],
      snare: [...(source.drumRatchet?.snare ?? Array<number>(steps).fill(DEFAULT_RATCHET))],
      clap: [...(source.drumRatchet?.clap ?? Array<number>(steps).fill(DEFAULT_RATCHET))],
      closedHat: [...(source.drumRatchet?.closedHat ?? Array<number>(steps).fill(DEFAULT_RATCHET))],
      openHat: [...(source.drumRatchet?.openHat ?? Array<number>(steps).fill(DEFAULT_RATCHET))],
      tom: [...(source.drumRatchet?.tom ?? Array<number>(steps).fill(DEFAULT_RATCHET))],
      rim: [...(source.drumRatchet?.rim ?? Array<number>(steps).fill(DEFAULT_RATCHET))],
      cowbell: [...(source.drumRatchet?.cowbell ?? Array<number>(steps).fill(DEFAULT_RATCHET))],
    },
    drumHumanize: {
      kick: [...(source.drumHumanize?.kick ?? Array<number>(steps).fill(DEFAULT_HUMANIZE))],
      snare: [...(source.drumHumanize?.snare ?? Array<number>(steps).fill(DEFAULT_HUMANIZE))],
      clap: [...(source.drumHumanize?.clap ?? Array<number>(steps).fill(DEFAULT_HUMANIZE))],
      closedHat: [
        ...(source.drumHumanize?.closedHat ?? Array<number>(steps).fill(DEFAULT_HUMANIZE)),
      ],
      openHat: [...(source.drumHumanize?.openHat ?? Array<number>(steps).fill(DEFAULT_HUMANIZE))],
      tom: [...(source.drumHumanize?.tom ?? Array<number>(steps).fill(DEFAULT_HUMANIZE))],
      rim: [...(source.drumHumanize?.rim ?? Array<number>(steps).fill(DEFAULT_HUMANIZE))],
      cowbell: [...(source.drumHumanize?.cowbell ?? Array<number>(steps).fill(DEFAULT_HUMANIZE))],
    },
    drumSamples: {
      kick: source.drumSamples?.kick ? { ...source.drumSamples.kick } : null,
      snare: source.drumSamples?.snare ? { ...source.drumSamples.snare } : null,
      clap: source.drumSamples?.clap ? { ...source.drumSamples.clap } : null,
      closedHat: source.drumSamples?.closedHat ? { ...source.drumSamples.closedHat } : null,
      openHat: source.drumSamples?.openHat ? { ...source.drumSamples.openHat } : null,
      tom: source.drumSamples?.tom ? { ...source.drumSamples.tom } : null,
      rim: source.drumSamples?.rim ? { ...source.drumSamples.rim } : null,
      cowbell: source.drumSamples?.cowbell ? { ...source.drumSamples.cowbell } : null,
    },
    drumVelocity: {
      kick: [...(source.drumVelocity?.kick ?? [])],
      snare: [...(source.drumVelocity?.snare ?? [])],
      clap: [...(source.drumVelocity?.clap ?? [])],
      closedHat: [...(source.drumVelocity?.closedHat ?? [])],
      openHat: [...(source.drumVelocity?.openHat ?? [])],
      tom: [...(source.drumVelocity?.tom ?? [])],
      rim: [...(source.drumVelocity?.rim ?? [])],
      cowbell: [...(source.drumVelocity?.cowbell ?? [])],
    },
    lines: source.lines.map((line) => ({
      waveform: line.waveform,
      cutoff: line.cutoff,
      octave: line.octave,
      transpose: line.transpose,
      decay: line.decay,
      attack: line.attack,
      resonance: line.resonance,
      level: line.level,
      arp: line.arp,
      chord: line.chord ?? DEFAULT_SYNTH_CHORD,
      filterType: line.filterType ?? DEFAULT_FILTER_TYPE,
      delaySend: line.delaySend ?? DEFAULT_DELAY_SEND,
      delaySteps: line.delaySteps ?? DEFAULT_DELAY_STEPS,
      lfoTarget: line.lfoTarget ?? DEFAULT_LFO_TARGET,
      lfoSync: line.lfoSync ?? 'off',
      lfoRate: line.lfoRate ?? DEFAULT_LFO_RATE,
      lfoDepth: line.lfoDepth ?? DEFAULT_LFO_DEPTH,
      vibratoDepth: line.vibratoDepth ?? DEFAULT_VIBRATO_DEPTH,
      vibratoRate: line.vibratoRate ?? DEFAULT_VIBRATO_RATE,
      filterEnv: line.filterEnv ?? DEFAULT_FILTER_ENV,
      muted: line.muted,
      solo: line.solo,
      notes: line.notes.map((row) => [...row]),
      velocity: line.velocity.map((row) => [...row]),
      probability: (line.probability ?? emptyLineProbability(steps)).map((row) => [...row]),
      ratchet: (line.ratchet ?? emptyLineRatchet(steps)).map((row) => [...row]),
      humanize: (line.humanize ?? emptyLineHumanize(steps)).map((row) => [...row]),
      noteLength: (line.noteLength ?? emptyLineNoteLength(steps)).map((row) => [...row]),
    })),
  };
}

export function clearNotes(pattern: Pattern): void {
  for (const voice of VOICES) {
    pattern.drums[voice].fill(false);
    pattern.drumVelocity[voice]?.fill(0);
  }
  for (const line of pattern.lines) {
    for (const row of line.notes) {
      row.fill(false);
    }
    for (const row of line.velocity) {
      row.fill(0);
    }
    for (const row of line.noteLength ?? []) {
      row.fill(DEFAULT_NOTE_LENGTH);
    }
  }
}

export function duplicateSynthLine(pattern: Pattern, lineIndex: number): SynthLine | null {
  const source = pattern.lines[lineIndex];
  if (!source) {
    return null;
  }
  const steps = source.notes[0]?.length ?? 0;
  const copy: SynthLine = {
    waveform: source.waveform,
    cutoff: source.cutoff,
    octave: source.octave,
    transpose: source.transpose,
    decay: source.decay,
    attack: source.attack,
    resonance: source.resonance,
    level: source.level,
    arp: source.arp,
    chord: source.chord ?? DEFAULT_SYNTH_CHORD,
    filterType: source.filterType ?? DEFAULT_FILTER_TYPE,
    delaySend: source.delaySend ?? DEFAULT_DELAY_SEND,
    delaySteps: source.delaySteps ?? DEFAULT_DELAY_STEPS,
    lfoTarget: source.lfoTarget ?? DEFAULT_LFO_TARGET,
    lfoSync: source.lfoSync ?? 'off',
    lfoRate: source.lfoRate ?? DEFAULT_LFO_RATE,
    lfoDepth: source.lfoDepth ?? DEFAULT_LFO_DEPTH,
    vibratoDepth: source.vibratoDepth ?? DEFAULT_VIBRATO_DEPTH,
    vibratoRate: source.vibratoRate ?? DEFAULT_VIBRATO_RATE,
    filterEnv: source.filterEnv ?? DEFAULT_FILTER_ENV,
    muted: false,
    solo: false,
    notes: source.notes.map((row) => [...row]),
    velocity: source.velocity.map((row) => [...row]),
    probability: (source.probability ?? emptyLineProbability(steps)).map((row) => [...row]),
    ratchet: (source.ratchet ?? emptyLineRatchet(steps)).map((row) => [...row]),
    humanize: (source.humanize ?? emptyLineHumanize(steps)).map((row) => [...row]),
    noteLength: (source.noteLength ?? emptyLineNoteLength(steps)).map((row) => [...row]),
  };
  pattern.lines.splice(lineIndex + 1, 0, copy);
  return copy;
}

export function randomizeGroove(pattern: Pattern, lineIndex: number): void {
  const steps = pattern.drums.kick.length;
  for (const voice of VOICES) {
    pattern.drums[voice].fill(false);
    pattern.drumVelocity[voice]?.fill(0);
  }
  for (let step = 0; step < steps; step++) {
    if (step % 4 === 0) {
      pattern.drums.kick[step] = true;
      if (Math.random() < 0.08) {
        pattern.drums.cowbell[step] = true;
      }
    }
    if (step % 8 === 4) {
      pattern.drums.snare[step] = true;
    }
    if (step % 4 === 2 && Math.random() < 0.35) {
      pattern.drums.clap[step] = true;
    }
    if (step % 2 === 0 || Math.random() < 0.35) {
      pattern.drums.closedHat[step] = true;
    }
    if (step % 8 === 7 && Math.random() < 0.6) {
      pattern.drums.openHat[step] = true;
    }
    if (step % 4 === 3 && Math.random() < 0.2) {
      pattern.drums.tom[step] = true;
    }
    if ((step % 8 === 3 || step % 8 === 7) && Math.random() < 0.3) {
      pattern.drums.rim[step] = true;
    }
  }
  const line = pattern.lines[lineIndex];
  if (!line) {
    return;
  }
  for (const row of line.notes) {
    row.fill(false);
  }
  for (const row of line.velocity) {
    row.fill(0);
  }
  const scale = [0, 3, 5, 7, 10];
  for (const pos of [0, 2, 4, 6]) {
    if (pos >= steps) {
      continue;
    }
    const pitch = scale[Math.floor(Math.random() * scale.length)];
    if (pitch !== undefined) {
      const row = line.notes[pitch];
      if (row) {
        row[pos] = true;
      }
    }
  }
}

export function setDrumStep(
  pattern: Pattern,
  voice: Voice,
  step: number,
  active: boolean,
  level = 0,
): void {
  const row = pattern.drums[voice];
  const velocityRow = pattern.drumVelocity[voice];
  if (!row || !velocityRow || step < 0 || step >= row.length) {
    return;
  }
  row[step] = active;
  velocityRow[step] = active ? normalizeVelocityLevel(level) : 0;
}

export function setSynthStep(
  pattern: Pattern,
  lineIndex: number,
  pitchIndex: number,
  step: number,
  active: boolean,
  level = 0,
): void {
  const line = pattern.lines[lineIndex];
  const row = line?.notes[pitchIndex];
  const velocityRow = line?.velocity[pitchIndex];
  if (!row || !velocityRow || step < 0 || step >= row.length) {
    return;
  }
  row[step] = active;
  velocityRow[step] = active ? normalizeVelocityLevel(level) : 0;
}

export function toggleDrumStep(pattern: Pattern, voice: Voice, step: number): void {
  const row = pattern.drums[voice];
  if (row && step >= 0 && step < row.length) {
    setDrumStep(pattern, voice, step, !row[step], 0);
  }
}

export function toggleSynthStep(
  pattern: Pattern,
  lineIndex: number,
  pitchIndex: number,
  step: number,
): void {
  const row = pattern.lines[lineIndex]?.notes[pitchIndex];
  if (row && step >= 0 && step < row.length) {
    setSynthStep(pattern, lineIndex, pitchIndex, step, !row[step], 0);
  }
}

export function addSynthLine(pattern: Pattern, steps: number): SynthLine {
  const line = createSynthLine(steps);
  pattern.lines.push(line);
  return line;
}

export function emptyLineVelocity(steps: number): number[][] {
  return SYNTH_PITCHES.map(() => Array<number>(steps).fill(0));
}

export function removeSynthLine(pattern: Pattern, lineIndex: number): void {
  if (pattern.lines.length <= 1) {
    return;
  }
  if (lineIndex >= 0 && lineIndex < pattern.lines.length) {
    pattern.lines.splice(lineIndex, 1);
  }
}
