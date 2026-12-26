import type { SynthLine, Voice } from './pattern';

const NOISE_SECONDS = 1;
const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

export type SynthWaveform = 'sine' | 'triangle' | 'sawtooth' | 'square';

export interface SynthParams {
  waveform: SynthWaveform;
  cutoff: number;
  decay: number;
  attack: number;
  resonance: number;
  level: number;
  vibratoDepth: number;
  vibratoRate: number;
  filterEnv: number;
}

export function synthParamsForLine(line: SynthLine): SynthParams {
  return {
    waveform: line.waveform,
    cutoff: line.cutoff,
    decay: line.decay,
    attack: line.attack,
    resonance: line.resonance,
    level: line.level,
    vibratoDepth: line.vibratoDepth ?? 0,
    vibratoRate: line.vibratoRate ?? 5.5,
    filterEnv: line.filterEnv ?? 0,
  };
}

export const SYNTH_MIN_CUTOFF = 200;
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

function kick(ctx: BaseAudioContext, output: AudioNode, time: number): void {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(45, time + 0.12);
  const gain = decayGain(ctx, time, 1, 0.35);
  osc.connect(gain).connect(output);
  osc.start(time);
  osc.stop(time + 0.4);
}

function snare(ctx: BaseAudioContext, output: AudioNode, time: number): void {
  const tone = ctx.createOscillator();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(180, time);
  const toneGain = decayGain(ctx, time, 0.4, 0.1);
  tone.connect(toneGain).connect(output);
  tone.start(time);
  tone.stop(time + 0.15);

  const noise = noiseSource(ctx, time, 0.25);
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.setValueAtTime(1500, time);
  const noiseGain = decayGain(ctx, time, 0.8, 0.18);
  noise.connect(highpass).connect(noiseGain).connect(output);
}

function clap(ctx: BaseAudioContext, output: AudioNode, time: number): void {
  const noise = noiseSource(ctx, time, 0.3);
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(1100, time);
  bandpass.Q.setValueAtTime(0.8, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.7, time);
  gain.gain.exponentialRampToValueAtTime(0.05, time + 0.01);
  gain.gain.setValueAtTime(0.7, time + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.05, time + 0.022);
  gain.gain.setValueAtTime(0.7, time + 0.024);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);

  noise.connect(bandpass).connect(gain).connect(output);
}

function hat(
  ctx: BaseAudioContext,
  output: AudioNode,
  time: number,
  duration: number,
  cutoff: number,
): void {
  const noise = noiseSource(ctx, time, duration + 0.05);
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.setValueAtTime(cutoff, time);
  const gain = decayGain(ctx, time, 0.6, duration);
  noise.connect(highpass).connect(gain).connect(output);
}

function tom(ctx: BaseAudioContext, output: AudioNode, time: number): void {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(180, time);
  osc.frequency.exponentialRampToValueAtTime(90, time + 0.15);
  const gain = decayGain(ctx, time, 0.9, 0.3);
  osc.connect(gain).connect(output);
  osc.start(time);
  osc.stop(time + 0.35);
}

function rim(ctx: BaseAudioContext, output: AudioNode, time: number): void {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(820, time);
  const oscGain = decayGain(ctx, time, 0.5, 0.045);
  osc.connect(oscGain).connect(output);
  osc.start(time);
  osc.stop(time + 0.06);

  const noise = noiseSource(ctx, time, 0.06);
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.setValueAtTime(2500, time);
  const noiseGain = decayGain(ctx, time, 0.35, 0.03);
  noise.connect(highpass).connect(noiseGain).connect(output);
}

function cowbell(ctx: BaseAudioContext, output: AudioNode, time: number): void {
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(1000, time);
  bandpass.Q.setValueAtTime(1.2, time);
  const gain = decayGain(ctx, time, 0.45, 0.16);
  bandpass.connect(gain).connect(output);
  for (const frequency of [540, 800]) {
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(frequency, time);
    osc.connect(bandpass);
    osc.start(time);
    osc.stop(time + 0.2);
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
): void {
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
  switch (voice) {
    case 'kick':
      kick(ctx, scaled, time);
      break;
    case 'snare':
      snare(ctx, scaled, time);
      break;
    case 'clap':
      clap(ctx, scaled, time);
      break;
    case 'closedHat':
      hat(ctx, scaled, time, 0.05, 7000);
      break;
    case 'openHat':
      hat(ctx, scaled, time, 0.35, 7000);
      break;
    case 'tom':
      tom(ctx, scaled, time);
      break;
    case 'rim':
      rim(ctx, scaled, time);
      break;
    case 'cowbell':
      cowbell(ctx, scaled, time);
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
): void {
  const level = Math.min(1, Math.max(0, params.level));
  if (level <= 0 || velocity <= 0) {
    return;
  }
  const osc = ctx.createOscillator();
  osc.type = params.waveform;
  osc.frequency.setValueAtTime(midiToFrequency(midi), time);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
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
  const vibratoDepth = Math.min(1, Math.max(0, params.vibratoDepth ?? 0));
  if (vibratoDepth > 0) {
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(Math.min(12, Math.max(0.5, params.vibratoRate ?? 5.5)), time);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(vibratoDepth * 35, time);
    lfo.connect(lfoGain).connect(osc.detune);
    lfo.start(time);
    lfo.stop(time + attack + decay + 0.05);
  }
  const peak = Math.max(0.002, 0.25 * level * Math.min(2, velocity));
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(peak, time + attack);
  gain.gain.exponentialRampToValueAtTime(0.001, time + attack + decay);

  osc.connect(filter).connect(gain).connect(output);
  if (send && send.gain > 0) {
    const sendGain = ctx.createGain();
    sendGain.gain.setValueAtTime(Math.min(1, Math.max(0, send.gain)), time);
    gain.connect(sendGain).connect(send.node);
  }
  osc.start(time);
  osc.stop(time + attack + decay + 0.05);
}
