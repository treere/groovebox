import { DRUM_KITS } from './drum-presets';
import {
  createSynthLine,
  DEFAULT_DELAY_SEND,
  DEFAULT_ECHO_FEEDBACK,
  DEFAULT_ECHO_MIX,
  DEFAULT_ECHO_STEPS,
  DEFAULT_FILTER_ENV,
  DEFAULT_FILTER_TYPE,
  DEFAULT_REVERB_MIX,
  DEFAULT_REVERB_SIZE,
  DEFAULT_VIBRATO_DEPTH,
  DEFAULT_VIBRATO_RATE,
  type DrumMix,
  type DrumSound,
  type EchoSteps,
  emptyDrumMix,
  emptyDrumSound,
  emptyDrumVelocity,
  emptyPattern,
  type StepCount,
  type SynthArp,
  type SynthFilterType,
  type SynthLine,
  VOICES,
  type Voice,
} from './pattern';
import type { SavedSession } from './storage';
import type { SynthWaveform } from './voices';

interface LineSpec {
  waveform: SynthWaveform;
  cutoff: number;
  octave: number;
  decay: number;
  attack?: number;
  resonance?: number;
  level?: number;
  transpose?: number;
  arp?: SynthArp;
  vibratoDepth?: number;
  vibratoRate?: number;
  filterEnv?: number;
  delaySend?: number;
  filterType?: SynthFilterType;
  hits: Record<number, number[]>;
  velocity?: Record<number, Record<number, number>>;
}

export interface DemoSong {
  id: string;
  name: string;
  description: string;
  build: () => SavedSession;
}

function makeDrums(steps: number, map: Partial<Record<Voice, number[]>>): Record<Voice, boolean[]> {
  const drums = {} as Record<Voice, boolean[]>;
  for (const voice of VOICES) {
    const row = Array<boolean>(steps).fill(false);
    for (const step of map[voice] ?? []) {
      if (step >= 0 && step < steps) {
        row[step] = true;
      }
    }
    drums[voice] = row;
  }
  return drums;
}

function makeLine(steps: number, spec: LineSpec): SynthLine {
  const line = createSynthLine(
    steps,
    spec.waveform,
    spec.cutoff,
    spec.octave,
    spec.decay,
    spec.attack ?? 0.005,
    spec.resonance ?? 0.7,
    spec.level ?? 1,
    spec.transpose ?? 0,
    spec.arp ?? 'off',
    spec.vibratoDepth ?? DEFAULT_VIBRATO_DEPTH,
    spec.vibratoRate ?? DEFAULT_VIBRATO_RATE,
    spec.filterEnv ?? DEFAULT_FILTER_ENV,
    spec.delaySend ?? DEFAULT_DELAY_SEND,
    spec.filterType ?? DEFAULT_FILTER_TYPE,
  );
  for (const [pitchKey, stepList] of Object.entries(spec.hits)) {
    const row = line.notes[Number(pitchKey)];
    if (!row) {
      continue;
    }
    for (const step of stepList) {
      if (step >= 0 && step < steps) {
        row[step] = true;
      }
    }
  }
  if (spec.velocity) {
    for (const [pitchKey, stepLevels] of Object.entries(spec.velocity)) {
      const row = line.velocity[Number(pitchKey)];
      if (!row) {
        continue;
      }
      for (const [stepKey, level] of Object.entries(stepLevels)) {
        const step = Number(stepKey);
        if (step >= 0 && step < steps) {
          row[step] = level;
        }
      }
    }
  }
  return line;
}

function makeSession(
  steps: StepCount,
  bpm: number,
  swing: number,
  volume: number,
  activeLine: number,
  drumSteps: Partial<Record<Voice, number[]>>,
  lineSpecs: LineSpec[],
  drumVelocity?: Partial<Record<Voice, Record<number, number>>>,
  echo?: { mix: number; feedback: number; steps: EchoSteps },
  reverb?: { mix: number; size: number },
  kit?: string,
  drumSoundOverrides?: Partial<Record<Voice, Partial<DrumSound>>>,
  drumMixOverrides?: Partial<Record<Voice, Partial<DrumMix>>>,
): SavedSession {
  const drumVelocityRows = emptyDrumVelocity(steps);
  if (drumVelocity) {
    for (const [voice, stepLevels] of Object.entries(drumVelocity)) {
      const row = drumVelocityRows[voice as Voice];
      if (!row) {
        continue;
      }
      for (const [stepKey, level] of Object.entries(stepLevels ?? {})) {
        const step = Number(stepKey);
        if (step >= 0 && step < steps) {
          row[step] = level;
        }
      }
    }
  }
  const drumSound = emptyDrumSound();
  if (kit) {
    const kitDef = DRUM_KITS.find((entry) => entry.id === kit);
    if (kitDef) {
      for (const voice of VOICES) {
        drumSound[voice] = { ...kitDef.sounds[voice] };
      }
    }
  }
  if (drumSoundOverrides) {
    for (const [voice, override] of Object.entries(drumSoundOverrides)) {
      const key = voice as Voice;
      drumSound[key] = { ...drumSound[key], ...(override ?? {}) };
    }
  }
  const drumMix = emptyDrumMix();
  if (drumMixOverrides) {
    for (const [voice, override] of Object.entries(drumMixOverrides)) {
      const key = voice as Voice;
      drumMix[key] = { ...drumMix[key], ...(override ?? {}) };
    }
  }
  const pattern = {
    drums: makeDrums(steps, drumSteps),
    drumVelocity: drumVelocityRows,
    drumMix,
    drumSound,
    lines: lineSpecs.map((spec) => makeLine(steps, spec)),
  };
  const otherPattern = emptyPattern(steps);
  return {
    steps,
    bpm,
    swing,
    volume,
    activeLine,
    pattern,
    otherPattern,
    activeSlot: 'a',
    chain: '',
    echoMix: echo?.mix ?? DEFAULT_ECHO_MIX,
    echoFeedback: echo?.feedback ?? DEFAULT_ECHO_FEEDBACK,
    echoSteps: echo?.steps ?? DEFAULT_ECHO_STEPS,
    reverbMix: reverb?.mix ?? DEFAULT_REVERB_MIX,
    reverbSize: reverb?.size ?? DEFAULT_REVERB_SIZE,
    slots: {
      a: pattern,
      b: otherPattern,
      c: emptyPattern(steps),
      d: emptyPattern(steps),
    },
    slotSteps: { a: steps, b: steps, c: steps, d: steps },
    slotBpm: { a: bpm, b: bpm, c: bpm, d: bpm },
  };
}

export const DEMO_SONGS: DemoSong[] = [
  {
    id: 'neon-drive',
    name: 'Neon Drive',
    description: '32-step synthwave groove with bass, arpeggiated lead and pad',
    build: () =>
      makeSession(
        32,
        112,
        0,
        0.8,
        0,
        {
          kick: [0, 4, 8, 12, 14, 16, 20, 24, 28, 30],
          snare: [4, 12, 20, 28],
          clap: [4, 12, 20, 28],
          closedHat: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30],
          openHat: [6, 14, 22, 30],
          tom: [19, 27],
          rim: [10, 26],
          cowbell: [16, 24],
        },
        [
          {
            waveform: 'sawtooth',
            cutoff: 650,
            octave: -2,
            decay: 0.28,
            attack: 0.005,
            resonance: 2.2,
            level: 1,
            arp: 'off',
            delaySend: 0,
            hits: {
              9: [0, 2, 6, 8, 10, 14, 16, 18, 22, 24, 26, 30],
              0: [4, 20],
              7: [12, 28],
            },
          },
          {
            waveform: 'sawtooth',
            cutoff: 2600,
            octave: 0,
            decay: 0.18,
            attack: 0.01,
            resonance: 1.6,
            level: 0.8,
            arp: 'up',
            vibratoDepth: 0.25,
            vibratoRate: 5.5,
            filterEnv: 0.35,
            delaySend: 0.85,
            filterType: 'bandpass',
            hits: {
              0: [0, 8, 16],
              4: [0, 8],
              7: [0, 24],
              9: [8, 16],
              5: [16],
              11: [24],
              2: [24],
            },
          },
          {
            waveform: 'triangle',
            cutoff: 1500,
            octave: -1,
            decay: 1.1,
            attack: 0.25,
            resonance: 0.8,
            level: 0.5,
            arp: 'off',
            delaySend: 0.4,
            hits: { 0: [0, 16], 4: [0], 7: [0], 9: [16] },
          },
        ],
        {
          kick: { 0: 1, 16: 1 },
          snare: { 4: 1, 20: 1 },
          closedHat: { 2: 2, 6: 2, 10: 2, 14: 2, 18: 2, 22: 2, 26: 2, 30: 2 },
        },
        { mix: 0.32, feedback: 0.38, steps: 3 },
        { mix: 0.22, size: 2.2 },
        '909',
        {
          kick: { tune: -1, decay: 1.25, tone: 0.6 },
          snare: { tone: 0.65 },
          closedHat: { decay: 0.75, tone: 0.75 },
          openHat: { decay: 1.15 },
        },
        {
          clap: { pan: 0.15 },
          closedHat: { pan: 0.3, volume: 0.75 },
          openHat: { pan: -0.25, volume: 0.8 },
          tom: { pan: -0.3 },
          rim: { pan: -0.4 },
          cowbell: { pan: 0.4, volume: 0.8 },
        },
      ),
  },
  {
    id: 'boom-bap-lounge',
    name: 'Boom Bap Lounge',
    description: 'Swung boom bap drums with upright-style bass and arpeggiated keys',
    build: () =>
      makeSession(
        16,
        88,
        54,
        0.8,
        0,
        {
          kick: [0, 3, 8, 10],
          snare: [4, 12],
          clap: [12],
          closedHat: [0, 2, 4, 6, 8, 10, 12, 14, 15],
          openHat: [7],
          tom: [11],
          rim: [7, 15],
        },
        [
          {
            waveform: 'square',
            cutoff: 520,
            octave: -2,
            decay: 0.35,
            attack: 0.005,
            resonance: 1.6,
            level: 1,
            arp: 'off',
            delaySend: 0.15,
            hits: { 9: [0, 6, 10, 14], 2: [4], 7: [12] },
          },
          {
            waveform: 'triangle',
            cutoff: 1900,
            octave: 0,
            decay: 0.55,
            attack: 0.01,
            resonance: 1.1,
            level: 0.7,
            arp: 'up',
            delaySend: 0.55,
            filterType: 'bandpass',
            hits: {
              0: [0, 8],
              4: [0],
              7: [0, 12],
              5: [8],
              9: [8],
              11: [12],
              2: [12],
            },
          },
        ],
        {
          snare: { 4: 1, 12: 1 },
          closedHat: { 2: 2, 6: 2, 10: 2, 14: 2 },
        },
        { mix: 0.18, feedback: 0.3, steps: 3 },
        { mix: 0.12, size: 1.5 },
        'lofi',
        {
          kick: { tune: -2, decay: 1.4, tone: 0.2 },
          snare: { tone: 0.3, decay: 0.85 },
          rim: { tune: 1 },
        },
        {
          snare: { volume: 0.95 },
          clap: { pan: 0.15, volume: 0.9 },
          closedHat: { pan: 0.3, volume: 0.78 },
          openHat: { pan: -0.25, volume: 0.75 },
          tom: { pan: -0.35, volume: 0.9 },
          rim: { pan: 0.4, volume: 0.7 },
        },
      ),
  },
  {
    id: 'acid-warehouse',
    name: 'Acid Warehouse',
    description: 'Driving warehouse groove with resonant acid bass and descending stabs',
    build: () =>
      makeSession(
        16,
        132,
        0,
        0.8,
        0,
        {
          kick: [0, 4, 8, 12],
          snare: [4],
          clap: [12],
          closedHat: [0, 2, 4, 6, 8, 10, 12, 14],
          openHat: [2, 6, 10, 14],
          tom: [11],
          rim: [7, 15],
          cowbell: [13],
        },
        [
          {
            waveform: 'sawtooth',
            cutoff: 720,
            octave: -1,
            decay: 0.17,
            attack: 0.003,
            resonance: 9.2,
            level: 0.95,
            arp: 'off',
            delaySend: 0.1,
            vibratoDepth: 0.1,
            filterEnv: 0.6,
            hits: { 9: [0, 2, 6, 8, 14], 0: [3, 10], 2: [11], 11: [15] },
          },
          {
            waveform: 'square',
            cutoff: 2400,
            octave: 0,
            decay: 0.14,
            attack: 0.004,
            resonance: 4.5,
            level: 0.75,
            arp: 'down',
            delaySend: 0.7,
            filterType: 'highpass',
            hits: { 9: [4], 0: [4], 4: [4], 7: [12], 11: [12], 2: [12] },
          },
        ],
        {
          kick: { 0: 1, 8: 1 },
          closedHat: { 2: 2, 6: 2, 10: 2, 14: 2 },
        },
        { mix: 0.28, feedback: 0.42, steps: 2 },
        { mix: 0.15, size: 1.2 },
        '909',
        {
          kick: { tune: 0, decay: 0.75, tone: 0.7 },
          closedHat: { decay: 0.55, tone: 0.85 },
          openHat: { decay: 0.9, tone: 0.85 },
          cowbell: { tune: 3 },
        },
        {
          clap: { pan: 0.1 },
          closedHat: { pan: 0.2, volume: 0.8 },
          openHat: { pan: -0.2, volume: 0.75 },
          tom: { pan: -0.25 },
          rim: { pan: -0.3, volume: 0.75 },
          cowbell: { pan: 0.35, volume: 0.7 },
        },
      ),
  },
  {
    id: 'trap-night',
    name: 'Trap Night',
    description: 'Fast hi-hats with sub bass and descending bell arpeggios',
    build: () =>
      makeSession(
        16,
        142,
        0,
        0.8,
        0,
        {
          kick: [0, 3, 6, 8, 11, 14],
          snare: [4, 12],
          clap: [4, 12],
          closedHat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
          openHat: [7, 15],
          tom: [9],
          rim: [2, 10],
          cowbell: [5, 13],
        },
        [
          {
            waveform: 'square',
            cutoff: 480,
            octave: -2,
            decay: 0.3,
            attack: 0.005,
            resonance: 1.3,
            level: 1,
            arp: 'off',
            delaySend: 0,
            hits: { 5: [0, 6, 8, 14], 0: [3, 10], 7: [11] },
          },
          {
            waveform: 'sine',
            cutoff: 4200,
            octave: 1,
            decay: 0.4,
            attack: 0.002,
            resonance: 1,
            level: 0.7,
            arp: 'down',
            vibratoDepth: 0.2,
            filterEnv: 0.25,
            delaySend: 0.9,
            filterType: 'bandpass',
            hits: { 0: [0, 8], 4: [0, 8], 7: [0], 9: [8] },
          },
        ],
        {
          kick: { 0: 1, 8: 1 },
          closedHat: { 1: 2, 3: 2, 5: 2, 7: 2, 9: 2, 11: 2, 13: 2, 15: 2 },
        },
        { mix: 0.22, feedback: 0.35, steps: 3 },
        { mix: 0.18, size: 2.0 },
        '808',
        {
          kick: { tune: -2, decay: 1.6, tone: 0.45 },
          snare: { tune: 1, decay: 0.8, tone: 0.6 },
          closedHat: { tune: 2, decay: 0.45, tone: 0.85 },
          openHat: { tune: 1, decay: 0.9, tone: 0.8 },
        },
        {
          clap: { pan: 0.15 },
          closedHat: { pan: 0.25, volume: 0.75 },
          openHat: { pan: -0.2, volume: 0.7 },
          tom: { pan: -0.3 },
          rim: { pan: -0.35, volume: 0.75 },
          cowbell: { pan: 0.35, volume: 0.65 },
        },
      ),
  },
];

export function buildDemoSession(song: DemoSong): SavedSession {
  return song.build();
}

export function demoSongFromUrl(hash: string, search = ''): DemoSong | null {
  const hashMatch = /^#song=([a-z0-9-]+)$/i.exec(hash);
  const queryId = new URLSearchParams(search).get('song');
  const id = (hashMatch?.[1] ?? queryId ?? '').toLowerCase();
  if (!id) {
    return null;
  }
  return DEMO_SONGS.find((song) => song.id === id) ?? null;
}
