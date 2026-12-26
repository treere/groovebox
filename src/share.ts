import { type StepCount, SYNTH_PITCHES, VOICES, type Voice } from './pattern';
import { parseSession, type SavedSession } from './storage';

export const SHARE_HASH_PREFIX = '#p=';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toBits(row: boolean[]): string {
  return row.map((entry) => (entry ? '1' : '0')).join('');
}

function rowFromBits(value: unknown, length: number): boolean[] | null {
  if (typeof value !== 'string' || value.length !== length) {
    return null;
  }
  const row: boolean[] = [];
  for (let i = 0; i < length; i++) {
    const char = value[i];
    if (char === '1') {
      row.push(true);
    } else if (char === '0') {
      row.push(false);
    } else {
      return null;
    }
  }
  return row;
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): string | null {
  try {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function encodeSession(session: SavedSession): string {
  const drums: Record<Voice, string> = {
    kick: toBits(session.pattern.drums.kick),
    snare: toBits(session.pattern.drums.snare),
    clap: toBits(session.pattern.drums.clap),
    closedHat: toBits(session.pattern.drums.closedHat),
    openHat: toBits(session.pattern.drums.openHat),
    tom: toBits(session.pattern.drums.tom),
    rim: toBits(session.pattern.drums.rim),
    cowbell: toBits(session.pattern.drums.cowbell),
  };
  const compact = {
    s: session.steps,
    b: session.bpm,
    w: session.swing,
    v: session.volume,
    a: session.activeLine,
    d: drums,
    l: session.pattern.lines.map((line) => ({
      w: line.waveform,
      c: line.cutoff,
      o: line.octave,
      t: line.transpose,
      d: line.decay,
      a: line.attack,
      r: line.resonance,
      v: line.level,
      p: line.arp,
      m: line.muted ? 1 : 0,
      so: line.solo ? 1 : 0,
      n: line.notes.map(toBits),
    })),
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeSession(encoded: string): SavedSession | null {
  const json = fromBase64Url(encoded);
  if (json === null) {
    return null;
  }
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return null;
  }
  if (!isRecord(data)) {
    return null;
  }
  const stepsValue = data.s;
  if (typeof stepsValue !== 'number' || !Number.isInteger(stepsValue) || stepsValue < 1) {
    return null;
  }
  const steps: StepCount = stepsValue as StepCount;
  if (!isRecord(data.d)) {
    return null;
  }
  const drums = {} as Record<Voice, boolean[]>;
  for (const voice of VOICES) {
    const value = data.d[voice];
    if (value === undefined) {
      drums[voice] = Array<boolean>(steps).fill(false);
      continue;
    }
    const row = rowFromBits(value, steps);
    if (!row) {
      return null;
    }
    drums[voice] = row;
  }
  if (!Array.isArray(data.l) || data.l.length === 0) {
    return null;
  }
  const lines: Record<string, unknown>[] = [];
  for (const lineRaw of data.l) {
    if (!isRecord(lineRaw)) {
      return null;
    }
    if (!Array.isArray(lineRaw.n) || lineRaw.n.length !== SYNTH_PITCHES.length) {
      return null;
    }
    const notes: boolean[][] = [];
    for (const rowRaw of lineRaw.n) {
      const row = rowFromBits(rowRaw, steps);
      if (!row) {
        return null;
      }
      notes.push(row);
    }
    if (lineRaw.m !== 0 && lineRaw.m !== 1) {
      return null;
    }
    if (lineRaw.so !== 0 && lineRaw.so !== 1) {
      return null;
    }
    lines.push({
      waveform: lineRaw.w,
      cutoff: lineRaw.c,
      octave: lineRaw.o,
      transpose: lineRaw.t,
      decay: lineRaw.d,
      attack: lineRaw.a,
      resonance: lineRaw.r,
      level: lineRaw.v,
      arp: lineRaw.p,
      muted: lineRaw.m === 1,
      solo: lineRaw.so === 1,
      notes,
    });
  }
  const raw = {
    version: 7,
    steps,
    bpm: data.b,
    swing: data.w,
    volume: data.v,
    activeLine: data.a,
    pattern: { drums, lines },
  };
  return parseSession(raw);
}

export function buildShareUrl(baseUrl: string, session: SavedSession): string {
  const clean = baseUrl.split('#')[0] ?? baseUrl;
  return `${clean}${SHARE_HASH_PREFIX}${encodeSession(session)}`;
}

export function sessionFromHash(hash: string): SavedSession | null {
  if (!hash.startsWith(SHARE_HASH_PREFIX)) {
    return null;
  }
  const encoded = hash.slice(SHARE_HASH_PREFIX.length);
  if (!encoded) {
    return null;
  }
  return decodeSession(encoded);
}
