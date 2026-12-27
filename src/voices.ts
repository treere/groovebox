import type { LfoTarget, SynthFilterType, SynthLine, Voice } from './pattern';

const NOISE_SECONDS = 1;
const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

export type SynthWaveform = 'sine' | 'triangle' | 'sawtooth' | 'square';

export interface SynthParams {
  waveform: SynthWaveform;
  filterType: SynthFilterType;
  cutoff: number;
  decay: number;
  attack: number;
  resonance: number;
  level: number;
  vibratoDepth: number;
  vibratoRate: number;
  filterEnv: number;
  lfoTarget: LfoTarget;
  lfoRate: number;
  lfoDepth: number;
}

export function synthParamsForLine(line: SynthLine): SynthParams {
  return {
    waveform: line.waveform,
    filterType: line.filterType ?? 'lowpass',
    cutoff: line.cutoff,
    decay: line.decay,
    attack: line.attack,
    resonance: line.resonance,
    level: line.level,
    vibratoDepth: line.vibratoDepth ?? 0,
    vibratoRate: line.vibratoRate ?? 5.5,
    filterEnv: line.filterEnv ?? 0,
    lfoTarget: line.lfoTarget ?? 'off',
    lfoRate: line.lfoRate ?? 1,
    lfoDepth: line.lfoDepth ?? 0,
  };
}

export const SYNTH_MIN_CUTOFF = 200;
const GATE_MAX_RELEASE = 0.06;
export const SYNTH_MAX_CUTOFF = 8000;
export const SYNTH_DEFAULT_CUTOFF = 1200;
export const SYNTH_DEFAULT_WAVEFORM: SynthWaveform = 'sawtooth';
export const SYNTH_MIN_DECAY = 0.05;
export const SYNTH_MAX_DECAY = 1.2;
export const SYNTH_DEFAULT_DECAY = 0.25;
export const SYNTH_MIN_ATTACK = 0.001;
export const SYNTH_MAX_ATTACK = 0.5;
export const SYNTH_DEFAULT_ATTACK = 0.005;
export const SYNTH_MIN_RESONANCE = 0.1;
export const SYNTH_MAX_RESONANCE = 12;
export const SYNTH_DEFAULT_RESONANCE = 0.7;
export const MASTER_DEFAULT_VOLUME = 0.8;

export function createReverbImpulse(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const duration = Math.min(4, Math.max(0.3, seconds));
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      const decay = (1 - i / length) ** 2.2;
      data[i] = (Math.random() * 2 - 1) * decay;
    }
  }
  return buffer;
}

export interface DrumParams {
  tune: number;
  decay: number;
  tone: number;
}

interface DrumShape {
  ratio: number;
  decay: number;
  tone: number;
}

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const cached = noiseBuffers.get(ctx);
  if (cached) {
    return cached;
  }
  const buffer = ctx.createBuffer(1, ctx.sampleRate * NOISE_SECONDS, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffers.set(ctx, buffer);
  return buffer;
}

function noiseSource(ctx: BaseAudioContext, time: number, duration: number): AudioBufferSourceNode {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  source.start(time);
  source.stop(time + duration);
  return source;
}

function decayGain(ctx: BaseAudioContext, time: number, peak: number, duration: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peak, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  return gain;
}

function kick(ctx: BaseAudioContext, output: AudioNode, time: number, shape: DrumShape): void {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150 * shape.ratio, time);
  osc.frequency.exponentialRampToValueAtTime(45 * shape.ratio, time + 0.12 * shape.decay);
  const gain = decayGain(ctx, time, 1, 0.35 * shape.decay);
  osc.connect(gain).connect(output);
  osc.start(time);
  osc.stop(time + Math.max(0.1, 0.4 * shape.decay));
  if (shape.tone > 0.5) {
    const click = noiseSource(ctx, time, 0.025 * shape.decay);
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(900 + shape.tone * 2500, time);
    const clickGain = decayGain(ctx, time, (shape.tone - 0.5) * 0.22, 0.02 * shape.decay);
    click.connect(highpass).connect(clickGain).connect(output);
  }
}

function snare(ctx: BaseAudioContext, output: AudioNode, time: number, shape: DrumShape): void {
  const tone = ctx.createOscillator();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(180 * shape.ratio, time);
  const toneGain = decayGain(ctx, time, 0.4, 0.1 * shape.decay);
  tone.connect(toneGain).connect(output);
  tone.start(time);
  tone.stop(time + Math.max(0.05, 0.15 * shape.decay));

  const noise = noiseSource(ctx, time, 0.25 * shape.decay);
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.setValueAtTime(1500 * (0.5 + shape.tone), time);
  const noiseGain = decayGain(ctx, time, 0.8, 0.18 * shape.decay);
  noise.connect(highpass).connect(noiseGain).connect(output);
}

function clap(ctx: BaseAudioContext, output: AudioNode, time: number, shape: DrumShape): void {
  const noise = noiseSource(ctx, time, 0.3 * shape.decay);
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(1100 * shape.ratio * (0.5 + shape.tone), time);
  bandpass.Q.setValueAtTime(0.8, time);

  const gain = ctx.createGain();
  const d = shape.decay;
  gain.gain.setValueAtTime(0.7, time);
  gain.gain.exponentialRampToValueAtTime(0.05, time + 0.01 * d);
  gain.gain.setValueAtTime(0.7, time + 0.012 * d);
  gain.gain.exponentialRampToValueAtTime(0.05, time + 0.022 * d);
  gain.gain.setValueAtTime(0.7, time + 0.024 * d);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2 * d);

  noise.connect(bandpass).connect(gain).connect(output);
}

function hat(
  ctx: BaseAudioContext,
  output: AudioNode,
  time: number,
  duration: number,
  cutoff: number,
  shape: DrumShape,
): void {
  const scaledDuration = duration * shape.decay;
  const noise = noiseSource(ctx, time, scaledDuration + 0.05 * shape.decay);
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.setValueAtTime(cutoff * shape.ratio * (0.5 + shape.tone), time);
  const gain = decayGain(ctx, time, 0.6, scaledDuration);
  noise.connect(highpass).connect(gain).connect(output);
}

function tom(ctx: BaseAudioContext, output: AudioNode, time: number, shape: DrumShape): void {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(180 * shape.ratio, time);
  osc.frequency.exponentialRampToValueAtTime(90 * shape.ratio, time + 0.15 * shape.decay);
  const gain = decayGain(ctx, time, 0.9, 0.3 * shape.decay);
  osc.connect(gain).connect(output);
  osc.start(time);
  osc.stop(time + 0.35 * shape.decay);
}

function rim(ctx: BaseAudioContext, output: AudioNode, time: number, shape: DrumShape): void {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(820 * shape.ratio, time);
  const oscGain = decayGain(ctx, time, 0.5, 0.045 * shape.decay);
  osc.connect(oscGain).connect(output);
  osc.start(time);
  osc.stop(time + 0.06 * shape.decay);

  const noise = noiseSource(ctx, time, 0.06 * shape.decay);
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.setValueAtTime(2500 * (0.5 + shape.tone), time);
  const noiseGain = decayGain(ctx, time, 0.35, 0.03 * shape.decay);
  noise.connect(highpass).connect(noiseGain).connect(output);
}

function cowbell(ctx: BaseAudioContext, output: AudioNode, time: number, shape: DrumShape): void {
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(1000 * shape.ratio * (0.5 + shape.tone), time);
  bandpass.Q.setValueAtTime(1.2, time);
  const gain = decayGain(ctx, time, 0.45, 0.16 * shape.decay);
  bandpass.connect(gain).connect(output);
  for (const frequency of [540, 800]) {
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(frequency * shape.ratio, time);
    osc.connect(bandpass);
    osc.start(time);
    osc.stop(time + 0.2 * shape.decay);
  }
}

export function triggerClick(
  ctx: BaseAudioContext,
  output: AudioNode,
  time: number,
  accent: boolean,
): void {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 1500 : 1000, time);
  const gain = decayGain(ctx, time, accent ? 0.3 : 0.2, 0.04);
  osc.connect(gain).connect(output);
  osc.start(time);
  osc.stop(time + 0.06);
}

export function triggerVoice(
  ctx: BaseAudioContext,
  output: AudioNode,
  voice: Voice,
  time: number,
  velocity = 1,
  pan = 0,
  sound: DrumParams = { tune: 0, decay: 1, tone: 0.5 },
  send?: { node: AudioNode; gain: number },
): void {
  const shape: DrumShape = {
    ratio: 2 ** (Math.min(12, Math.max(-12, sound.tune)) / 12),
    decay: Math.min(2.5, Math.max(0.25, sound.decay)),
    tone: Math.min(1, Math.max(0, sound.tone)),
  };
  const scaled = ctx.createGain();
  scaled.gain.setValueAtTime(Math.max(0, velocity), time);
  if (pan !== 0) {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.min(1, Math.max(-1, pan)), time);
    scaled.connect(panner);
    panner.connect(output);
  } else {
    scaled.connect(output);
  }
  if (send && send.gain > 0) {
    const sendGain = ctx.createGain();
    sendGain.gain.setValueAtTime(Math.min(1, Math.max(0, send.gain)), time);
    scaled.connect(sendGain).connect(send.node);
  }
  switch (voice) {
    case 'kick':
      kick(ctx, scaled, time, shape);
      break;
    case 'snare':
      snare(ctx, scaled, time, shape);
      break;
    case 'clap':
      clap(ctx, scaled, time, shape);
      break;
    case 'closedHat':
      hat(ctx, scaled, time, 0.05, 7000, shape);
      break;
    case 'openHat':
      hat(ctx, scaled, time, 0.35, 7000, shape);
      break;
    case 'tom':
      tom(ctx, scaled, time, shape);
      break;
    case 'rim':
      rim(ctx, scaled, time, shape);
      break;
    case 'cowbell':
      cowbell(ctx, scaled, time, shape);
      break;
  }
}

export function triggerSynth(
  ctx: BaseAudioContext,
  output: AudioNode,
  midi: number,
  time: number,
  params: SynthParams,
  velocity = 1,
  send?: { node: AudioNode; gain: number },
  gate?: number,
): void {
  const level = Math.min(1, Math.max(0, params.level));
  if (level <= 0 || velocity <= 0) {
    return;
  }
  const osc = ctx.createOscillator();
  osc.type = params.waveform;
  osc.frequency.setValueAtTime(midiToFrequency(midi), time);

  const filter = ctx.createBiquadFilter();
  filter.type = params.filterType ?? 'lowpass';
  const baseCutoff = Math.min(SYNTH_MAX_CUTOFF, Math.max(SYNTH_MIN_CUTOFF, params.cutoff));
  const filterEnv = Math.min(1, Math.max(0, params.filterEnv ?? 0));
  if (filterEnv > 0) {
    const peakCutoff = Math.min(SYNTH_MAX_CUTOFF, baseCutoff * (1 + filterEnv * 4));
    filter.frequency.setValueAtTime(peakCutoff, time);
    filter.frequency.exponentialRampToValueAtTime(
      baseCutoff,
      time + Math.max(0.02, params.decay * 0.7),
    );
  } else {
    filter.frequency.setValueAtTime(baseCutoff, time);
  }
  filter.Q.setValueAtTime(
    Math.min(SYNTH_MAX_RESONANCE, Math.max(SYNTH_MIN_RESONANCE, params.resonance)),
    time,
  );

  const attack = Math.min(SYNTH_MAX_ATTACK, Math.max(SYNTH_MIN_ATTACK, params.attack));
  const decay = Math.min(SYNTH_MAX_DECAY, Math.max(SYNTH_MIN_DECAY, params.decay));
  const gateSeconds =
    typeof gate === 'number' && Number.isFinite(gate) && gate > 0 ? gate : undefined;
  const attackTime =
    gateSeconds === undefined
      ? attack
      : Math.min(attack, Math.max(SYNTH_MIN_ATTACK, gateSeconds * 0.5));
  const release =
    gateSeconds === undefined ? 0 : Math.min(GATE_MAX_RELEASE, Math.max(0.005, gateSeconds * 0.25));
  const endTime =
    gateSeconds === undefined
      ? time + attackTime + decay + 0.05
      : time + Math.max(attackTime, gateSeconds) + release + 0.02;
  const vibratoDepth = Math.min(1, Math.max(0, params.vibratoDepth ?? 0));
  if (vibratoDepth > 0) {
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(Math.min(12, Math.max(0.5, params.vibratoRate ?? 5.5)), time);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(vibratoDepth * 35, time);
    lfo.connect(lfoGain).connect(osc.detune);
    lfo.start(time);
    lfo.stop(endTime);
  }
  const peak = Math.max(0.002, 0.25 * level * Math.min(2, velocity));
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(peak, time + attackTime);
  if (gateSeconds === undefined) {
    gain.gain.exponentialRampToValueAtTime(0.001, time + attackTime + decay);
  } else {
    const holdEnd = time + Math.max(attackTime, gateSeconds);
    gain.gain.setValueAtTime(peak, holdEnd);
    gain.gain.exponentialRampToValueAtTime(0.001, holdEnd + release);
  }

  const lfoTarget = params.lfoTarget ?? 'off';
  const lfoDepth = Math.min(1, Math.max(0, params.lfoDepth ?? 0));
  if (lfoTarget !== 'off' && lfoDepth > 0) {
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(Math.min(10, Math.max(0.1, params.lfoRate ?? 1)), time);
    const lfoGain = ctx.createGain();
    if (lfoTarget === 'cutoff') {
      lfoGain.gain.setValueAtTime(lfoDepth * baseCutoff * 0.8, time);
      lfo.connect(lfoGain).connect(filter.frequency);
    } else {
      lfoGain.gain.setValueAtTime(lfoDepth * peak * 0.5, time);
      lfo.connect(lfoGain).connect(gain.gain);
    }
    lfo.start(time);
    lfo.stop(endTime);
  }
  osc.connect(filter).connect(gain).connect(output);

  if (send && send.gain > 0) {
    const sendGain = ctx.createGain();
    sendGain.gain.setValueAtTime(Math.min(1, Math.max(0, send.gain)), time);
    gain.connect(sendGain).connect(send.node);
  }
  osc.start(time);
  osc.stop(endTime);
}
