import { describe, expect, it } from 'vitest';
import { createLineDelay, updateLineDelay } from '../../src/line-delay';
import { createSynthLine, emptyPattern } from '../../src/pattern';
import { playSample } from '../../src/samples';
import { connectMasterLimiter, createSynthBus } from '../../src/synth-bus';
import { triggerLineStep } from '../../src/synth-playback';
import { createReverbImpulse, triggerClick, triggerSynth, triggerVoice } from '../../src/voices';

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
  cancelScheduledValues(): this {
    return this;
  }
}

class FakeNode {
  connections: FakeNode[] = [];
  connect(node: FakeNode): FakeNode {
    this.connections.push(node);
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
  started = false;
  stopped = false;
  start(): void {
    this.started = true;
  }
  stop(): void {
    this.stopped = true;
  }
}

class FakeFilter extends FakeNode {
  type = 'lowpass';
  frequency = new FakeParam();
  Q = new FakeParam();
}

class FakeDelay extends FakeNode {
  delayTime = new FakeParam();
}

class FakeConvolver extends FakeNode {
  buffer: FakeBuffer | null = null;
}

class FakeCompressor extends FakeNode {
  threshold = new FakeParam();
  knee = new FakeParam();
  ratio = new FakeParam();
  attack = new FakeParam();
  release = new FakeParam();
}

class FakePanner extends FakeNode {
  pan = new FakeParam();
}

class FakeBuffer {
  duration: number;
  numberOfChannels: number;
  length: number;
  sampleRate: number;
  constructor(channels: number, length: number, sampleRate: number) {
    this.numberOfChannels = channels;
    this.length = length;
    this.sampleRate = sampleRate;
    this.duration = length / sampleRate;
  }
  getChannelData(): Float32Array {
    return new Float32Array(this.length);
  }
}

class FakeSource extends FakeNode {
  buffer: FakeBuffer | null = null;
  started = false;
  start(): void {
    this.started = true;
  }
  stop(): void {}
}

class FakeContext {
  currentTime = 0;
  sampleRate = 8000;
  destination = new FakeNode();
  createGain(): FakeGain {
    return new FakeGain();
  }
  createOscillator(): FakeOsc {
    return new FakeOsc();
  }
  createBiquadFilter(): FakeFilter {
    return new FakeFilter();
  }
  createDelay(): FakeDelay {
    return new FakeDelay();
  }
  createConvolver(): FakeConvolver {
    return new FakeConvolver();
  }
  createDynamicsCompressor(): FakeCompressor {
    return new FakeCompressor();
  }
  createStereoPanner(): FakePanner {
    return new FakePanner();
  }
  createBufferSource(): FakeSource {
    return new FakeSource();
  }
  createBuffer(channels: number, length: number, sampleRate: number): FakeBuffer {
    return new FakeBuffer(channels, length, sampleRate);
  }
}

(globalThis as unknown as { OfflineAudioContext: unknown }).OfflineAudioContext = class {};

describe('audio graph modules', () => {
  it('builds synth bus, limiter, line delay and reverb impulse', () => {
    const ctx = new FakeContext();
    const master = ctx.createGain();
    const graph = createSynthBus(
      ctx as unknown as BaseAudioContext,
      master as unknown as GainNode,
      {
        bpm: 120,
        echoMix: 0.3,
        echoFeedback: 0.4,
        echoSteps: 3,
        reverbMix: 0.2,
        reverbSize: 1.5,
        chorusMix: 0.3,
        chorusRate: 1,
        chorusDepth: 0.5,
        phaserMix: 0.2,
        phaserRate: 0.5,
        phaserDepth: 0.5,
      },
    );
    expect(graph.chorusWet.gain.value).toBeCloseTo(0.3);
    expect(graph.phaserFilters).toHaveLength(4);
    expect(graph.reverbConvolver.buffer).not.toBeNull();
    const limiter = connectMasterLimiter(
      ctx as unknown as BaseAudioContext,
      master as unknown as GainNode,
    );
    expect(limiter.ratio.value).toBe(12);
    const lineDelay = createLineDelay(
      ctx as unknown as BaseAudioContext,
      master as unknown as GainNode,
      120,
      2,
      0.5,
      0.3,
    );
    updateLineDelay(lineDelay, ctx as unknown as BaseAudioContext, 120, 4, 0.5, 0.3);
    expect(lineDelay.delay.delayTime.value).toBeCloseTo(0.5);
    const impulse = createReverbImpulse(ctx as unknown as BaseAudioContext, 0.5);
    expect(impulse.duration).toBeCloseTo(0.5);
  });

  it('triggers drums, synth, click, line steps and samples', () => {
    const ctx = new FakeContext();
    const out = ctx.createGain();
    for (const voice of [
      'kick',
      'snare',
      'clap',
      'closedHat',
      'openHat',
      'tom',
      'rim',
      'cowbell',
    ] as const) {
      triggerVoice(
        ctx as unknown as BaseAudioContext,
        out as unknown as AudioNode,
        voice,
        0,
        1,
        0.2,
        {
          tune: 2,
          decay: 1.2,
          tone: 0.7,
        },
        { node: out as unknown as AudioNode, gain: 0.2 },
      );
    }
    triggerClick(ctx as unknown as BaseAudioContext, out as unknown as AudioNode, 0, true);
    triggerSynth(
      ctx as unknown as BaseAudioContext,
      out as unknown as AudioNode,
      60,
      0,
      {
        waveform: 'sawtooth',
        filterType: 'bandpass',
        cutoff: 1200,
        decay: 0.2,
        attack: 0.01,
        resonance: 2,
        level: 0.8,
        vibratoDepth: 0.2,
        vibratoRate: 5,
        filterEnv: 0.4,
        lfoTarget: 'cutoff',
        lfoRate: 2,
        lfoDepth: 0.5,
      },
      1,
      { node: out as unknown as AudioNode, gain: 0.3 },
    );
    const line = createSynthLine(16);
    line.notes[0]![0] = true;
    line.velocity[0]![0] = 1;
    line.ratchet[0]![0] = 2;
    line.humanize[0]![0] = 20;
    line.arp = 'up';
    line.notes[4]![0] = true;
    triggerLineStep(
      ctx as unknown as BaseAudioContext,
      out as unknown as AudioNode,
      line,
      0,
      0,
      0.1,
      out as unknown as AudioNode,
    );
    const buffer = new FakeBuffer(1, 800, 8000);
    playSample(
      ctx as unknown as BaseAudioContext,
      out as unknown as AudioNode,
      buffer as unknown as AudioBuffer,
      0,
      1,
      -0.5,
      0.1,
      0.8,
      { node: out as unknown as AudioNode, gain: 0.2 },
    );
    expect(line.notes[0]?.[0]).toBe(true);
    expect(emptyPattern(16).lines.length).toBe(1);
  });
});
