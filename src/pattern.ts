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
  muted: boolean;
  solo: boolean;
  notes: boolean[][];
}

export function isLineAudible(lines: SynthLine[], line: SynthLine): boolean {
  const anySolo = lines.some((entry) => entry.solo);
  return anySolo ? line.solo : !line.muted;
}

export interface Pattern {
  drums: Record<Voice, boolean[]>;
  lines: SynthLine[];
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
    muted: false,
    solo: false,
    notes: SYNTH_PITCHES.map(() => Array<boolean>(steps).fill(false)),
  };
}

export function emptyPattern(steps: number = DEFAULT_STEPS): Pattern {
  return { drums: emptyDrums(steps), lines: [createSynthLine(steps)] };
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

export function resizePattern(pattern: Pattern, steps: number): Pattern {
  const drums = emptyDrums(steps);
  for (const voice of VOICES) {
    drums[voice] = fitRowState(pattern.drums[voice], steps);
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
    muted: line.muted,
    solo: line.solo,
    notes: SYNTH_PITCHES.map((_, pitchIndex) => fitRowState(line.notes[pitchIndex], steps)),
  }));
  return { drums, lines };
}

export function clonePattern(source: Pattern): Pattern {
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
      muted: line.muted,
      solo: line.solo,
      notes: line.notes.map((row) => [...row]),
    })),
  };
}

export function clearNotes(pattern: Pattern): void {
  for (const voice of VOICES) {
    pattern.drums[voice].fill(false);
  }
  for (const line of pattern.lines) {
    for (const row of line.notes) {
      row.fill(false);
    }
  }
}

export function duplicateSynthLine(pattern: Pattern, lineIndex: number): SynthLine | null {
  const source = pattern.lines[lineIndex];
  if (!source) {
    return null;
  }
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
    muted: false,
    solo: false,
    notes: source.notes.map((row) => [...row]),
  };
  pattern.lines.splice(lineIndex + 1, 0, copy);
  return copy;
}

export function randomizeGroove(pattern: Pattern, lineIndex: number): void {
  const steps = pattern.drums.kick.length;
  for (const voice of VOICES) {
    pattern.drums[voice].fill(false);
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

export function toggleDrumStep(pattern: Pattern, voice: Voice, step: number): void {
  const row = pattern.drums[voice];
  if (step >= 0 && step < row.length) {
    row[step] = !row[step];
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
    row[step] = !row[step];
  }
}

export function addSynthLine(pattern: Pattern, steps: number): SynthLine {
  const line = createSynthLine(steps);
  pattern.lines.push(line);
  return line;
}

export function removeSynthLine(pattern: Pattern, lineIndex: number): void {
  if (pattern.lines.length <= 1) {
    return;
  }
  if (lineIndex >= 0 && lineIndex < pattern.lines.length) {
    pattern.lines.splice(lineIndex, 1);
  }
}
