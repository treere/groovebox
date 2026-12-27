import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import {
  CHORD_TYPES,
  DEFAULT_NOTE_LENGTH,
  LFO_SYNC_OPTIONS,
  type LfoSync,
  normalizeNoteLength,
  type Pattern,
  SLOT_IDS,
  type SlotId,
  type StepCount,
  SYNTH_PITCHES,
  type SynthChord,
  VOICES,
  type Voice,
} from './pattern';
import { parseSession, type SavedSession } from './storage';

export const SHARE_HASH_PREFIX = '#p=';
export const COMPRESSED_SHARE_HASH_PREFIX = '#z=';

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

function toDigits(row: number[]): string {
  return row.map((entry) => String(Math.min(2, Math.max(0, entry)))).join('');
}

function rowFromDigits(value: unknown, length: number): number[] | null {
  if (typeof value !== 'string' || value.length !== length) {
    return null;
  }
  const row: number[] = [];
  for (let i = 0; i < length; i++) {
    const char = value[i];
    if (char === '0' || char === '1' || char === '2') {
      row.push(Number(char));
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

function decodeNumberRow(
  raw: unknown,
  steps: number,
  min: number,
  max: number,
  fallback: number,
  integer = false,
): number[] {
  const result = Array<number>(steps).fill(fallback);
  if (!Array.isArray(raw)) {
    return result;
  }
  for (let i = 0; i < steps; i++) {
    const value = raw[i];
    if (typeof value === 'number' && Number.isFinite(value)) {
      const clamped = Math.min(max, Math.max(min, value));
      result[i] = integer ? Math.round(clamped) : clamped;
    }
  }
  return result;
}

function decodeNoteLengthRow(raw: unknown, steps: number): number[] {
  const result = Array<number>(steps).fill(DEFAULT_NOTE_LENGTH);
  if (!Array.isArray(raw)) {
    return result;
  }
  for (let i = 0; i < steps; i++) {
    const value = raw[i];
    if (typeof value === 'number' && Number.isFinite(value)) {
      result[i] = normalizeNoteLength(value);
    }
  }
  return result;
}

function encodePattern(pattern: Pattern): Record<string, unknown> {
  const drums: Record<Voice, string> = {
    kick: toBits(pattern.drums.kick),
    snare: toBits(pattern.drums.snare),
    clap: toBits(pattern.drums.clap),
    closedHat: toBits(pattern.drums.closedHat),
    openHat: toBits(pattern.drums.openHat),
    tom: toBits(pattern.drums.tom),
    rim: toBits(pattern.drums.rim),
    cowbell: toBits(pattern.drums.cowbell),
  };
  const drumVelocity: Record<Voice, string> = {
    kick: toDigits(pattern.drumVelocity.kick),
    snare: toDigits(pattern.drumVelocity.snare),
    clap: toDigits(pattern.drumVelocity.clap),
    closedHat: toDigits(pattern.drumVelocity.closedHat),
    openHat: toDigits(pattern.drumVelocity.openHat),
    tom: toDigits(pattern.drumVelocity.tom),
    rim: toDigits(pattern.drumVelocity.rim),
    cowbell: toDigits(pattern.drumVelocity.cowbell),
  };
  const drumMix: Record<Voice, { m: number; s: number; v: number; p: number; r: number }> = {
    kick: {
      m: pattern.drumMix.kick.muted ? 1 : 0,
      s: pattern.drumMix.kick.solo ? 1 : 0,
      v: Math.round(pattern.drumMix.kick.volume * 100),
      p: Math.round(pattern.drumMix.kick.pan * 100),
      r: Math.round((pattern.drumMix.kick.reverbSend ?? 0) * 100),
    },
    snare: {
      m: pattern.drumMix.snare.muted ? 1 : 0,
      s: pattern.drumMix.snare.solo ? 1 : 0,
      v: Math.round(pattern.drumMix.snare.volume * 100),
      p: Math.round(pattern.drumMix.snare.pan * 100),
      r: Math.round((pattern.drumMix.snare.reverbSend ?? 0) * 100),
    },
    clap: {
      m: pattern.drumMix.clap.muted ? 1 : 0,
      s: pattern.drumMix.clap.solo ? 1 : 0,
      v: Math.round(pattern.drumMix.clap.volume * 100),
      p: Math.round(pattern.drumMix.clap.pan * 100),
      r: Math.round((pattern.drumMix.clap.reverbSend ?? 0) * 100),
    },
    closedHat: {
      m: pattern.drumMix.closedHat.muted ? 1 : 0,
      s: pattern.drumMix.closedHat.solo ? 1 : 0,
      v: Math.round(pattern.drumMix.closedHat.volume * 100),
      p: Math.round(pattern.drumMix.closedHat.pan * 100),
      r: Math.round((pattern.drumMix.closedHat.reverbSend ?? 0) * 100),
    },
    openHat: {
      m: pattern.drumMix.openHat.muted ? 1 : 0,
      s: pattern.drumMix.openHat.solo ? 1 : 0,
      v: Math.round(pattern.drumMix.openHat.volume * 100),
      p: Math.round(pattern.drumMix.openHat.pan * 100),
      r: Math.round((pattern.drumMix.openHat.reverbSend ?? 0) * 100),
    },
    tom: {
      m: pattern.drumMix.tom.muted ? 1 : 0,
      s: pattern.drumMix.tom.solo ? 1 : 0,
      v: Math.round(pattern.drumMix.tom.volume * 100),
      p: Math.round(pattern.drumMix.tom.pan * 100),
      r: Math.round((pattern.drumMix.tom.reverbSend ?? 0) * 100),
    },
    rim: {
      m: pattern.drumMix.rim.muted ? 1 : 0,
      s: pattern.drumMix.rim.solo ? 1 : 0,
      v: Math.round(pattern.drumMix.rim.volume * 100),
      p: Math.round(pattern.drumMix.rim.pan * 100),
      r: Math.round((pattern.drumMix.rim.reverbSend ?? 0) * 100),
    },
    cowbell: {
      m: pattern.drumMix.cowbell.muted ? 1 : 0,
      s: pattern.drumMix.cowbell.solo ? 1 : 0,
      v: Math.round(pattern.drumMix.cowbell.volume * 100),
      p: Math.round(pattern.drumMix.cowbell.pan * 100),
      r: Math.round((pattern.drumMix.cowbell.reverbSend ?? 0) * 100),
    },
  };
  const out: Record<string, unknown> = { d: drums };
  const dvDefault = VOICES.every((voice) =>
    pattern.drumVelocity[voice].every((value) => value === 0),
  );
  if (!dvDefault) {
    out.dv = drumVelocity;
  }
  const dmDefault = VOICES.every((voice) => {
    const mix = pattern.drumMix[voice];
    return (
      !mix.muted && !mix.solo && mix.volume === 1 && mix.pan === 0 && (mix.reverbSend ?? 0) === 0
    );
  });
  if (!dmDefault) {
    out.dm = drumMix;
  }
  if (!VOICES.every((voice) => pattern.drumProbability[voice].every((value) => value === 100))) {
    out.dp = pattern.drumProbability;
  }
  if (!VOICES.every((voice) => pattern.drumRatchet[voice].every((value) => value === 1))) {
    out.dr = pattern.drumRatchet;
  }
  if (!VOICES.every((voice) => pattern.drumHumanize[voice].every((value) => value === 0))) {
    out.dh = pattern.drumHumanize;
  }
  const dsoDefault = VOICES.every((voice) => {
    const sound = pattern.drumSound?.[voice] ?? { tune: 0, decay: 1, tone: 0.5 };
    return sound.tune === 0 && sound.decay === 1 && sound.tone === 0.5;
  });
  if (!dsoDefault) {
    out.dso = Object.fromEntries(
      VOICES.map((voice) => {
        const sound = pattern.drumSound?.[voice] ?? { tune: 0, decay: 1, tone: 0.5 };
        return [voice, [sound.tune, sound.decay, Math.round(sound.tone * 100)]];
      }),
    );
  }
  out.l = pattern.lines.map((line) => {
    const lineOut: Record<string, unknown> = {
      w: line.waveform,
      c: line.cutoff,
      o: line.octave,
      t: line.transpose,
      d: line.decay,
      a: line.attack,
      r: line.resonance,
      v: line.level,
      p: line.arp,
      n: line.notes.map(toBits),
    };
    if (line.chord !== 'off') lineOut.chd = line.chord;
    if (line.filterType !== 'lowpass') lineOut.ft = line.filterType;
    if (line.delaySteps !== 0) lineOut.dt = line.delaySteps;
    if (line.lfoTarget !== 'off') lineOut.lft = line.lfoTarget;
    if (line.lfoSync && line.lfoSync !== 'off') lineOut.lfs = line.lfoSync;
    if (line.lfoRate !== 1) lineOut.lfr = line.lfoRate;
    if (line.lfoDepth !== 0) lineOut.lfd = line.lfoDepth;
    if (!line.probability.every((row) => row.every((value) => value === 100))) {
      lineOut.lp = line.probability;
    }
    if (!line.ratchet.every((row) => row.every((value) => value === 1))) {
      lineOut.lr = line.ratchet;
    }
    if (!line.humanize.every((row) => row.every((value) => value === 0))) {
      lineOut.lh = line.humanize;
    }
    if (line.noteLength && !line.noteLength.every((row) => row.every((value) => value === 1))) {
      lineOut.ln = line.noteLength;
    }
    if (line.delaySend !== 1) lineOut.ds = line.delaySend;
    if (line.vibratoDepth !== 0) lineOut.vd = line.vibratoDepth;
    if (line.vibratoRate !== 5.5) lineOut.vr = line.vibratoRate;
    if (line.filterEnv !== 0) lineOut.fe = line.filterEnv;
    if (line.muted) lineOut.m = 1;
    if (line.solo) lineOut.so = 1;
    if (!line.velocity.every((row) => row.every((value) => value === 0))) {
      lineOut.z = line.velocity.map(toDigits);
    }
    return lineOut;
  });
  return out;
}

function decodePattern(data: unknown, steps: StepCount): Record<string, unknown> | null {
  if (!isRecord(data) || !isRecord(data.d)) {
    return null;
  }
  const drumsRaw = data.d;
  const drums = {} as Record<Voice, boolean[]>;
  for (const voice of VOICES) {
    const value = drumsRaw[voice];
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
  const drumVelocityRaw = isRecord(data.dv) ? data.dv : null;
  if (data.dv !== undefined && !isRecord(data.dv)) {
    return null;
  }
  const drumVelocity = {} as Record<Voice, number[]>;
  for (const voice of VOICES) {
    const value = drumVelocityRaw ? drumVelocityRaw[voice] : undefined;
    if (value === undefined) {
      drumVelocity[voice] = Array<number>(steps).fill(0);
      continue;
    }
    const row = rowFromDigits(value, steps);
    if (!row) {
      return null;
    }
    drumVelocity[voice] = row;
  }
  const drumMix: Record<
    Voice,
    { muted: boolean; solo: boolean; volume: number; pan: number; reverbSend: number }
  > = {
    kick: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    snare: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    clap: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    closedHat: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    openHat: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    tom: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    rim: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
    cowbell: { muted: false, solo: false, volume: 1, pan: 0, reverbSend: 0 },
  };
  if (data.dm !== undefined) {
    if (!isRecord(data.dm)) {
      return null;
    }
    for (const voice of VOICES) {
      const rawMix = data.dm[voice];
      if (rawMix === undefined) {
        continue;
      }
      if (!isRecord(rawMix)) {
        return null;
      }
      if (rawMix.m !== 0 && rawMix.m !== 1) {
        return null;
      }
      if (rawMix.s !== 0 && rawMix.s !== 1) {
        return null;
      }
      if (typeof rawMix.v !== 'number' || !Number.isFinite(rawMix.v)) {
        return null;
      }
      drumMix[voice] = {
        muted: rawMix.m === 1,
        solo: rawMix.s === 1,
        volume: Math.min(1, Math.max(0, rawMix.v / 100)),
        pan:
          typeof rawMix.p === 'number' && Number.isFinite(rawMix.p)
            ? Math.min(1, Math.max(-1, rawMix.p / 100))
            : 0,
        reverbSend:
          typeof rawMix.r === 'number' && Number.isFinite(rawMix.r)
            ? Math.min(1, Math.max(0, rawMix.r / 100))
            : 0,
      };
    }
  }
  const drumSound: Record<Voice, { tune: number; decay: number; tone: number }> = {
    kick: { tune: 0, decay: 1, tone: 0.5 },
    snare: { tune: 0, decay: 1, tone: 0.5 },
    clap: { tune: 0, decay: 1, tone: 0.5 },
    closedHat: { tune: 0, decay: 1, tone: 0.5 },
    openHat: { tune: 0, decay: 1, tone: 0.5 },
    tom: { tune: 0, decay: 1, tone: 0.5 },
    rim: { tune: 0, decay: 1, tone: 0.5 },
    cowbell: { tune: 0, decay: 1, tone: 0.5 },
  };
  if (data.dso !== undefined) {
    if (!isRecord(data.dso)) {
      return null;
    }
    for (const voice of VOICES) {
      const rawSound = data.dso[voice];
      if (rawSound === undefined) {
        continue;
      }
      if (!Array.isArray(rawSound) || rawSound.length < 3) {
        return null;
      }
      const [tune, decay, tone] = rawSound;
      if (
        typeof tune !== 'number' ||
        typeof decay !== 'number' ||
        typeof tone !== 'number' ||
        !Number.isFinite(tune) ||
        !Number.isFinite(decay) ||
        !Number.isFinite(tone)
      ) {
        return null;
      }
      drumSound[voice] = {
        tune: Math.min(12, Math.max(-12, tune)),
        decay: Math.min(2.5, Math.max(0.25, decay)),
        tone: Math.min(1, Math.max(0, tone / 100)),
      };
    }
  }
  const drumProbability: Record<Voice, number[]> = {} as Record<Voice, number[]>;
  const drumRatchet: Record<Voice, number[]> = {} as Record<Voice, number[]>;
  const drumHumanize: Record<Voice, number[]> = {} as Record<Voice, number[]>;
  for (const voice of VOICES) {
    drumProbability[voice] = decodeNumberRow(
      isRecord(data.dp) ? data.dp[voice] : undefined,
      steps,
      0,
      100,
      100,
    );
    drumRatchet[voice] = decodeNumberRow(
      isRecord(data.dr) ? data.dr[voice] : undefined,
      steps,
      1,
      4,
      1,
      true,
    );
    drumHumanize[voice] = decodeNumberRow(
      isRecord(data.dh) ? data.dh[voice] : undefined,
      steps,
      0,
      100,
      0,
    );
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
    let velocity: number[][] | undefined;
    if (lineRaw.z !== undefined) {
      if (!Array.isArray(lineRaw.z) || lineRaw.z.length !== SYNTH_PITCHES.length) {
        return null;
      }
      velocity = [];
      for (const rowRaw of lineRaw.z) {
        const row = rowFromDigits(rowRaw, steps);
        if (!row) {
          return null;
        }
        velocity.push(row);
      }
    }
    if (lineRaw.m !== undefined && lineRaw.m !== 0 && lineRaw.m !== 1) {
      return null;
    }
    if (lineRaw.so !== undefined && lineRaw.so !== 0 && lineRaw.so !== 1) {
      return null;
    }
    const probability = SYNTH_PITCHES.map((_, pitch) =>
      decodeNumberRow(
        Array.isArray(lineRaw.lp) ? lineRaw.lp[pitch] : undefined,
        steps,
        0,
        100,
        100,
      ),
    );
    const ratchet = SYNTH_PITCHES.map((_, pitch) =>
      decodeNumberRow(
        Array.isArray(lineRaw.lr) ? lineRaw.lr[pitch] : undefined,
        steps,
        1,
        4,
        1,
        true,
      ),
    );
    const humanize = SYNTH_PITCHES.map((_, pitch) =>
      decodeNumberRow(Array.isArray(lineRaw.lh) ? lineRaw.lh[pitch] : undefined, steps, 0, 100, 0),
    );
    const noteLength = SYNTH_PITCHES.map((_, pitch) =>
      decodeNoteLengthRow(Array.isArray(lineRaw.ln) ? lineRaw.ln[pitch] : undefined, steps),
    );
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
      ...(lineRaw.chd !== undefined
        ? {
            chord: (CHORD_TYPES as string[]).includes(lineRaw.chd as string)
              ? (lineRaw.chd as SynthChord)
              : ('off' as SynthChord),
          }
        : {}),
      ...(lineRaw.ft !== undefined ? { filterType: lineRaw.ft } : {}),
      ...(lineRaw.dt !== undefined ? { delaySteps: lineRaw.dt } : {}),
      ...(lineRaw.lft !== undefined ? { lfoTarget: lineRaw.lft } : {}),
      ...(lineRaw.lfs !== undefined
        ? {
            lfoSync: (LFO_SYNC_OPTIONS as string[]).includes(lineRaw.lfs as string)
              ? (lineRaw.lfs as LfoSync)
              : ('off' as LfoSync),
          }
        : {}),
      ...(lineRaw.lfr !== undefined ? { lfoRate: lineRaw.lfr } : {}),
      ...(lineRaw.lfd !== undefined ? { lfoDepth: lineRaw.lfd } : {}),
      ...(lineRaw.ds !== undefined ? { delaySend: lineRaw.ds } : {}),
      ...(lineRaw.vd !== undefined ? { vibratoDepth: lineRaw.vd } : {}),
      ...(lineRaw.vr !== undefined ? { vibratoRate: lineRaw.vr } : {}),
      ...(lineRaw.fe !== undefined ? { filterEnv: lineRaw.fe } : {}),
      muted: lineRaw.m === 1,
      solo: lineRaw.so === 1,
      notes,
      ...(velocity ? { velocity } : {}),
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
    drumSamples: {
      kick: null,
      snare: null,
      clap: null,
      closedHat: null,
      openHat: null,
      tom: null,
      rim: null,
      cowbell: null,
    },
    lines,
  };
}

function patternHasContent(pattern: Pattern): boolean {
  return (
    VOICES.some((voice) => pattern.drums[voice].some(Boolean)) ||
    pattern.lines.some((line) => line.notes.some((row) => row.some(Boolean)))
  );
}

function encodeSessionPayload(session: SavedSession): string {
  const encodedSlots = Object.fromEntries(
    SLOT_IDS.filter((slot) => patternHasContent(session.slots[slot])).map((slot) => [
      slot,
      {
        p: encodePattern(session.slots[slot]),
        s: session.slotSteps[slot],
        b: session.slotBpm[slot],
      },
    ]),
  );
  const compact: Record<string, unknown> = {
    s: session.steps,
    b: session.bpm,
    w: session.swing,
    v: session.volume,
    a: session.activeLine,
    k: session.activeSlot,
    ch: session.chain,
    e: session.echoMix,
    f: session.echoFeedback,
    et: session.echoSteps,
    rm: session.reverbMix,
    rs: session.reverbSize,
    cm: session.chorusMix,
    cr: session.chorusRate,
    cd: session.chorusDepth,
    pm: session.phaserMix,
    pr: session.phaserRate,
    pd: session.phaserDepth,
    sg: session.song.map((section) => [section.slot, section.repeats]),
    sl: encodedSlots,
  };
  if (!(session.activeSlot in encodedSlots)) {
    compact.p = encodePattern(session.pattern);
  }
  if (patternHasContent(session.otherPattern)) {
    compact.q = encodePattern(session.otherPattern);
  }
  return JSON.stringify(compact);
}

export function encodeSession(session: SavedSession): string {
  return toBase64Url(encodeSessionPayload(session));
}

function decodeSessionData(data: unknown): SavedSession | null {
  if (!isRecord(data)) {
    return null;
  }
  const stepsValue = data.s;
  if (typeof stepsValue !== 'number' || !Number.isInteger(stepsValue) || stepsValue < 1) {
    return null;
  }
  const steps: StepCount = stepsValue as StepCount;
  const activeSlotValue =
    typeof data.a === 'string' && (SLOT_IDS as readonly string[]).includes(data.a) ? data.a : 'a';
  const activeSlotPattern =
    isRecord(data.sl) && isRecord(data.sl[activeSlotValue]) && isRecord(data.sl[activeSlotValue].p)
      ? data.sl[activeSlotValue].p
      : null;
  const pattern = isRecord(data.p)
    ? decodePattern(data.p, steps)
    : activeSlotPattern
      ? decodePattern(activeSlotPattern, steps)
      : decodePattern({ d: data.d, l: data.l }, steps);
  if (!pattern) {
    return null;
  }
  const otherPattern = isRecord(data.q) ? decodePattern(data.q, steps) : null;
  if (data.q !== undefined && !otherPattern) {
    return null;
  }
  const raw: Record<string, unknown> = {
    version: 20,
    steps,
    bpm: data.b,
    swing: data.w,
    volume: data.v,
    activeLine: data.a,
    pattern,
  };
  if (otherPattern) {
    raw.otherPattern = otherPattern;
  }
  if (isRecord(data.sl)) {
    const slots: Record<string, unknown> = {};
    const slotSteps: Record<string, unknown> = {};
    const slotBpm: Record<string, unknown> = {};
    for (const slot of SLOT_IDS) {
      const rawSlot = data.sl[slot];
      if (!isRecord(rawSlot)) {
        continue;
      }
      const slotStepsValue =
        typeof rawSlot.s === 'number' && [8, 16, 32].includes(rawSlot.s)
          ? (rawSlot.s as StepCount)
          : steps;
      const decoded = decodePattern(rawSlot.p, slotStepsValue);
      if (!decoded) {
        return null;
      }
      slots[slot] = decoded;
      slotSteps[slot] = rawSlot.s;
      slotBpm[slot] = rawSlot.b;
    }
    raw.slots = slots;
    raw.slotSteps = slotSteps;
    raw.slotBpm = slotBpm;
  }
  if (Array.isArray(data.sg)) {
    const song: { slot: SlotId; repeats: number }[] = [];
    for (const entry of data.sg) {
      if (!Array.isArray(entry) || entry.length < 2) {
        return null;
      }
      const [slotRaw, repeatsRaw] = entry;
      if (
        typeof slotRaw !== 'string' ||
        !(SLOT_IDS as readonly string[]).includes(slotRaw) ||
        typeof repeatsRaw !== 'number' ||
        !Number.isInteger(repeatsRaw) ||
        repeatsRaw < 1 ||
        repeatsRaw > 16
      ) {
        return null;
      }
      song.push({ slot: slotRaw as SlotId, repeats: repeatsRaw });
    }
    raw.song = song;
  }
  if (data.k !== undefined) {
    raw.activeSlot = data.k;
  }
  if (data.ch !== undefined) {
    raw.chain = data.ch;
  }
  if (data.e !== undefined) {
    raw.echoMix = data.e;
  }
  if (data.f !== undefined) {
    raw.echoFeedback = data.f;
  }
  if (data.et !== undefined) {
    raw.echoSteps = data.et;
  }
  if (data.rm !== undefined) {
    raw.reverbMix = data.rm;
  }
  if (data.rs !== undefined) {
    raw.reverbSize = data.rs;
  }
  if (data.cm !== undefined) raw.chorusMix = data.cm;
  if (data.cr !== undefined) raw.chorusRate = data.cr;
  if (data.cd !== undefined) raw.chorusDepth = data.cd;
  if (data.pm !== undefined) raw.phaserMix = data.pm;
  if (data.pr !== undefined) raw.phaserRate = data.pr;
  if (data.pd !== undefined) raw.phaserDepth = data.pd;
  return parseSession(raw);
}

export function buildShareUrl(baseUrl: string, session: SavedSession): string {
  const clean = baseUrl.split('#')[0] ?? baseUrl;
  return `${clean}${SHARE_HASH_PREFIX}${encodeSession(session)}`;
}

export function buildBestShareUrl(baseUrl: string, session: SavedSession): string {
  const normal = buildShareUrl(baseUrl, session);
  if (normal.length <= 2500) {
    return normal;
  }
  const compressed = buildCompressedShareUrl(baseUrl, session);
  return compressed.length < normal.length ? compressed : normal;
}

export function buildCompressedShareUrl(baseUrl: string, session: SavedSession): string {
  const clean = baseUrl.split('#')[0] ?? baseUrl;
  return `${clean}${COMPRESSED_SHARE_HASH_PREFIX}${compressToEncodedURIComponent(encodeSessionPayload(session))}`;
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
  return decodeSessionData(data);
}

export function decodeSessionCompressed(encoded: string): SavedSession | null {
  const raw = decompressFromEncodedURIComponent(encoded);
  if (!raw) {
    return null;
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  return decodeSessionData(data);
}

export function sessionFromHash(hash: string): SavedSession | null {
  if (hash.startsWith(COMPRESSED_SHARE_HASH_PREFIX)) {
    const encoded = hash.slice(COMPRESSED_SHARE_HASH_PREFIX.length);
    return encoded ? decodeSessionCompressed(encoded) : null;
  }
  if (!hash.startsWith(SHARE_HASH_PREFIX)) {
    return null;
  }
  const encoded = hash.slice(SHARE_HASH_PREFIX.length);
  if (!encoded) {
    return null;
  }
  return decodeSession(encoded);
}
