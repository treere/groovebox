import {
  DEFAULT_CHORUS_DEPTH,
  DEFAULT_CHORUS_MIX,
  DEFAULT_CHORUS_RATE,
  DEFAULT_ECHO_FEEDBACK,
  DEFAULT_ECHO_MIX,
  DEFAULT_ECHO_STEPS,
  DEFAULT_PHASER_DEPTH,
  DEFAULT_PHASER_MIX,
  DEFAULT_PHASER_RATE,
  DEFAULT_REVERB_MIX,
  DEFAULT_REVERB_SIZE,
  type EchoSteps,
} from './pattern';
import { clamp, stepDuration } from './scheduler';
import { createReverbImpulse } from './voices';

export interface SynthBusOptions {
  bpm: number;
  echoMix: number | undefined;
  echoFeedback: number | undefined;
  echoSteps: EchoSteps | undefined;
  reverbMix: number | undefined;
  reverbSize: number | undefined;
  chorusMix: number | undefined;
  chorusRate: number | undefined;
  chorusDepth: number | undefined;
  phaserMix: number | undefined;
  phaserRate: number | undefined;
  phaserDepth: number | undefined;
}

export interface SynthBusGraph {
  synthBus: GainNode;
  echoInput: GainNode;
  reverbInput: GainNode;
  echoDelay: DelayNode;
  echoWet: GainNode;
  echoFeedback: GainNode;
  reverbConvolver: ConvolverNode;
  reverbWet: GainNode;
  chorusDelay: DelayNode;
  chorusWet: GainNode;
  chorusLfo: OscillatorNode;
  chorusLfoGain: GainNode;
  phaserFilters: BiquadFilterNode[];
  phaserWet: GainNode;
  phaserLfo: OscillatorNode;
  phaserLfoGain: GainNode;
}

export function createSynthBus(
  ctx: BaseAudioContext,
  master: GainNode,
  options: SynthBusOptions,
): SynthBusGraph {
  const synthBus = ctx.createGain();
  const echoInput = ctx.createGain();
  const reverbInput = ctx.createGain();
  const echoDelay = ctx.createDelay(2);
  const echoWet = ctx.createGain();
  const echoFeedback = ctx.createGain();
  const reverbConvolver = ctx.createConvolver();
  const reverbWet = ctx.createGain();
  const echoMix = clamp(options.echoMix ?? DEFAULT_ECHO_MIX, 0, 1);
  const echoFeedbackValue = clamp(options.echoFeedback ?? DEFAULT_ECHO_FEEDBACK, 0, 0.8);
  const echoSteps = options.echoSteps ?? DEFAULT_ECHO_STEPS;
  const reverbMix = clamp(options.reverbMix ?? DEFAULT_REVERB_MIX, 0, 1);
  const reverbSize = clamp(options.reverbSize ?? DEFAULT_REVERB_SIZE, 0.3, 4);
  const now = ctx instanceof OfflineAudioContext ? 0 : ctx.currentTime;
  echoDelay.delayTime.setValueAtTime(echoSteps * stepDuration(options.bpm), now);
  echoWet.gain.setValueAtTime(echoMix, now);
  echoFeedback.gain.setValueAtTime(echoFeedbackValue, now);
  reverbConvolver.buffer = createReverbImpulse(ctx, reverbSize);
  reverbWet.gain.setValueAtTime(reverbMix, now);
  const chorusMix = clamp(options.chorusMix ?? DEFAULT_CHORUS_MIX, 0, 1);
  const chorusRate = clamp(options.chorusRate ?? DEFAULT_CHORUS_RATE, 0.1, 5);
  const chorusDepth = clamp(options.chorusDepth ?? DEFAULT_CHORUS_DEPTH, 0, 1);
  const phaserMix = clamp(options.phaserMix ?? DEFAULT_PHASER_MIX, 0, 1);
  const phaserRate = clamp(options.phaserRate ?? DEFAULT_PHASER_RATE, 0.1, 5);
  const phaserDepth = clamp(options.phaserDepth ?? DEFAULT_PHASER_DEPTH, 0, 1);
  const chorusDry = ctx.createGain();
  const chorusDelay = ctx.createDelay(0.1);
  const chorusWet = ctx.createGain();
  const chorusOut = ctx.createGain();
  const chorusLfo = ctx.createOscillator();
  const chorusLfoGain = ctx.createGain();
  chorusDry.gain.setValueAtTime(1, now);
  chorusDelay.delayTime.setValueAtTime(0.02, now);
  chorusWet.gain.setValueAtTime(chorusMix, now);
  chorusLfo.type = 'sine';
  chorusLfo.frequency.setValueAtTime(chorusRate, now);
  chorusLfoGain.gain.setValueAtTime(chorusDepth * 0.008, now);
  chorusLfo.connect(chorusLfoGain).connect(chorusDelay.delayTime);
  chorusLfo.start(now);
  synthBus.connect(chorusDry).connect(chorusOut);
  synthBus.connect(chorusDelay).connect(chorusWet).connect(chorusOut);

  const phaserDry = ctx.createGain();
  const phaserWet = ctx.createGain();
  const phaserOut = ctx.createGain();
  const phaserLfo = ctx.createOscillator();
  const phaserLfoGain = ctx.createGain();
  phaserDry.gain.setValueAtTime(1, now);
  phaserWet.gain.setValueAtTime(phaserMix, now);
  phaserLfo.type = 'sine';
  phaserLfo.frequency.setValueAtTime(phaserRate, now);
  phaserLfoGain.gain.setValueAtTime(phaserDepth * 700, now);
  phaserLfo.connect(phaserLfoGain);
  const phaserFilters: BiquadFilterNode[] = [];
  for (let i = 0; i < 4; i++) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'allpass';
    filter.frequency.setValueAtTime(800 + i * 350, now);
    filter.Q.setValueAtTime(0.7, now);
    phaserLfoGain.connect(filter.frequency);
    phaserFilters.push(filter);
  }
  phaserLfo.start(now);
  chorusOut.connect(phaserDry).connect(phaserOut);
  let phaserChain: AudioNode = chorusOut;
  for (const filter of phaserFilters) {
    phaserChain.connect(filter);
    phaserChain = filter;
  }
  phaserChain.connect(phaserWet).connect(phaserOut);

  phaserOut.connect(master);
  phaserOut.connect(reverbInput);
  echoInput.connect(echoDelay);
  echoDelay.connect(echoWet).connect(master);
  echoDelay.connect(echoFeedback).connect(echoDelay);
  reverbInput.connect(reverbConvolver);
  reverbConvolver.connect(reverbWet).connect(master);
  return {
    synthBus,
    echoInput,
    reverbInput,
    echoDelay,
    echoWet,
    echoFeedback,
    reverbConvolver,
    reverbWet,
    chorusDelay,
    chorusWet,
    chorusLfo,
    chorusLfoGain,
    phaserFilters,
    phaserWet,
    phaserLfo,
    phaserLfoGain,
  };
}

export function connectMasterLimiter(
  ctx: BaseAudioContext,
  master: GainNode,
): DynamicsCompressorNode {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -6;
  limiter.knee.value = 6;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.15;
  master.connect(limiter);
  limiter.connect(ctx.destination);
  return limiter;
}

export interface MasterEqOptions {
  lowDb: number;
  midDb: number;
  highDb: number;
}

export interface MasterEq {
  low: BiquadFilterNode;
  mid: BiquadFilterNode;
  high: BiquadFilterNode;
}

export function createMasterEq(
  ctx: BaseAudioContext,
  input: AudioNode,
  options: MasterEqOptions,
): MasterEq {
  const low = ctx.createBiquadFilter();
  low.type = 'lowshelf';
  low.frequency.value = 140;
  low.gain.value = clamp(options.lowDb, -12, 12);
  const mid = ctx.createBiquadFilter();
  mid.type = 'peaking';
  mid.frequency.value = 1000;
  mid.Q.value = 1;
  mid.gain.value = clamp(options.midDb, -12, 12);
  const high = ctx.createBiquadFilter();
  high.type = 'highshelf';
  high.frequency.value = 6500;
  high.gain.value = clamp(options.highDb, -12, 12);
  input.connect(low).connect(mid).connect(high);
  return { low, mid, high };
}
