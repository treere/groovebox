import { describe, expect, it } from 'vitest';
import { noteOffTickOffset } from '../../src/midi';
import {
  clearNotes,
  clonePattern,
  createSynthLine,
  DEFAULT_NOTE_LENGTH,
  emptyPattern,
  NOTE_LENGTH_OPTIONS,
  normalizeNoteLength,
  type Pattern,
  resizePattern,
  type SynthLine,
  setSynthStep,
} from '../../src/pattern';
import { stepDuration } from '../../src/scheduler';
import { decodeSession, encodeSession } from '../../src/share';
import { defaultSession, parseSession, STORAGE_VERSION, serializeSession } from '../../src/storage';
import { noteGateSeconds, triggerLineStep } from '../../src/synth-playback';

class FakeParam {
  value = 0;
  setValueAtTime(value: number): this {
    this.value = value;
    return this;
  }
  linearRampToValueAtTime(value: number): this {
    this.value = value;
    return this;
  }
  exponentialRampToValueAtTime(value: number): this {
    this.value = value;
    return this;
  }
}

class FakeNode {
  connect(node: FakeNode): FakeNode {
    return node;
  }
}

class FakeGain extends FakeNode {
  gain = new FakeParam();
}

class FakeOsc extends FakeNode {
  type = 'sine';
  frequency = new FakeParam();
  detune = new FakeParam();
  stopTime: number | null = null;
  start(): void {}
  stop(time = 0): void {
    this.stopTime = time;
  }
}

class FakeFilter extends FakeNode {
  type = 'lowpass';
  frequency = new FakeParam();
  Q = new FakeParam();
}

class FakeContext {
  currentTime = 0;
  sampleRate = 8000;
  destination = new FakeNode();
  oscillators: FakeOsc[] = [];
  createGain(): FakeGain {
    return new FakeGain();
  }
  createOscillator(): FakeOsc {
    const osc = new FakeOsc();
    this.oscillators.push(osc);
    return osc;
  }
  createBiquadFilter(): FakeFilter {
    return new FakeFilter();
  }
}

function lineOf(pattern: Pattern, index = 0): SynthLine {
  const line = pattern.lines[index];
  if (!line) {
    throw new Error(`Missing synth line ${index}`);
  }
  return line;
}

function noteLengthRow(line: SynthLine, pitch: number): number[] {
  const row = line.noteLength[pitch];
  if (!row) {
    throw new Error(`Missing note length row ${pitch}`);
  }
  return row;
}

function triggerAtLength(length: number, stepSeconds = 0.1): FakeOsc {
  const ctx = new FakeContext();
  const line = createSynthLine(16);
  const notes = line.notes[0];
  const lengths = line.noteLength[0];
  if (!notes || !lengths) {
    throw new Error('Missing synth row');
  }
  notes[0] = true;
  lengths[0] = length;
  triggerLineStep(
    ctx as unknown as BaseAudioContext,
    new FakeGain() as unknown as AudioNode,
    line,
    0,
    0,
    stepSeconds,
  );
  const osc = ctx.oscillators[0];
  if (!osc) {
    throw new Error('No oscillator triggered');
  }
  return osc;
}

describe('step note length', () => {
  it('exposes options, normalizes values and defaults to one step', () => {
    expect(NOTE_LENGTH_OPTIONS).toEqual([0.5, 1, 2, 4]);
    expect(DEFAULT_NOTE_LENGTH).toBe(1);
    expect(normalizeNoteLength(0.5)).toBe(0.5);
    expect(normalizeNoteLength(4)).toBe(4);
    expect(normalizeNoteLength(3)).toBe(1);
    expect(normalizeNoteLength(Number.NaN)).toBe(1);
    const line = createSynthLine(16);
    expect(line.noteLength).toHaveLength(12);
    expect(line.noteLength.every((row) => row.length === 16 && row.every((v) => v === 1))).toBe(
      true,
    );
  });

  it('clones, resizes and clears note lengths', () => {
    const pattern = emptyPattern(16);
    setSynthStep(pattern, 0, 0, 0, true, 0);
    const row = noteLengthRow(lineOf(pattern), 0);
    row[0] = 4;
    const clone = clonePattern(pattern);
    const cloneRow = noteLengthRow(lineOf(clone), 0);
    cloneRow[0] = 2;
    expect(row[0]).toBe(4);
    const resized = resizePattern(pattern, 8);
    const resizedRow = noteLengthRow(lineOf(resized), 0);
    expect(resizedRow[0]).toBe(4);
    expect(resizedRow).toHaveLength(8);
    clearNotes(pattern);
    expect(row[0]).toBe(1);
  });

  it('round-trips note lengths through storage and share links', () => {
    const session = defaultSession();
    setSynthStep(session.pattern, 0, 0, 0, true, 0);
    const line = lineOf(session.pattern);
    noteLengthRow(line, 0)[0] = 2;
    noteLengthRow(line, 4)[3] = 0.5;
    session.slots.a = session.pattern;
    const parsed = parseSession(JSON.parse(serializeSession(session)));
    const parsedLine = parsed?.pattern.lines[0];
    expect(parsedLine?.noteLength[0]?.[0]).toBe(2);
    expect(parsedLine?.noteLength[4]?.[3]).toBe(0.5);
    expect(parsedLine?.noteLength[1]?.[0]).toBe(1);

    const shared = decodeSession(encodeSession(session));
    const sharedLine = shared?.pattern.lines[0];
    expect(sharedLine?.noteLength[0]?.[0]).toBe(2);
    expect(sharedLine?.noteLength[4]?.[3]).toBe(0.5);
    expect(sharedLine?.noteLength[1]?.[0]).toBe(1);
  });

  it('defaults legacy sessions without noteLength to one step', () => {
    const session = JSON.parse(serializeSession(defaultSession())) as Record<string, unknown>;
    session.version = 19;
    const pattern = session.pattern as { lines: Record<string, unknown>[] };
    const firstLine = pattern.lines[0];
    if (!firstLine) {
      throw new Error('Missing pattern line');
    }
    delete firstLine.noteLength;
    for (const line of (session.slots as Record<string, { lines: Record<string, unknown>[] }>).a
      ?.lines ?? []) {
      delete line.noteLength;
    }
    const parsed = parseSession(session);
    expect(parsed).not.toBeNull();
    expect(parsed?.pattern.lines[0]?.noteLength[0]?.[0]).toBe(1);
    expect(STORAGE_VERSION).toBe(20);
  });

  it('computes gate seconds and applies them in playback', () => {
    expect(noteGateSeconds(1, 0.1)).toBeUndefined();
    expect(noteGateSeconds(2, 0.1)).toBeCloseTo(0.2);
    expect(noteGateSeconds(0.5, 0.1)).toBeCloseTo(0.05);
    expect(noteGateSeconds(4, 0.1)).toBeCloseTo(0.4);
    expect(noteGateSeconds(2, stepDuration(60))).toBeCloseTo(2 * stepDuration(60));
    expect(stepDuration(60)).toBeGreaterThan(stepDuration(120));

    const legacy = triggerAtLength(1);
    expect(legacy.stopTime).toBeCloseTo(0.305);
    const sustained = triggerAtLength(4);
    expect(sustained.stopTime).toBeCloseTo(0.48);
    const short = triggerAtLength(0.5);
    expect(short.stopTime).toBeCloseTo(0.0825);
  });

  it('scales MIDI note-off ticks with note length', () => {
    expect(noteOffTickOffset(0.5)).toBe(50);
    expect(noteOffTickOffset(1)).toBe(110);
    expect(noteOffTickOffset(2)).toBe(230);
    expect(noteOffTickOffset(4)).toBe(470);
  });
});
