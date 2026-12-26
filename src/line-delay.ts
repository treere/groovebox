import type { EchoSteps } from './pattern';
import { clamp, stepDuration } from './scheduler';

export interface LineDelay {
  input: GainNode;
  delay: DelayNode;
  wet: GainNode;
  feedback: GainNode;
}

export function createLineDelay(
  ctx: BaseAudioContext,
  master: GainNode,
  bpm: number,
  steps: EchoSteps,
  mix: number,
  feedback: number,
): LineDelay {
  const input = ctx.createGain();
  const delay = ctx.createDelay(2);
  const wet = ctx.createGain();
  const feedbackGain = ctx.createGain();
  input.connect(delay);
  delay.connect(wet).connect(master);
  delay.connect(feedbackGain).connect(delay);
  const lineDelay = { input, delay, wet, feedback: feedbackGain };
  updateLineDelay(lineDelay, ctx, bpm, steps, mix, feedback);
  return lineDelay;
}

export function updateLineDelay(
  lineDelay: LineDelay,
  ctx: BaseAudioContext,
  bpm: number,
  steps: EchoSteps,
  mix: number,
  feedback: number,
): void {
  const now = ctx instanceof OfflineAudioContext ? 0 : ctx.currentTime;
  lineDelay.delay.delayTime.setValueAtTime(steps * stepDuration(bpm), now);
  lineDelay.wet.gain.setValueAtTime(clamp(mix, 0, 1), now);
  lineDelay.feedback.gain.setValueAtTime(clamp(feedback, 0, 0.8), now);
}
