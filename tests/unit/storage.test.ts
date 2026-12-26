import { describe, expect, it } from 'vitest';
import { emptyPattern, setDrumStep, setSynthStep } from '../../src/pattern';
import { defaultSession, parseSession, STORAGE_VERSION, serializeSession } from '../../src/storage';

function validSession() {
  const session = defaultSession();
  setDrumStep(session.pattern, 'kick', 0, true, 1);
  setSynthStep(session.pattern, 0, 0, 0, true, 2);
  setDrumStep(session.otherPattern, 'snare', 4, true, 0);
  session.activeSlot = 'b';
  session.slots.b = session.pattern;
  session.slots.a = session.otherPattern;
  session.chain = 'AB';
  session.echoMix = 0.4;
  session.echoFeedback = 0.5;
  session.echoSteps = 2;
  session.reverbMix = 0.3;
  session.reverbSize = 2.5;
  session.pattern.lines[0]!.vibratoDepth = 0.4;
  session.pattern.lines[0]!.vibratoRate = 6.2;
  session.pattern.lines[0]!.filterEnv = 0.5;
  session.pattern.lines[0]!.delaySend = 0.4;
  session.pattern.drumMix.kick.pan = -0.5;
  session.pattern.drumMix.kick.reverbSend = 0.35;
  session.pattern.drumSound.kick = { tune: -5, decay: 1.8, tone: 0.3 };
  session.pattern.lines[0]!.filterType = 'bandpass';
  session.pattern.lines[0]!.delaySteps = 2;
  session.song = [
    { slot: 'a', repeats: 2 },
    { slot: 'c', repeats: 1 },
  ];
  session.pattern.drumProbability.kick[0] = 50;
  session.pattern.drumRatchet.kick[0] = 3;
  session.pattern.drumHumanize.kick[0] = 25;
  session.pattern.lines[0]!.probability[0]![0] = 40;
  session.pattern.lines[0]!.ratchet[0]![0] = 2;
  session.pattern.lines[0]!.humanize[0]![0] = 15;
  session.pattern.drumSamples.kick = {
    id: 'kick-1',
    name: 'kick.wav',
    start: 0.1,
    end: 0.8,
  };
  session.pattern.lines[0]!.lfoTarget = 'cutoff';
  session.pattern.lines[0]!.lfoRate = 2.5;
  session.pattern.lines[0]!.lfoDepth = 0.6;
  session.chorusMix = 0.3;
  session.chorusRate = 1.2;
  session.chorusDepth = 0.4;
  session.phaserMix = 0.25;
  session.phaserRate = 0.7;
  session.phaserDepth = 0.5;
  return session;
}

describe('session storage', () => {
  it('round-trips version 8 sessions', () => {
    const session = validSession();
    const parsed = parseSession(JSON.parse(serializeSession(session)));
    expect(parsed).not.toBeNull();
    expect(parsed?.activeSlot).toBe('b');
    expect(parsed?.chain).toBe('AB');
    expect(parsed?.echoMix).toBe(0.4);
    expect(parsed?.echoFeedback).toBe(0.5);
    expect(parsed?.echoSteps).toBe(2);
    expect(parsed?.reverbMix).toBe(0.3);
    expect(parsed?.reverbSize).toBe(2.5);
    expect(parsed?.pattern.lines[0]?.vibratoDepth).toBe(0.4);
    expect(parsed?.pattern.lines[0]?.vibratoRate).toBe(6.2);
    expect(parsed?.pattern.lines[0]?.filterEnv).toBe(0.5);
    expect(parsed?.pattern.lines[0]?.delaySend).toBe(0.4);
    expect(parsed?.pattern.drumMix.kick.pan).toBe(-0.5);
    expect(parsed?.pattern.drumMix.kick.reverbSend).toBe(0.35);
    expect(parsed?.pattern.drumSound.kick).toEqual({ tune: -5, decay: 1.8, tone: 0.3 });
    expect(parsed?.pattern.lines[0]?.filterType).toBe('bandpass');
    expect(parsed?.pattern.lines[0]?.delaySteps).toBe(2);
    expect(parsed?.song).toEqual([
      { slot: 'a', repeats: 2 },
      { slot: 'c', repeats: 1 },
    ]);
    expect(parsed?.pattern.drumProbability.kick[0]).toBe(50);
    expect(parsed?.pattern.drumRatchet.kick[0]).toBe(3);
    expect(parsed?.pattern.drumHumanize.kick[0]).toBe(25);
    expect(parsed?.pattern.lines[0]?.probability[0]?.[0]).toBe(40);
    expect(parsed?.pattern.lines[0]?.ratchet[0]?.[0]).toBe(2);
    expect(parsed?.pattern.lines[0]?.humanize[0]?.[0]).toBe(15);
    expect(parsed?.pattern.drumSamples.kick).toEqual({
      id: 'kick-1',
      name: 'kick.wav',
      start: 0.1,
      end: 0.8,
    });
    expect(parsed?.pattern.lines[0]?.lfoTarget).toBe('cutoff');
    expect(parsed?.pattern.lines[0]?.lfoRate).toBe(2.5);
    expect(parsed?.pattern.lines[0]?.lfoDepth).toBe(0.6);
    expect(parsed?.chorusMix).toBe(0.3);
    expect(parsed?.chorusRate).toBe(1.2);
    expect(parsed?.chorusDepth).toBe(0.4);
    expect(parsed?.phaserMix).toBe(0.25);
    expect(parsed?.phaserRate).toBe(0.7);
    expect(parsed?.phaserDepth).toBe(0.5);
    expect(parsed?.pattern.drumVelocity.kick[0]).toBe(1);
    expect(parsed?.pattern.lines[0]?.velocity[0]?.[0]).toBe(2);
    expect(parsed?.otherPattern.drums.snare[4]).toBe(true);
    expect(parsed?.pattern.drumMix.kick.volume).toBe(1);
    expect(JSON.parse(serializeSession(session)).version).toBe(STORAGE_VERSION);
  });

  it('migrates version 7 sessions with defaults', () => {
    const legacy = {
      version: 7,
      steps: 16,
      bpm: 100,
      swing: 0,
      volume: 0.8,
      activeLine: 0,
      pattern: {
        drums: {
          kick: Array(16)
            .fill(false)
            .map((_, i) => i === 0),
        },
        lines: [
          {
            waveform: 'sawtooth',
            cutoff: 1200,
            octave: 0,
            transpose: 0,
            decay: 0.25,
            attack: 0.005,
            resonance: 0.7,
            level: 1,
            arp: 'off',
            muted: false,
            solo: false,
            notes: Array.from({ length: 12 }, (_, p) =>
              Array.from({ length: 16 }, (_, s) => p === 0 && s === 0),
            ),
          },
        ],
      },
    };
    const parsed = parseSession(legacy);
    expect(parsed).not.toBeNull();
    expect(parsed?.otherPattern.lines).toHaveLength(1);
    expect(parsed?.activeSlot).toBe('a');
    expect(parsed?.chain).toBe('');
    expect(parsed?.echoMix).toBe(0);
    expect(parsed?.echoFeedback).toBe(0.35);
    expect(parsed?.echoSteps).toBe(3);
    expect(parsed?.reverbMix).toBe(0);
    expect(parsed?.reverbSize).toBe(1.8);
    expect(parsed?.pattern.lines[0]?.vibratoDepth).toBe(0);
    expect(parsed?.pattern.lines[0]?.vibratoRate).toBe(5.5);
    expect(parsed?.pattern.lines[0]?.filterEnv).toBe(0);
    expect(parsed?.pattern.lines[0]?.delaySend).toBe(1);
    expect(parsed?.pattern.drumMix.kick.pan).toBe(0);
    expect(parsed?.pattern.drumMix.kick.reverbSend).toBe(0);
    expect(parsed?.pattern.drumSound.kick).toEqual({ tune: 0, decay: 1, tone: 0.5 });
    expect(parsed?.pattern.lines[0]?.filterType).toBe('lowpass');
    expect(parsed?.pattern.lines[0]?.delaySteps).toBe(0);
    expect(parsed?.song).toEqual([]);
    expect(parsed?.pattern.drumProbability.kick[0]).toBe(100);
    expect(parsed?.pattern.drumRatchet.kick[0]).toBe(1);
    expect(parsed?.pattern.drumHumanize.kick[0]).toBe(0);
    expect(parsed?.pattern.drumSamples.kick).toBeNull();
    expect(parsed?.pattern.lines[0]?.lfoTarget).toBe('off');
    expect(parsed?.chorusMix).toBe(0);
    expect(parsed?.phaserMix).toBe(0);
    expect(parsed?.pattern.drumVelocity.kick.every((v) => v === 0)).toBe(true);
    expect(parsed?.pattern.lines[0]?.velocity[0]?.every((v) => v === 0)).toBe(true);
    expect(parsed?.pattern.drumMix.kick.muted).toBe(false);
  });

  it('rejects invalid payloads', () => {
    expect(parseSession(null)).toBeNull();
    expect(parseSession({ version: 8 })).toBeNull();
    const bad = { version: 8, ...validSession() } as unknown as Record<string, unknown>;
    bad.echoSteps = 9;
    const parsed = parseSession(bad);
    expect(parsed?.echoSteps).toBe(4);
    const invalid = { version: 8, ...validSession(), activeSlot: 'z' };
    expect(parseSession(invalid)).toBeNull();
  });

  it('keeps empty pattern helper usable', () => {
    expect(emptyPattern(8).lines).toHaveLength(1);
  });
});
