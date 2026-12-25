export const VOICES = ['kick', 'snare', 'clap', 'closedHat', 'openHat', 'tom'] as const;

export type Voice = (typeof VOICES)[number];

export const VOICE_LABELS: Record<Voice, string> = {
  kick: 'Kick',
  snare: 'Snare',
  clap: 'Clap',
  closedHat: 'Closed Hat',
  openHat: 'Open Hat',
  tom: 'Tom',
};

export const STEP_COUNTS = [8, 16, 32] as const;

export type StepCount = (typeof STEP_COUNTS)[number];

export const DEFAULT_STEPS: StepCount = 16;

export const PRESET_STEPS = 16;

export const SYNTH_PITCHES: readonly number[] = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71];

export const SYNTH_PITCH_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function synthPitchLabel(index: number): string {
  const midi = SYNTH_PITCHES[index];
  if (midi === undefined) {
    return '';
  }
  const name = SYNTH_PITCH_NAMES[index % 12] ?? '';
  return `${name}${Math.floor(midi / 12) - 1}`;
}

export interface Pattern {
  drums: Record<Voice, boolean[]>;
  synth: boolean[][];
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
  };
}

function emptySynth(steps: number): boolean[][] {
  return SYNTH_PITCHES.map(() => Array<boolean>(steps).fill(false));
}

export function emptyPattern(steps: number = DEFAULT_STEPS): Pattern {
  return { drums: emptyDrums(steps), synth: emptySynth(steps) };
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
  const synth = SYNTH_PITCHES.map((_, pitchIndex) => fitRowState(pattern.synth[pitchIndex], steps));
  return { drums, synth };
}

export function toggleDrumStep(pattern: Pattern, voice: Voice, step: number): void {
  const row = pattern.drums[voice];
  if (step >= 0 && step < row.length) {
    row[step] = !row[step];
  }
}

export function toggleSynthStep(pattern: Pattern, pitchIndex: number, step: number): void {
  const row = pattern.synth[pitchIndex];
  if (row && step >= 0 && step < row.length) {
    row[step] = !row[step];
  }
}
