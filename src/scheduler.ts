import { DEFAULT_STEPS } from './pattern';

export const MIN_BPM = 40;
export const MAX_BPM = 240;
export const DEFAULT_BPM = 120;
export const MIN_SWING = 0;
export const MAX_SWING = 100;
export const DEFAULT_SWING = 0;

const LOOKAHEAD_INTERVAL_MS = 25;
const SCHEDULE_AHEAD_SECONDS = 0.1;
const START_DELAY_SECONDS = 0.05;

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

export function stepDuration(bpm: number): number {
  return 60 / bpm / 4;
}

export function swingOffset(bpm: number, swing: number): number {
  return stepDuration(bpm) * (clamp(swing, MIN_SWING, MAX_SWING) / 100) * 0.5;
}

export function swingHumanizeOffset(bpm: number, swing: number, stepIndex: number): number {
  const amount = clamp(swing, MIN_SWING, MAX_SWING) / 100;
  if (amount <= 0) {
    return 0;
  }
  const base = stepDuration(bpm) * 0.04 * amount;
  const pattern = ((stepIndex * 37 + 13) % 11) - 5;
  return (pattern / 5) * base;
}

export function stepTime(startTime: number, stepIndex: number, bpm: number, swing: number): number {
  return (
    startTime +
    stepIndex * stepDuration(bpm) +
    (stepIndex % 2 === 1 ? swingOffset(bpm, swing) : 0) +
    swingHumanizeOffset(bpm, swing, stepIndex)
  );
}

export type StepCallback = (stepIndex: number, time: number) => void;

interface QueueEntry {
  step: number;
  time: number;
}

export class Scheduler {
  private readonly ctx: BaseAudioContext;
  private readonly onStep: StepCallback;
  private bpm: number;
  private swing: number;
  private steps: number;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextStep = 0;
  private nextTime = 0;
  private queue: QueueEntry[] = [];

  constructor(
    ctx: BaseAudioContext,
    onStep: StepCallback,
    bpm = DEFAULT_BPM,
    swing = DEFAULT_SWING,
    steps = DEFAULT_STEPS,
  ) {
    this.ctx = ctx;
    this.onStep = onStep;
    this.bpm = clamp(bpm, MIN_BPM, MAX_BPM);
    this.swing = clamp(swing, MIN_SWING, MAX_SWING);
    this.steps = Math.max(1, Math.floor(steps));
  }

  get isPlaying(): boolean {
    return this.timer !== null;
  }

  setBpm(value: number): void {
    this.bpm = clamp(value, MIN_BPM, MAX_BPM);
  }

  setSwing(value: number): void {
    this.swing = clamp(value, MIN_SWING, MAX_SWING);
  }

  setSteps(value: number): void {
    this.steps = Math.max(1, Math.floor(value));
    if (this.nextStep >= this.steps) {
      this.nextStep %= this.steps;
    }
    this.queue = [];
  }

  setLoopConfig(steps: number, bpm: number): void {
    this.steps = Math.max(1, Math.floor(steps));
    this.bpm = clamp(bpm, MIN_BPM, MAX_BPM);
  }

  start(): void {
    if (this.timer !== null) {
      return;
    }
    this.nextStep = 0;
    this.nextTime = this.ctx.currentTime + START_DELAY_SECONDS;
    this.queue = [];
    this.tick();
    this.timer = setInterval(() => this.tick(), LOOKAHEAD_INTERVAL_MS);
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.queue = [];
  }

  /** Step whose scheduled time is the most recent one at or before `now`. */
  playheadStep(now: number): number | null {
    let result: number | null = null;
    let keepFrom = 0;
    for (let i = 0; i < this.queue.length; i++) {
      const entry = this.queue[i];
      if (!entry) {
        continue;
      }
      if (entry.time <= now) {
        result = entry.step;
        keepFrom = i;
      }
    }
    if (keepFrom > 0) {
      this.queue = this.queue.slice(keepFrom);
    }
    return result;
  }

  private tick(): void {
    const now = this.ctx.currentTime;
    const horizon = now + SCHEDULE_AHEAD_SECONDS;

    // After a long stall (background tab), jump forward instead of firing overdue notes.
    while (this.nextTime < now) {
      this.nextStep = (this.nextStep + 1) % this.steps;
      this.nextTime += stepDuration(this.bpm);
    }

    while (this.nextTime < horizon) {
      const time =
        this.nextTime +
        (this.nextStep % 2 === 1 ? swingOffset(this.bpm, this.swing) : 0) +
        swingHumanizeOffset(this.bpm, this.swing, this.nextStep);
      this.onStep(this.nextStep, time);
      this.queue.push({ step: this.nextStep, time });
      this.nextStep = (this.nextStep + 1) % this.steps;
      this.nextTime += stepDuration(this.bpm);
    }
  }
}
