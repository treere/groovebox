import {
  CHORD_TYPES,
  DEFAULT_CHORUS_DEPTH,
  DEFAULT_CHORUS_MIX,
  DEFAULT_CHORUS_RATE,
  DEFAULT_DELAY_SEND,
  DEFAULT_DELAY_STEPS,
  DEFAULT_DRUM_DECAY,
  DEFAULT_DRUM_TONE,
  DEFAULT_ECHO_FEEDBACK,
  DEFAULT_ECHO_MIX,
  DEFAULT_ECHO_STEPS,
  DEFAULT_FILTER_ENV,
  DEFAULT_FILTER_TYPE,
  DEFAULT_HUMANIZE,
  DEFAULT_LFO_DEPTH,
  DEFAULT_LFO_RATE,
  DEFAULT_LFO_TARGET,
  DEFAULT_NOTE_LENGTH,
  DEFAULT_PHASER_DEPTH,
  DEFAULT_PHASER_MIX,
  DEFAULT_PHASER_RATE,
  DEFAULT_PROBABILITY,
  DEFAULT_RATCHET,
  DEFAULT_REVERB_MIX,
  DEFAULT_REVERB_SIZE,
  DEFAULT_STEPS,
  DEFAULT_SYNTH_ARP,
  DEFAULT_SYNTH_OCTAVE,
  DEFAULT_VIBRATO_DEPTH,
  DEFAULT_VIBRATO_RATE,
  type DelaySteps,
  type DrumMix,
  type DrumSample,
  type DrumSound,
  type EchoSteps,
  emptyDrumHumanize,
  emptyDrumMix,
  emptyDrumProbability,
  emptyDrumRatchet,
  emptyDrumSamples,
  emptyLineHumanize,
  emptyLineNoteLength,
  emptyLineProbability,
  emptyLineRatchet,
  emptyPattern,
  LFO_SYNC_OPTIONS,
  LFO_TARGETS,
  type LfoSync,
  type LfoTarget,
  MAX_CHORUS_RATE,
  MAX_DRUM_DECAY,
  MAX_DRUM_TUNE,
  MAX_ECHO_FEEDBACK,
  MAX_LFO_RATE,
  MAX_PHASER_RATE,
  MAX_RATCHET,
  MAX_REVERB_SIZE,
  MAX_SONG_REPEATS,
  MAX_SONG_SECTIONS,
  MAX_SYNTH_OCTAVE,
  MAX_VIBRATO_RATE,
  MIN_CHORUS_RATE,
  MIN_DRUM_DECAY,
  MIN_DRUM_TUNE,
  MIN_ECHO_FEEDBACK,
  MIN_LFO_RATE,
  MIN_PHASER_RATE,
  MIN_RATCHET,
  MIN_REVERB_SIZE,
  MIN_SYNTH_OCTAVE,
  MIN_VIBRATO_RATE,
  normalizeChain,
  normalizeNoteLength,
  normalizeVelocityLevel,
  type Pattern,
  SLOT_IDS,
  type SlotId,
  type SongSection,
  STEP_COUNTS,
  type StepCount,
  SYNTH_ARP_MODES,
  SYNTH_FILTER_TYPES,
  SYNTH_PITCHES,
  type SynthArp,
  type SynthChord,
  type SynthFilterType,
  VOICES,
  type Voice,
} from './pattern';
import {
  clamp,
  DEFAULT_BPM,
  DEFAULT_SWING,
  MAX_BPM,
  MAX_SWING,
  MIN_BPM,
  MIN_SWING,
} from './scheduler';
import {
  MASTER_DEFAULT_VOLUME,
  SYNTH_DEFAULT_ATTACK,
  SYNTH_DEFAULT_DECAY,
  SYNTH_DEFAULT_RESONANCE,
  SYNTH_MAX_ATTACK,
  SYNTH_MAX_CUTOFF,
  SYNTH_MAX_DECAY,
  SYNTH_MAX_RESONANCE,
  SYNTH_MIN_ATTACK,
  SYNTH_MIN_CUTOFF,
  SYNTH_MIN_DECAY,
  SYNTH_MIN_RESONANCE,
  type SynthWaveform,
} from './voices';

export const STORAGE_KEY = 'drum-machine/session';
export const STORAGE_VERSION = 20;
const SUPPORTED_VERSIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const WAVEFORMS: readonly SynthWaveform[] = ['sine', 'triangle', 'sawtooth', 'square'];

export interface SavedSession {
  steps: StepCount;
  bpm: number;
  swing: number;
  volume: number;
  activeLine: number;
  pattern: Pattern;
  otherPattern: Pattern;
  activeSlot: SlotId;
  chain: string;
  echoMix: number;
  echoFeedback: number;
  echoSteps: EchoSteps;
  reverbMix: number;
  reverbSize: number;
  chorusMix: number;
  chorusRate: number;
  chorusDepth: number;
  phaserMix: number;
  phaserRate: number;
  phaserDepth: number;
  slots: Record<SlotId, Pattern>;
  slotSteps: Record<SlotId, StepCount>;
  slotBpm: Record<SlotId, number>;
  song: SongSection[];
}

export function defaultSession(): SavedSession {
  const pattern = emptyPattern(DEFAULT_STEPS);
  const otherPattern = emptyPattern(DEFAULT_STEPS);
  return {
    steps: DEFAULT_STEPS,
    bpm: DEFAULT_BPM,
    swing: DEFAULT_SWING,
    volume: MASTER_DEFAULT_VOLUME,
    activeLine: 0,
    pattern,
    otherPattern,
    activeSlot: 'a',
    chain: '',
    echoMix: DEFAULT_ECHO_MIX,
    echoFeedback: DEFAULT_ECHO_FEEDBACK,
    echoSteps: DEFAULT_ECHO_STEPS,
    reverbMix: DEFAULT_REVERB_MIX,
    reverbSize: DEFAULT_REVERB_SIZE,
    chorusMix: DEFAULT_CHORUS_MIX,
    chorusRate: DEFAULT_CHORUS_RATE,
    chorusDepth: DEFAULT_CHORUS_DEPTH,
    phaserMix: DEFAULT_PHASER_MIX,
    phaserRate: DEFAULT_PHASER_RATE,
    phaserDepth: DEFAULT_PHASER_DEPTH,
    slots: {
      a: pattern,
      b: otherPattern,
      c: emptyPattern(DEFAULT_STEPS),
      d: emptyPattern(DEFAULT_STEPS),
    },
    slotSteps: { a: DEFAULT_STEPS, b: DEFAULT_STEPS, c: DEFAULT_STEPS, d: DEFAULT_STEPS },
    slotBpm: { a: DEFAULT_BPM, b: DEFAULT_BPM, c: DEFAULT_BPM, d: DEFAULT_BPM },
    song: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBooleanRow(value: unknown, length: number): value is boolean[] {
  return (
    Array.isArray(value) &&
    value.length === length &&
    value.every((entry) => typeof entry === 'boolean')
  );
}

function isVelocityRow(value: unknown, length: number): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === length &&
    value.every(
      (entry) => typeof entry === 'number' && Number.isInteger(entry) && entry >= 0 && entry <= 2,
    )
  );
}

function isStepCount(value: unknown): value is StepCount {
  return typeof value === 'number' && (STEP_COUNTS as readonly number[]).includes(value);
}

function isWaveform(value: unknown): value is SynthWaveform {
  return typeof value === 'string' && (WAVEFORMS as readonly string[]).includes(value);
}

function parseNumberRow(
  raw: unknown,
  steps: number,
  min: number,
  max: number,
  fallback: number,
  integer = false,
): number[] | null {
  if (raw === undefined) {
    return Array<number>(steps).fill(fallback);
  }
  if (!Array.isArray(raw)) {
    return null;
  }
  const result = Array<number>(steps).fill(fallback);
  for (let i = 0; i < steps; i++) {
    const value = raw[i];
    if (value === undefined) {
      continue;
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return null;
    }
    const clamped = Math.min(max, Math.max(min, value));
    result[i] = integer ? Math.round(clamped) : clamped;
  }
  return result;
}

function parseNoteLengthRow(raw: unknown, steps: number): number[] | null {
  if (raw === undefined) {
    return Array<number>(steps).fill(DEFAULT_NOTE_LENGTH);
  }
  if (!Array.isArray(raw)) {
    return null;
  }
  const result = Array<number>(steps).fill(DEFAULT_NOTE_LENGTH);
  for (let i = 0; i < steps; i++) {
    const value = raw[i];
    if (value === undefined) {
      continue;
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return null;
    }
    result[i] = normalizeNoteLength(value);
  }
  return result;
}

function parsePattern(raw: unknown, steps: StepCount): Pattern | null {
  if (!isRecord(raw) || !isRecord(raw.drums)) {
    return null;
  }
  const drumsRaw = raw.drums;
  const drums = {} as Record<Voice, boolean[]>;
  for (const voice of VOICES) {
    const row = drumsRaw[voice];
    if (row === undefined) {
      drums[voice] = Array<boolean>(steps).fill(false);
      continue;
    }
    if (!isBooleanRow(row, steps)) {
      return null;
    }
    drums[voice] = [...row];
  }
  const drumVelocity = {} as Record<Voice, number[]>;
  const drumVelocityRaw = raw.drumVelocity;
  if (drumVelocityRaw !== undefined && !isRecord(drumVelocityRaw)) {
    return null;
  }
  for (const voice of VOICES) {
    const row = drumVelocityRaw && isRecord(drumVelocityRaw) ? drumVelocityRaw[voice] : undefined;
    if (row === undefined) {
      drumVelocity[voice] = Array<number>(steps).fill(0);
      continue;
    }
    if (!isVelocityRow(row, steps)) {
      return null;
    }
    drumVelocity[voice] = row.map((entry) => normalizeVelocityLevel(entry));
  }
  const drumMix = emptyDrumMix();
  const drumMixRaw = raw.drumMix;
  if (drumMixRaw !== undefined && !isRecord(drumMixRaw)) {
    return null;
  }
  for (const voice of VOICES) {
    const mixRaw = drumMixRaw && isRecord(drumMixRaw) ? drumMixRaw[voice] : undefined;
    if (mixRaw === undefined) {
      continue;
    }
    if (!isRecord(mixRaw)) {
      return null;
    }
    let muted = false;
    if (mixRaw.muted !== undefined) {
      if (typeof mixRaw.muted !== 'boolean') {
        return null;
      }
      muted = mixRaw.muted;
    }
    let solo = false;
    if (mixRaw.solo !== undefined) {
      if (typeof mixRaw.solo !== 'boolean') {
        return null;
      }
      solo = mixRaw.solo;
    }
    let volume = 1;
    if (mixRaw.volume !== undefined) {
      if (typeof mixRaw.volume !== 'number' || !Number.isFinite(mixRaw.volume)) {
        return null;
      }
      volume = clamp(mixRaw.volume, 0, 1);
    }
    let pan = 0;
    if (mixRaw.pan !== undefined) {
      if (typeof mixRaw.pan !== 'number' || !Number.isFinite(mixRaw.pan)) {
        return null;
      }
      pan = clamp(mixRaw.pan, -1, 1);
    }
    let reverbSend = 0;
    if (mixRaw.reverbSend !== undefined) {
      if (typeof mixRaw.reverbSend !== 'number' || !Number.isFinite(mixRaw.reverbSend)) {
        return null;
      }
      reverbSend = clamp(mixRaw.reverbSend, 0, 1);
    }
    const mix: DrumMix = { muted, solo, volume, pan, reverbSend };
    drumMix[voice] = mix;
  }
  const drumSound: Record<Voice, DrumSound> = {
    kick: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    snare: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    clap: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    closedHat: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    openHat: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    tom: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    rim: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
    cowbell: { tune: 0, decay: DEFAULT_DRUM_DECAY, tone: DEFAULT_DRUM_TONE },
  };
  const drumSoundRaw = raw.drumSound;
  if (drumSoundRaw !== undefined && !isRecord(drumSoundRaw)) {
    return null;
  }
  for (const voice of VOICES) {
    const soundRaw = drumSoundRaw && isRecord(drumSoundRaw) ? drumSoundRaw[voice] : undefined;
    if (soundRaw === undefined) {
      continue;
    }
    if (!isRecord(soundRaw)) {
      return null;
    }
    let tune = 0;
    if (soundRaw.tune !== undefined) {
      if (typeof soundRaw.tune !== 'number' || !Number.isFinite(soundRaw.tune)) {
        return null;
      }
      tune = clamp(soundRaw.tune, MIN_DRUM_TUNE, MAX_DRUM_TUNE);
    }
    let decay = DEFAULT_DRUM_DECAY;
    if (soundRaw.decay !== undefined) {
      if (typeof soundRaw.decay !== 'number' || !Number.isFinite(soundRaw.decay)) {
        return null;
      }
      decay = clamp(soundRaw.decay, MIN_DRUM_DECAY, MAX_DRUM_DECAY);
    }
    let tone = DEFAULT_DRUM_TONE;
    if (soundRaw.tone !== undefined) {
      if (typeof soundRaw.tone !== 'number' || !Number.isFinite(soundRaw.tone)) {
        return null;
      }
      tone = clamp(soundRaw.tone, 0, 1);
    }
    drumSound[voice] = { tune, decay, tone };
  }
  const drumProbability = emptyDrumProbability(steps);
  const drumRatchet = emptyDrumRatchet(steps);
  const drumHumanize = emptyDrumHumanize(steps);
  for (const voice of VOICES) {
    const prob = parseNumberRow(
      isRecord(raw.drumProbability) ? raw.drumProbability[voice] : undefined,
      steps,
      0,
      100,
      DEFAULT_PROBABILITY,
    );
    const rat = parseNumberRow(
      isRecord(raw.drumRatchet) ? raw.drumRatchet[voice] : undefined,
      steps,
      MIN_RATCHET,
      MAX_RATCHET,
      DEFAULT_RATCHET,
      true,
    );
    const hum = parseNumberRow(
      isRecord(raw.drumHumanize) ? raw.drumHumanize[voice] : undefined,
      steps,
      0,
      100,
      DEFAULT_HUMANIZE,
    );
    if (!prob || !rat || !hum) {
      return null;
    }
    drumProbability[voice] = prob;
    drumRatchet[voice] = rat;
    drumHumanize[voice] = hum;
  }
  const drumSamples = emptyDrumSamples();
  if (raw.drumSamples !== undefined) {
    if (!isRecord(raw.drumSamples)) {
      return null;
    }
    for (const voice of VOICES) {
      const sampleRaw = raw.drumSamples[voice];
      if (sampleRaw === undefined || sampleRaw === null) {
        continue;
      }
      if (!isRecord(sampleRaw)) {
        return null;
      }
      if (
        typeof sampleRaw.id !== 'string' ||
        typeof sampleRaw.name !== 'string' ||
        typeof sampleRaw.start !== 'number' ||
        typeof sampleRaw.end !== 'number' ||
        !Number.isFinite(sampleRaw.start) ||
        !Number.isFinite(sampleRaw.end)
      ) {
        return null;
      }
      const start = clamp(sampleRaw.start, 0, 1);
      const end = clamp(sampleRaw.end, 0, 1);
      if (end <= start) {
        return null;
      }
      const sample: DrumSample = { id: sampleRaw.id, name: sampleRaw.name, start, end };
      drumSamples[voice] = sample;
    }
  }
  if (!Array.isArray(raw.lines) || raw.lines.length === 0) {
    return null;
  }
  const lines: Pattern['lines'] = [];
  for (const lineRaw of raw.lines) {
    if (!isRecord(lineRaw) || !isWaveform(lineRaw.waveform)) {
      return null;
    }
    if (typeof lineRaw.cutoff !== 'number' || !Number.isFinite(lineRaw.cutoff)) {
      return null;
    }
    if (!Array.isArray(lineRaw.notes) || lineRaw.notes.length !== SYNTH_PITCHES.length) {
      return null;
    }
    const notes: boolean[][] = [];
    for (const noteRow of lineRaw.notes) {
      if (!isBooleanRow(noteRow, steps)) {
        return null;
      }
      notes.push([...noteRow]);
    }
    const velocity: number[][] = [];
    const velocityRaw = lineRaw.velocity;
    if (velocityRaw !== undefined) {
      if (!Array.isArray(velocityRaw) || velocityRaw.length !== SYNTH_PITCHES.length) {
        return null;
      }
    }
    for (let pitch = 0; pitch < SYNTH_PITCHES.length; pitch++) {
      const row = Array.isArray(velocityRaw) ? velocityRaw[pitch] : undefined;
      if (row === undefined) {
        velocity.push(Array<number>(steps).fill(0));
        continue;
      }
      if (!isVelocityRow(row, steps)) {
        return null;
      }
      velocity.push(row.map((entry) => normalizeVelocityLevel(entry)));
    }
    let octave = DEFAULT_SYNTH_OCTAVE;
    if (lineRaw.octave !== undefined) {
      if (typeof lineRaw.octave !== 'number' || !Number.isFinite(lineRaw.octave)) {
        return null;
      }
      octave = clamp(Math.round(lineRaw.octave), MIN_SYNTH_OCTAVE, MAX_SYNTH_OCTAVE);
    }
    let decay = SYNTH_DEFAULT_DECAY;
    if (lineRaw.decay !== undefined) {
      if (typeof lineRaw.decay !== 'number' || !Number.isFinite(lineRaw.decay)) {
        return null;
      }
      decay = clamp(lineRaw.decay, SYNTH_MIN_DECAY, SYNTH_MAX_DECAY);
    }
    let attack = SYNTH_DEFAULT_ATTACK;
    if (lineRaw.attack !== undefined) {
      if (typeof lineRaw.attack !== 'number' || !Number.isFinite(lineRaw.attack)) {
        return null;
      }
      attack = clamp(lineRaw.attack, SYNTH_MIN_ATTACK, SYNTH_MAX_ATTACK);
    }
    let resonance = SYNTH_DEFAULT_RESONANCE;
    if (lineRaw.resonance !== undefined) {
      if (typeof lineRaw.resonance !== 'number' || !Number.isFinite(lineRaw.resonance)) {
        return null;
      }
      resonance = clamp(lineRaw.resonance, SYNTH_MIN_RESONANCE, SYNTH_MAX_RESONANCE);
    }
    let level = 1;
    if (lineRaw.level !== undefined) {
      if (typeof lineRaw.level !== 'number' || !Number.isFinite(lineRaw.level)) {
        return null;
      }
      level = clamp(lineRaw.level, 0, 1);
    }
    let transpose = 0;
    if (lineRaw.transpose !== undefined) {
      if (typeof lineRaw.transpose !== 'number' || !Number.isFinite(lineRaw.transpose)) {
        return null;
      }
      transpose = clamp(Math.round(lineRaw.transpose), -12, 12);
    }
    let arp: SynthArp = DEFAULT_SYNTH_ARP;
    if (lineRaw.arp !== undefined) {
      if (
        typeof lineRaw.arp !== 'string' ||
        !(SYNTH_ARP_MODES as readonly string[]).includes(lineRaw.arp)
      ) {
        return null;
      }
      arp = lineRaw.arp as SynthArp;
    }
    let chord: SynthChord = 'off';
    if (lineRaw.chord !== undefined) {
      if (typeof lineRaw.chord !== 'string' || !(CHORD_TYPES as string[]).includes(lineRaw.chord)) {
        return null;
      }
      chord = lineRaw.chord as SynthChord;
    }
    let filterType: SynthFilterType = DEFAULT_FILTER_TYPE;
    if (lineRaw.filterType !== undefined) {
      if (
        typeof lineRaw.filterType !== 'string' ||
        !(SYNTH_FILTER_TYPES as string[]).includes(lineRaw.filterType)
      ) {
        return null;
      }
      filterType = lineRaw.filterType as SynthFilterType;
    }
    let lfoTarget: LfoTarget = DEFAULT_LFO_TARGET;
    if (lineRaw.lfoTarget !== undefined) {
      if (
        typeof lineRaw.lfoTarget !== 'string' ||
        !(LFO_TARGETS as string[]).includes(lineRaw.lfoTarget)
      ) {
        return null;
      }
      lfoTarget = lineRaw.lfoTarget as LfoTarget;
    }
    let lfoSync: LfoSync = 'off';
    if (lineRaw.lfoSync !== undefined) {
      if (
        typeof lineRaw.lfoSync !== 'string' ||
        !(LFO_SYNC_OPTIONS as string[]).includes(lineRaw.lfoSync)
      ) {
        return null;
      }
      lfoSync = lineRaw.lfoSync as LfoSync;
    }
    let lfoRate = DEFAULT_LFO_RATE;
    if (lineRaw.lfoRate !== undefined) {
      if (typeof lineRaw.lfoRate !== 'number' || !Number.isFinite(lineRaw.lfoRate)) {
        return null;
      }
      lfoRate = clamp(lineRaw.lfoRate, MIN_LFO_RATE, MAX_LFO_RATE);
    }
    let lfoDepth = DEFAULT_LFO_DEPTH;
    if (lineRaw.lfoDepth !== undefined) {
      if (typeof lineRaw.lfoDepth !== 'number' || !Number.isFinite(lineRaw.lfoDepth)) {
        return null;
      }
      lfoDepth = clamp(lineRaw.lfoDepth, 0, 1);
    }
    let delaySteps: DelaySteps = DEFAULT_DELAY_STEPS;
    if (lineRaw.delaySteps !== undefined) {
      if (
        typeof lineRaw.delaySteps !== 'number' ||
        !Number.isInteger(lineRaw.delaySteps) ||
        lineRaw.delaySteps < 0 ||
        lineRaw.delaySteps > 4
      ) {
        return null;
      }
      delaySteps = lineRaw.delaySteps as DelaySteps;
    }
    let delaySend = DEFAULT_DELAY_SEND;
    if (lineRaw.delaySend !== undefined) {
      if (typeof lineRaw.delaySend !== 'number' || !Number.isFinite(lineRaw.delaySend)) {
        return null;
      }
      delaySend = clamp(lineRaw.delaySend, 0, 1);
    }
    let vibratoDepth = DEFAULT_VIBRATO_DEPTH;
    if (lineRaw.vibratoDepth !== undefined) {
      if (typeof lineRaw.vibratoDepth !== 'number' || !Number.isFinite(lineRaw.vibratoDepth)) {
        return null;
      }
      vibratoDepth = clamp(lineRaw.vibratoDepth, 0, 1);
    }
    let vibratoRate = DEFAULT_VIBRATO_RATE;
    if (lineRaw.vibratoRate !== undefined) {
      if (typeof lineRaw.vibratoRate !== 'number' || !Number.isFinite(lineRaw.vibratoRate)) {
        return null;
      }
      vibratoRate = clamp(lineRaw.vibratoRate, MIN_VIBRATO_RATE, MAX_VIBRATO_RATE);
    }
    let filterEnv = DEFAULT_FILTER_ENV;
    if (lineRaw.filterEnv !== undefined) {
      if (typeof lineRaw.filterEnv !== 'number' || !Number.isFinite(lineRaw.filterEnv)) {
        return null;
      }
      filterEnv = clamp(lineRaw.filterEnv, 0, 1);
    }
    let muted = false;
    if (lineRaw.muted !== undefined) {
      if (typeof lineRaw.muted !== 'boolean') {
        return null;
      }
      muted = lineRaw.muted;
    }
    let solo = false;
    if (lineRaw.solo !== undefined) {
      if (typeof lineRaw.solo !== 'boolean') {
        return null;
      }
      solo = lineRaw.solo;
    }
    const probability = emptyLineProbability(steps);
    const ratchet = emptyLineRatchet(steps);
    const humanize = emptyLineHumanize(steps);
    const noteLength = emptyLineNoteLength(steps);
    for (let pitch = 0; pitch < SYNTH_PITCHES.length; pitch++) {
      const prob = parseNumberRow(
        Array.isArray(lineRaw.probability) ? lineRaw.probability[pitch] : undefined,
        steps,
        0,
        100,
        DEFAULT_PROBABILITY,
      );
      const rat = parseNumberRow(
        Array.isArray(lineRaw.ratchet) ? lineRaw.ratchet[pitch] : undefined,
        steps,
        MIN_RATCHET,
        MAX_RATCHET,
        DEFAULT_RATCHET,
        true,
      );
      const hum = parseNumberRow(
        Array.isArray(lineRaw.humanize) ? lineRaw.humanize[pitch] : undefined,
        steps,
        0,
        100,
        DEFAULT_HUMANIZE,
      );
      const len = parseNoteLengthRow(
        Array.isArray(lineRaw.noteLength) ? lineRaw.noteLength[pitch] : undefined,
        steps,
      );
      if (!prob || !rat || !hum || !len) {
        return null;
      }
      probability[pitch] = prob;
      ratchet[pitch] = rat;
      humanize[pitch] = hum;
      noteLength[pitch] = len;
    }
    lines.push({
      waveform: lineRaw.waveform,
      cutoff: clamp(lineRaw.cutoff, SYNTH_MIN_CUTOFF, SYNTH_MAX_CUTOFF),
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
      lfoSync,
      lfoRate,
      lfoDepth,
      vibratoDepth,
      vibratoRate,
      filterEnv,
      muted,
      solo,
      notes,
      velocity,
      probability,
      ratchet,
      humanize,
      noteLength,
    });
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

export function parseSession(data: unknown): SavedSession | null {
  if (
    !isRecord(data) ||
    typeof data.version !== 'number' ||
    !SUPPORTED_VERSIONS.includes(data.version)
  ) {
    return null;
  }
  if (!isStepCount(data.steps)) {
    return null;
  }
  const steps = data.steps;
  if (typeof data.bpm !== 'number' || !Number.isFinite(data.bpm)) {
    return null;
  }
  if (typeof data.swing !== 'number' || !Number.isFinite(data.swing)) {
    return null;
  }
  let volume = MASTER_DEFAULT_VOLUME;
  if (data.volume !== undefined) {
    if (typeof data.volume !== 'number' || !Number.isFinite(data.volume)) {
      return null;
    }
    volume = clamp(data.volume, 0, 1);
  }
  const pattern = parsePattern(data.pattern, steps);
  if (!pattern) {
    return null;
  }
  let otherPattern: Pattern;
  if (data.otherPattern === undefined) {
    otherPattern = emptyPattern(steps);
  } else {
    const parsedOther = parsePattern(data.otherPattern, steps);
    if (!parsedOther) {
      return null;
    }
    otherPattern = parsedOther;
  }
  let activeSlot: SlotId = 'a';
  if (data.activeSlot !== undefined) {
    if (data.activeSlot !== 'a' && data.activeSlot !== 'b') {
      return null;
    }
    activeSlot = data.activeSlot;
  }
  let chain = '';
  if (data.chain !== undefined) {
    if (typeof data.chain !== 'string') {
      return null;
    }
    chain = normalizeChain(data.chain);
  }
  let echoMix = DEFAULT_ECHO_MIX;
  if (data.echoMix !== undefined) {
    if (typeof data.echoMix !== 'number' || !Number.isFinite(data.echoMix)) {
      return null;
    }
    echoMix = clamp(data.echoMix, 0, 1);
  }
  let echoFeedback = DEFAULT_ECHO_FEEDBACK;
  if (data.echoFeedback !== undefined) {
    if (typeof data.echoFeedback !== 'number' || !Number.isFinite(data.echoFeedback)) {
      return null;
    }
    echoFeedback = clamp(data.echoFeedback, MIN_ECHO_FEEDBACK, MAX_ECHO_FEEDBACK);
  }
  let echoSteps: EchoSteps = DEFAULT_ECHO_STEPS;
  if (data.echoSteps !== undefined) {
    if (typeof data.echoSteps !== 'number' || !Number.isFinite(data.echoSteps)) {
      return null;
    }
    const rounded = clamp(Math.round(data.echoSteps), 1, 4);
    echoSteps = rounded as EchoSteps;
  }
  let reverbMix = DEFAULT_REVERB_MIX;
  if (data.reverbMix !== undefined) {
    if (typeof data.reverbMix !== 'number' || !Number.isFinite(data.reverbMix)) {
      return null;
    }
    reverbMix = clamp(data.reverbMix, 0, 1);
  }
  let reverbSize = DEFAULT_REVERB_SIZE;
  if (data.reverbSize !== undefined) {
    if (typeof data.reverbSize !== 'number' || !Number.isFinite(data.reverbSize)) {
      return null;
    }
    reverbSize = clamp(data.reverbSize, MIN_REVERB_SIZE, MAX_REVERB_SIZE);
  }
  const slotSteps = {} as Record<SlotId, StepCount>;
  const slotStepsRaw = data.slotSteps;
  if (slotStepsRaw !== undefined && !isRecord(slotStepsRaw)) {
    return null;
  }
  for (const slot of SLOT_IDS) {
    const rawStep = slotStepsRaw && isRecord(slotStepsRaw) ? slotStepsRaw[slot] : undefined;
    if (rawStep === undefined) {
      slotSteps[slot] = steps;
    } else if (isStepCount(rawStep)) {
      slotSteps[slot] = rawStep;
    } else {
      return null;
    }
  }
  const slotBpm = {} as Record<SlotId, number>;
  const slotBpmRaw = data.slotBpm;
  if (slotBpmRaw !== undefined && !isRecord(slotBpmRaw)) {
    return null;
  }
  for (const slot of SLOT_IDS) {
    const rawBpm = slotBpmRaw && isRecord(slotBpmRaw) ? slotBpmRaw[slot] : undefined;
    if (rawBpm === undefined) {
      slotBpm[slot] = clamp(data.bpm, MIN_BPM, MAX_BPM);
    } else if (typeof rawBpm === 'number' && Number.isFinite(rawBpm)) {
      slotBpm[slot] = clamp(rawBpm, MIN_BPM, MAX_BPM);
    } else {
      return null;
    }
  }
  const slots = {} as Record<SlotId, Pattern>;
  if (data.slots !== undefined) {
    if (!isRecord(data.slots)) {
      return null;
    }
    for (const slot of SLOT_IDS) {
      const rawSlot = data.slots[slot];
      if (rawSlot === undefined) {
        slots[slot] = emptyPattern(slotSteps[slot]);
        continue;
      }
      const parsedSlot = parsePattern(rawSlot, slotSteps[slot]);
      if (!parsedSlot) {
        return null;
      }
      slots[slot] = parsedSlot;
    }
  } else {
    for (const slot of SLOT_IDS) {
      if (slot === 'a') {
        slots[slot] = activeSlot === 'a' ? pattern : otherPattern;
      } else if (slot === 'b') {
        slots[slot] = activeSlot === 'b' ? pattern : otherPattern;
      } else {
        slots[slot] = emptyPattern(slotSteps[slot]);
      }
    }
  }
  const song: SongSection[] = [];
  if (data.song !== undefined) {
    if (!Array.isArray(data.song) || data.song.length > MAX_SONG_SECTIONS) {
      return null;
    }
    for (const rawSection of data.song) {
      if (!isRecord(rawSection)) {
        return null;
      }
      const rawSlot = rawSection.slot;
      const rawRepeats = rawSection.repeats;
      if (
        typeof rawSlot !== 'string' ||
        !(SLOT_IDS as readonly string[]).includes(rawSlot) ||
        typeof rawRepeats !== 'number' ||
        !Number.isInteger(rawRepeats) ||
        rawRepeats < 1 ||
        rawRepeats > MAX_SONG_REPEATS
      ) {
        return null;
      }
      song.push({ slot: rawSlot as SlotId, repeats: rawRepeats });
    }
  }
  let chorusMix = DEFAULT_CHORUS_MIX;
  let chorusRate = DEFAULT_CHORUS_RATE;
  let chorusDepth = DEFAULT_CHORUS_DEPTH;
  let phaserMix = DEFAULT_PHASER_MIX;
  let phaserRate = DEFAULT_PHASER_RATE;
  let phaserDepth = DEFAULT_PHASER_DEPTH;
  for (const [key, min, max] of [
    ['chorusMix', 0, 1],
    ['chorusRate', MIN_CHORUS_RATE, MAX_CHORUS_RATE],
    ['chorusDepth', 0, 1],
    ['phaserMix', 0, 1],
    ['phaserRate', MIN_PHASER_RATE, MAX_PHASER_RATE],
    ['phaserDepth', 0, 1],
  ] as [string, number, number][]) {
    const raw = data[key];
    if (raw === undefined) {
      continue;
    }
    if (typeof raw !== 'number' || !Number.isFinite(raw)) {
      return null;
    }
    const value = clamp(raw, min, max);
    if (key === 'chorusMix') chorusMix = value;
    else if (key === 'chorusRate') chorusRate = value;
    else if (key === 'chorusDepth') chorusDepth = value;
    else if (key === 'phaserMix') phaserMix = value;
    else if (key === 'phaserRate') phaserRate = value;
    else phaserDepth = value;
  }
  const activePattern = slots[activeSlot] ?? pattern;
  const activeRaw = data.activeLine;
  const activeLine =
    typeof activeRaw === 'number' &&
    Number.isInteger(activeRaw) &&
    activeRaw >= 0 &&
    activeRaw < activePattern.lines.length
      ? activeRaw
      : 0;

  return {
    steps,
    bpm: clamp(data.bpm, MIN_BPM, MAX_BPM),
    swing: clamp(data.swing, MIN_SWING, MAX_SWING),
    volume,
    activeLine,
    pattern: activePattern,
    otherPattern: slots[activeSlot === 'a' ? 'b' : 'a'],
    activeSlot,
    chain,
    echoMix,
    echoFeedback,
    echoSteps,
    reverbMix,
    reverbSize,
    chorusMix,
    chorusRate,
    chorusDepth,
    phaserMix,
    phaserRate,
    phaserDepth,
    slots,
    slotSteps,
    slotBpm,
    song,
  };
}

export function loadSession(): SavedSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return null;
    }
    return parseSession(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveSession(session: SavedSession): void {
  try {
    localStorage.setItem(STORAGE_KEY, serializeSession(session));
  } catch {
    // Storage may be unavailable or full; persistence is best-effort.
  }
}

export function serializeSession(session: SavedSession): string {
  return JSON.stringify({ version: STORAGE_VERSION, ...session });
}
