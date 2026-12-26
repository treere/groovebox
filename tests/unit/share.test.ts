import { describe, expect, it } from 'vitest';
import { setDrumStep, setSynthStep } from '../../src/pattern';
import {
  buildCompressedShareUrl,
  decodeSession,
  decodeSessionCompressed,
  encodeSession,
  sessionFromHash,
} from '../../src/share';
import { defaultSession } from '../../src/storage';

describe('share links', () => {
  it('round-trips slots, chain, echo and velocities', () => {
    const session = defaultSession();
    setDrumStep(session.pattern, 'kick', 0, true, 1);
    setSynthStep(session.pattern, 0, 0, 0, true, 2);
    setDrumStep(session.otherPattern, 'snare', 4, true, 0);
    session.pattern.drumMix.kick.muted = true;
    session.pattern.drumMix.snare.volume = 0.5;
    session.activeSlot = 'b';
    session.slots.b = session.pattern;
    session.slots.a = session.otherPattern;
    session.chain = 'ABA';
    session.echoMix = 0.35;
    session.echoFeedback = 0.4;
    session.echoSteps = 4;
    session.reverbMix = 0.25;
    session.reverbSize = 2.2;
    session.pattern.lines[0]!.vibratoDepth = 0.3;
    session.pattern.lines[0]!.vibratoRate = 7;
    session.pattern.lines[0]!.filterEnv = 0.4;
    session.pattern.lines[0]!.delaySend = 0.6;
    session.pattern.drumMix.kick.pan = 0.5;
    session.pattern.drumMix.kick.reverbSend = 0.4;
    session.pattern.lines[0]!.lfoTarget = 'level';
    session.pattern.lines[0]!.lfoRate = 3;
    session.pattern.lines[0]!.lfoDepth = 0.5;
    session.chorusMix = 0.2;
    session.phaserMix = 0.15;
    session.pattern.drumSound.kick = { tune: 4, decay: 1.5, tone: 0.8 };
    session.pattern.lines[0]!.filterType = 'highpass';
    session.pattern.lines[0]!.delaySteps = 4;
    session.song = [{ slot: 'b', repeats: 3 }];
    session.pattern.drumProbability.kick[0] = 60;
    session.pattern.drumRatchet.kick[0] = 2;
    session.pattern.drumHumanize.kick[0] = 20;
    session.pattern.lines[0]!.probability[0]![0] = 70;
    session.pattern.lines[0]!.ratchet[0]![0] = 3;
    session.pattern.lines[0]!.humanize[0]![0] = 10;
    const decoded = decodeSession(encodeSession(session));
    expect(decoded).not.toBeNull();
    expect(decoded?.activeSlot).toBe('b');
    expect(decoded?.chain).toBe('ABA');
    expect(decoded?.echoMix).toBe(0.35);
    expect(decoded?.echoSteps).toBe(4);
    expect(decoded?.reverbMix).toBe(0.25);
    expect(decoded?.reverbSize).toBe(2.2);
    expect(decoded?.pattern.lines[0]?.vibratoDepth).toBe(0.3);
    expect(decoded?.pattern.lines[0]?.vibratoRate).toBe(7);
    expect(decoded?.pattern.lines[0]?.filterEnv).toBe(0.4);
    expect(decoded?.pattern.lines[0]?.delaySend).toBe(0.6);
    expect(decoded?.pattern.drumMix.kick.pan).toBe(0.5);
    expect(decoded?.pattern.drumMix.kick.reverbSend).toBe(0.4);
    expect(decoded?.pattern.lines[0]?.lfoTarget).toBe('level');
    expect(decoded?.pattern.lines[0]?.lfoRate).toBe(3);
    expect(decoded?.pattern.lines[0]?.lfoDepth).toBe(0.5);
    expect(decoded?.chorusMix).toBe(0.2);
    expect(decoded?.phaserMix).toBe(0.15);
    expect(decoded?.pattern.drumSound.kick).toEqual({ tune: 4, decay: 1.5, tone: 0.8 });
    expect(decoded?.pattern.lines[0]?.filterType).toBe('highpass');
    expect(decoded?.pattern.lines[0]?.delaySteps).toBe(4);
    expect(decoded?.song).toEqual([{ slot: 'b', repeats: 3 }]);
    expect(decoded?.pattern.drumProbability.kick[0]).toBe(60);
    expect(decoded?.pattern.drumRatchet.kick[0]).toBe(2);
    expect(decoded?.pattern.drumHumanize.kick[0]).toBe(20);
    expect(decoded?.pattern.lines[0]?.probability[0]?.[0]).toBe(70);
    expect(decoded?.pattern.lines[0]?.ratchet[0]?.[0]).toBe(3);
    expect(decoded?.pattern.lines[0]?.humanize[0]?.[0]).toBe(10);
    expect(decoded?.pattern.drumVelocity.kick[0]).toBe(1);
    expect(decoded?.pattern.lines[0]?.velocity[0]?.[0]).toBe(2);
    expect(decoded?.otherPattern.drums.snare[4]).toBe(true);
    expect(decoded?.pattern.drumMix.kick.muted).toBe(true);
    expect(decoded?.pattern.drumMix.snare.volume).toBe(0.5);
  });

  it('decodes legacy compact payloads with defaults', () => {
    const legacy = {
      s: 16,
      b: 120,
      w: 0,
      v: 0.8,
      a: 0,
      d: { kick: '1000000000000000' },
      l: [
        {
          w: 'sawtooth',
          c: 1200,
          o: 0,
          t: 0,
          d: 0.25,
          a: 0.005,
          r: 0.7,
          v: 1,
          p: 'off',
          m: 0,
          so: 0,
          n: Array.from({ length: 12 }, (_, p) =>
            p === 0 ? '1000000000000000' : '0000000000000000',
          ),
        },
      ],
    };
    const encoded = Buffer.from(JSON.stringify(legacy))
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    const decoded = decodeSession(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.pattern.drums.kick[0]).toBe(true);
    expect(decoded?.pattern.drumVelocity.kick[0]).toBe(0);
    expect(decoded?.echoMix).toBe(0);
    expect(decoded?.activeSlot).toBe('a');
  });

  it('rejects malformed payloads', () => {
    expect(decodeSession('not-base64')).toBeNull();
    expect(decodeSession('')).toBeNull();
  });
});

describe('compressed share links', () => {
  it('round-trips a session through #z=', () => {
    const session = defaultSession();
    setDrumStep(session.pattern, 'kick', 0, true, 1);
    const url = buildCompressedShareUrl('https://example.test/app.html#old', session);
    expect(url).toContain('#z=');
    const hash = url.slice(url.indexOf('#'));
    const decoded = sessionFromHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded?.bpm).toBe(session.bpm);
    expect(decoded?.pattern.drums.kick).toEqual(session.pattern.drums.kick);
    const encoded = url.split('#z=')[1] ?? '';
    expect(decodeSessionCompressed(encoded)?.steps).toBe(session.steps);
  });
});
