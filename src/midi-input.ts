import { SYNTH_PITCHES, type VelocityLevel, VOICES, type Voice } from './pattern';

export const MIDI_DRUM_MAP: Record<number, Voice> = {
  36: 'kick',
  37: 'rim',
  38: 'snare',
  39: 'clap',
  42: 'closedHat',
  45: 'tom',
  46: 'openHat',
  56: 'cowbell',
};

export function drumVoiceForMidiNote(note: number): Voice | null {
  return MIDI_DRUM_MAP[note] ?? null;
}

export function synthPitchForMidiNote(
  note: number,
  octave: number,
  transpose: number,
): number | null {
  const relative = note - 12 * octave - transpose;
  const index = SYNTH_PITCHES.indexOf(relative);
  return index >= 0 ? index : null;
}

export function velocityLevelForMidi(velocity: number): VelocityLevel {
  if (velocity >= 100) {
    return 1;
  }
  if (velocity <= 45) {
    return 2;
  }
  return 0;
}

export function drumVoiceForKeyboardKey(code: string): Voice | null {
  const match = /^Digit([1-8])$/.exec(code);
  if (!match) {
    return null;
  }
  const index = Number(match[1]) - 1;
  return VOICES[index] ?? null;
}

export function midiClockIntervalMs(bpm: number): number {
  return 60_000 / Math.max(1, bpm) / 24;
}

export function bpmFromClockIntervals(intervals: number[]): number | null {
  if (intervals.length === 0) {
    return null;
  }
  const average = intervals.reduce((sum, value) => sum + value, 0) / intervals.length;
  if (average <= 0) {
    return null;
  }
  const bpm = 60_000 / (average * 24);
  if (!Number.isFinite(bpm)) {
    return null;
  }
  return Math.min(240, Math.max(40, bpm));
}
