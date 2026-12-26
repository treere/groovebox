import {
  DEFAULT_ECHO_FEEDBACK,
  DEFAULT_ECHO_MIX,
  DEFAULT_ECHO_STEPS,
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
  synthBus.connect(master);
  echoInput.connect(echoDelay);
  echoDelay.connect(echoWet).connect(master);
  echoDelay.connect(echoFeedback).connect(echoDelay);
  synthBus.connect(reverbInput);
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
