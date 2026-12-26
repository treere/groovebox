import { describe, expect, it } from 'vitest';
import { nextDrumFocus, nextSynthFocus } from '../../src/grid-nav';
import {
  bpmFromClockIntervals,
  drumVoiceForKeyboardKey,
  drumVoiceForMidiNote,
  midiClockIntervalMs,
  synthPitchForMidiNote,
  velocityLevelForMidi,
} from '../../src/midi-input';

describe('midi input mapping', () => {
  it('maps GM drum notes and velocity levels', () => {
    expect(drumVoiceForMidiNote(36)).toBe('kick');
    expect(drumVoiceForMidiNote(38)).toBe('snare');
    expect(drumVoiceForMidiNote(60)).toBeNull();
    expect(velocityLevelForMidi(120)).toBe(1);
    expect(velocityLevelForMidi(80)).toBe(0);
    expect(velocityLevelForMidi(20)).toBe(2);
  });

  it('maps synth notes accounting for octave and transpose', () => {
    expect(synthPitchForMidiNote(60, 0, 0)).toBe(0);
    expect(synthPitchForMidiNote(62, 0, 2)).toBe(0);
    expect(synthPitchForMidiNote(72, 1, 0)).toBe(0);
    expect(synthPitchForMidiNote(30, 0, 0)).toBeNull();
  });

  it('derives BPM from clock intervals', () => {
    expect(bpmFromClockIntervals([])).toBeNull();
    expect(bpmFromClockIntervals([20.8333, 20.8333])).toBeCloseTo(120, 1);
    expect(bpmFromClockIntervals([0])).toBeNull();
  });

  it('computes MIDI clock interval at 24 PPQN', () => {
    expect(midiClockIntervalMs(120)).toBeCloseTo(20.833, 2);
    expect(midiClockIntervalMs(0)).toBeCloseTo(2500, 1);
  });

  it('maps keyboard digit pads to voices', () => {
    expect(drumVoiceForKeyboardKey('Digit1')).toBe('kick');
    expect(drumVoiceForKeyboardKey('Digit8')).toBe('cowbell');
    expect(drumVoiceForKeyboardKey('Digit9')).toBeNull();
    expect(drumVoiceForKeyboardKey('KeyQ')).toBeNull();
  });

  it('computes keyboard grid focus moves', () => {
    expect(nextDrumFocus(0, 0, 16, 8, 'ArrowRight')).toEqual({ voiceIndex: 0, step: 1 });
    expect(nextDrumFocus(0, 1, 16, 8, 'ArrowDown')).toEqual({ voiceIndex: 1, step: 1 });
    expect(nextDrumFocus(0, 3, 16, 8, 'Home')).toEqual({ voiceIndex: 0, step: 0 });
    expect(nextSynthFocus(11, 0, 16, 12, 'ArrowUp')).toEqual({ pitch: 11, step: 0 });
    expect(nextSynthFocus(0, 0, 16, 12, 'ArrowDown')).toEqual({ pitch: 0, step: 0 });
  });
});
