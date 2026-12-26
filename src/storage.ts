import {
  DEFAULT_STEPS,
  DEFAULT_SYNTH_OCTAVE,
  emptyPattern,
  MAX_SYNTH_OCTAVE,
  MIN_SYNTH_OCTAVE,
  type Pattern,
  STEP_COUNTS,
  type StepCount,
  SYNTH_PITCHES,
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
  SYNTH_DEFAULT_DECAY,
  SYNTH_MAX_CUTOFF,
  SYNTH_MAX_DECAY,
  SYNTH_MIN_CUTOFF,
  SYNTH_MIN_DECAY,
  type SynthWaveform,
} from './voices';

export const STORAGE_KEY = 'drum-machine/session';
export const STORAGE_VERSION = 5;
const SUPPORTED_VERSIONS = [1, 2, 3, 4, 5];
const WAVEFORMS: readonly SynthWaveform[] = ['sine', 'triangle', 'sawtooth', 'square'];

export interface SavedSession {
  steps: StepCount;
  bpm: number;
  swing: number;
  volume: number;
  activeLine: number;
  pattern: Pattern;
}

export function defaultSession(): SavedSession {
  return {
    steps: DEFAULT_STEPS,
    bpm: DEFAULT_BPM,
    swing: DEFAULT_SWING,
    volume: MASTER_DEFAULT_VOLUME,
    activeLine: 0,
    pattern: emptyPattern(DEFAULT_STEPS),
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

function isStepCount(value: unknown): value is StepCount {
  return typeof value === 'number' && (STEP_COUNTS as readonly number[]).includes(value);
}

function isWaveform(value: unknown): value is SynthWaveform {
  return typeof value === 'string' && (WAVEFORMS as readonly string[]).includes(value);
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
  if (!isRecord(data.pattern) || !isRecord(data.pattern.drums)) {
    return null;
  }
  const drumsRaw = data.pattern.drums;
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
  if (!Array.isArray(data.pattern.lines) || data.pattern.lines.length === 0) {
    return null;
  }
  const lines: Pattern['lines'] = [];
  for (const lineRaw of data.pattern.lines) {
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
    lines.push({
      waveform: lineRaw.waveform,
      cutoff: clamp(lineRaw.cutoff, SYNTH_MIN_CUTOFF, SYNTH_MAX_CUTOFF),
      octave,
      decay,
      muted,
      solo,
      notes,
    });
  }
  const activeRaw = data.activeLine;
  const activeLine =
    typeof activeRaw === 'number' &&
    Number.isInteger(activeRaw) &&
    activeRaw >= 0 &&
    activeRaw < lines.length
      ? activeRaw
      : 0;

  return {
    steps,
    bpm: clamp(data.bpm, MIN_BPM, MAX_BPM),
    swing: clamp(data.swing, MIN_SWING, MAX_SWING),
    volume,
    activeLine,
    pattern: { drums, lines },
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
