import { DRUM_KITS } from './drum-presets';
import {
  createSynthLine,
  DEFAULT_CHORUS_DEPTH,
  DEFAULT_CHORUS_MIX,
  DEFAULT_CHORUS_RATE,
  DEFAULT_DELAY_SEND,
  DEFAULT_ECHO_FEEDBACK,
  DEFAULT_ECHO_MIX,
  DEFAULT_ECHO_STEPS,
  DEFAULT_FILTER_ENV,
  DEFAULT_FILTER_TYPE,
  DEFAULT_PHASER_DEPTH,
  DEFAULT_PHASER_MIX,
  DEFAULT_PHASER_RATE,
  DEFAULT_REVERB_MIX,
  DEFAULT_REVERB_SIZE,
  DEFAULT_VIBRATO_DEPTH,
  DEFAULT_VIBRATO_RATE,
  type DrumMix,
  type DrumSound,
  type EchoSteps,
  emptyDrumHumanize,
  emptyDrumMix,
  emptyDrumProbability,
  emptyDrumRatchet,
  emptyDrumSamples,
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
    'off',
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
    drumProbability: emptyDrumProbability(steps),
    drumRatchet: emptyDrumRatchet(steps),
    drumHumanize: emptyDrumHumanize(steps),
    drumSamples: emptyDrumSamples(),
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
    chorusMix: DEFAULT_CHORUS_MIX,
    chorusRate: DEFAULT_CHORUS_RATE,
    chorusDepth: DEFAULT_CHORUS_DEPTH,
    phaserMix: DEFAULT_PHASER_MIX,
    phaserRate: DEFAULT_PHASER_RATE,
    phaserDepth: DEFAULT_PHASER_DEPTH,
    slots: {
      a: pattern,
      b: otherPattern,
      c: emptyPattern(steps),
      d: emptyPattern(steps),
    },
    slotSteps: { a: steps, b: steps, c: steps, d: steps },
    slotBpm: { a: bpm, b: bpm, c: bpm, d: bpm },
    song: [],
  };
}

export const DEMO_SONGS: DemoSong[] = [
  {
    id: 'neon-drive',
    name: 'Neon Drive',
    description: '32-step synthwave in A minor with 909 drums, bass, pad and a sparse lead',
    build: () =>
      makeSession(
        32,
        112,
        0,
        0.8,
        0,
        {
          kick: [0, 4, 8, 12, 16, 20, 24, 28],
          snare: [4, 12, 20, 28],
          closedHat: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30],
          openHat: [14, 30],
        },
        [
          {
            waveform: 'square',
            cutoff: 520,
            octave: -2,
            decay: 0.24,
            attack: 0.005,
            resonance: 1.6,
            level: 0.8,
            delaySend: 0,
            filterType: 'lowpass',
            hits: {
              9: [0, 2, 4, 6],
              5: [8, 10, 12, 14],
              0: [16, 18, 20, 22],
              7: [24, 26, 28, 30],
            },
          },
          {
            waveform: 'sawtooth',
            cutoff: 760,
            octave: -1,
            decay: 1.1,
            attack: 0.18,
            resonance: 0.8,
            level: 0.28,
            delaySend: 0.35,
            filterType: 'lowpass',
            hits: {
              9: [0, 8],
              0: [0, 8, 16],
              4: [0, 16],
              5: [8],
              7: [16, 24],
              11: [24],
              2: [24],
            },
          },
          {
            waveform: 'sawtooth',
            cutoff: 1900,
            octave: 0,
            decay: 0.16,
            attack: 0.01,
            resonance: 1.3,
            level: 0.42,
            vibratoDepth: 0.18,
            vibratoRate: 5.2,
            filterEnv: 0.3,
            delaySend: 0.55,
            filterType: 'bandpass',
            hits: {
              9: [0],
              0: [4, 16],
              4: [8, 20, 28],
              2: [12],
              7: [24],
            },
          },
        ],
        {
          kick: { 0: 1, 16: 1 },
          snare: { 4: 1, 20: 1 },
          closedHat: { 2: 2, 6: 2, 10: 2, 14: 2, 18: 2, 22: 2, 26: 2, 30: 2 },
        },
        { mix: 0.22, feedback: 0.32, steps: 3 },
        { mix: 0.18, size: 2.0 },
        '909',
        {
          kick: { tune: -1, decay: 1.15, tone: 0.55 },
          snare: { tune: 0, decay: 0.9, tone: 0.6 },
          closedHat: { decay: 0.7, tone: 0.72 },
          openHat: { decay: 1.0, tone: 0.7 },
        },
        {
          closedHat: { volume: 0.35, pan: 0.18 },
          openHat: { volume: 0.4, pan: -0.2 },
          snare: { volume: 0.8, reverbSend: 0.25 },
        },
      ),
  },
  {
    id: 'boom-bap-lounge',
    name: 'Boom Bap Lounge',
    description: 'Swung 88 BPM boom bap in D minor with Lo-fi kit, upright bass and soft keys',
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
          closedHat: [0, 2, 4, 6, 8, 10, 12, 14, 15],
          openHat: [7],
          rim: [15],
        },
        [
          {
            waveform: 'triangle',
            cutoff: 460,
            octave: -2,
            decay: 0.32,
            attack: 0.005,
            resonance: 1.4,
            level: 0.85,
            delaySend: 0,
            filterType: 'lowpass',
            hits: {
              2: [0, 3, 6, 8],
              7: [11, 14],
            },
          },
          {
            waveform: 'triangle',
            cutoff: 1500,
            octave: 0,
            decay: 0.6,
            attack: 0.01,
            resonance: 1.0,
            level: 0.38,
            delaySend: 0.25,
            filterType: 'bandpass',
            hits: {
              2: [0, 8],
              5: [0],
              9: [0],
              7: [8],
              10: [8],
            },
          },
        ],
        {
          snare: { 4: 1, 12: 1 },
          closedHat: { 2: 2, 6: 2, 10: 2, 14: 2 },
        },
        { mix: 0.12, feedback: 0.25, steps: 3 },
        { mix: 0.1, size: 1.4 },
        'lofi',
        {
          kick: { tune: -2, decay: 1.35, tone: 0.25 },
          snare: { tune: 0, decay: 0.9, tone: 0.35 },
          closedHat: { tune: 0, decay: 0.8, tone: 0.35 },
          rim: { tune: 1, tone: 0.4 },
        },
        {
          closedHat: { volume: 0.35, pan: -0.15 },
          snare: { volume: 0.8, reverbSend: 0.25 },
          rim: { volume: 0.5, pan: 0.25 },
        },
      ),
  },
  {
    id: 'acid-warehouse',
    name: 'Acid Warehouse',
    description:
      '132 BPM warehouse track with 909 four-on-the-floor, resonant acid line and sparse stabs',
    build: () =>
      makeSession(
        16,
        132,
        0,
        0.8,
        0,
        {
          kick: [0, 4, 8, 12],
          clap: [4, 12],
          closedHat: [0, 2, 4, 6, 8, 10, 12, 14],
        },
        [
          {
            waveform: 'sawtooth',
            cutoff: 640,
            octave: -1,
            decay: 0.16,
            attack: 0.003,
            resonance: 8.2,
            level: 0.72,
            vibratoDepth: 0.05,
            filterEnv: 0.55,
            delaySend: 0.35,
            filterType: 'lowpass',
            hits: {
              0: [0, 2, 4, 6, 8, 10, 12, 14],
              7: [5, 13],
              10: [11],
              3: [3],
            },
          },
          {
            waveform: 'square',
            cutoff: 2000,
            octave: 0,
            decay: 0.1,
            attack: 0.004,
            resonance: 1.2,
            level: 0.22,
            delaySend: 0.5,
            filterType: 'highpass',
            hits: {
              0: [4, 12],
              3: [4, 12],
              7: [4, 12],
            },
          },
        ],
        {
          kick: { 0: 1, 4: 1, 8: 1, 12: 1 },
          closedHat: { 2: 2, 6: 2, 10: 2, 14: 2 },
        },
        { mix: 0.24, feedback: 0.34, steps: 2 },
        { mix: 0.12, size: 1.2 },
        '909',
        {
          kick: { tune: 1, decay: 0.7, tone: 0.7 },
          clap: { tune: 0, decay: 0.8, tone: 0.65 },
          closedHat: { tune: 0, decay: 0.45, tone: 0.85 },
        },
        {
          closedHat: { volume: 0.32, pan: 0.12 },
          clap: { volume: 0.55, pan: -0.18, reverbSend: 0.3 },
        },
      ),
  },
  {
    id: 'trap-night',
    name: 'Trap Night',
    description: '142 BPM trap in F# minor with 808 sub bass, sparse bell melody and crisp hats',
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
          closedHat: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15],
        },
        [
          {
            waveform: 'sine',
            cutoff: 420,
            octave: -2,
            decay: 0.42,
            attack: 0.005,
            resonance: 1.1,
            level: 0.82,
            delaySend: 0,
            filterType: 'lowpass',
            hits: {
              6: [0, 3, 6, 8, 11, 14],
            },
          },
          {
            waveform: 'sine',
            cutoff: 3200,
            octave: 1,
            decay: 0.34,
            attack: 0.002,
            resonance: 1.0,
            level: 0.3,
            vibratoDepth: 0.15,
            filterEnv: 0.2,
            delaySend: 0.55,
            filterType: 'bandpass',
            hits: {
              6: [0],
              9: [4],
              1: [8],
              4: [12],
            },
          },
        ],
        {
          kick: { 0: 1, 8: 1 },
          closedHat: { 3: 2, 7: 2, 11: 2, 15: 2 },
        },
        { mix: 0.16, feedback: 0.26, steps: 3 },
        { mix: 0.16, size: 1.8 },
        '808',
        {
          kick: { tune: -2, decay: 1.5, tone: 0.45 },
          snare: { tune: 1, decay: 0.75, tone: 0.55 },
          closedHat: { tune: 2, decay: 0.45, tone: 0.8 },
        },
        {
          closedHat: { volume: 0.32, pan: 0.15 },
          snare: { volume: 0.75, reverbSend: 0.2 },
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
