import { describe, expect, it } from 'vitest';
import {
  clearNotes,
  clonePattern,
  createSynthLine,
  emptyPattern,
  isVoiceAudible,
  normalizeChain,
  resizePattern,
  setDrumStep,
  setSynthStep,
  velocityGain,
  velocityName,
} from '../../src/pattern';

describe('pattern model', () => {
  it('creates empty patterns with velocity rows', () => {
    const pattern = emptyPattern(16);
    expect(pattern.drums.kick).toHaveLength(16);
    expect(pattern.drumVelocity.kick).toHaveLength(16);
    expect(pattern.lines[0]?.velocity).toHaveLength(12);
    expect(pattern.lines[0]?.velocity[0]).toHaveLength(16);
  });

  it('sets drum and synth steps with velocity levels', () => {
    const pattern = emptyPattern(8);
    setDrumStep(pattern, 'kick', 2, true, 1);
    setSynthStep(pattern, 0, 4, 3, true, 2);
    expect(pattern.drums.kick[2]).toBe(true);
    expect(pattern.drumVelocity.kick[2]).toBe(1);
    expect(pattern.lines[0]?.notes[4]?.[3]).toBe(true);
    expect(pattern.lines[0]?.velocity[4]?.[3]).toBe(2);
    setDrumStep(pattern, 'kick', 2, false);
    expect(pattern.drumVelocity.kick[2]).toBe(0);
  });

  it('clones, resizes and clears velocities', () => {
    const pattern = emptyPattern(16);
    setDrumStep(pattern, 'snare', 4, true, 1);
    setSynthStep(pattern, 0, 0, 0, true, 2);
    const clone = clonePattern(pattern);
    clone.drumVelocity.snare[4] = 2;
    expect(pattern.drumVelocity.snare[4]).toBe(1);
    const resized = resizePattern(pattern, 8);
    expect(resized.drumVelocity.snare).toHaveLength(8);
    expect(resized.drumVelocity.snare[4]).toBe(1);
    expect(resized.lines[0]?.velocity[0]?.[0]).toBe(2);
    clearNotes(pattern);
    expect(pattern.drums.snare[4]).toBe(false);
    expect(pattern.drumVelocity.snare[4]).toBe(0);
    expect(pattern.lines[0]?.velocity[0]?.[0]).toBe(0);
  });

  it('normalizes chains and maps velocity levels', () => {
    expect(normalizeChain(' a b x c ')).toBe('ABC');
    expect(normalizeChain('ababababab')).toBe('ABABABAB');
    expect(velocityGain(0)).toBe(1);
    expect(velocityGain(1)).toBe(1.4);
    expect(velocityGain(2)).toBe(0.45);
    expect(velocityName(1)).toBe('accent');
    expect(velocityName(2)).toBe('ghost');
  });

  it('clones and resizes drum mix and checks audibility', () => {
    const pattern = emptyPattern(16);
    pattern.drumMix.kick.muted = true;
    pattern.drumMix.snare.volume = 0.5;
    const clone = clonePattern(pattern);
    clone.drumMix.kick.muted = false;
    expect(pattern.drumMix.kick.muted).toBe(true);
    expect(clone.drumMix.snare.volume).toBe(0.5);
    expect(isVoiceAudible(pattern, 'kick')).toBe(false);
    expect(isVoiceAudible(pattern, 'snare')).toBe(true);
    pattern.drumMix.clap.solo = true;
    expect(isVoiceAudible(pattern, 'snare')).toBe(false);
    expect(isVoiceAudible(pattern, 'clap')).toBe(true);
    const resized = resizePattern(pattern, 8);
    expect(resized.drumMix.snare.volume).toBe(0.5);
  });

  it('creates synth lines with default velocity zeros', () => {
    const line = createSynthLine(16);
    expect(line.velocity.every((row) => row.every((value) => value === 0))).toBe(true);
  });
});
