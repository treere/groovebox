import { createLineDelay, updateLineDelay } from './line-delay';
import {
  clonePattern,
  type EchoSteps,
  isLineAudible,
  isVoiceAudible,
  type Pattern,
  type SlotId,
  type StepCount,
  VOICES,
  type Voice,
  velocityGain,
} from './pattern';
import { humanizeOffset, ratchetOffsets, stepTriggers } from './performance';
import { playSample } from './samples';
import { clamp, stepDuration, swingHumanizeOffset, swingOffset } from './scheduler';
import { connectMasterLimiter, createMasterEq, createSynthBus } from './synth-bus';
import { triggerLineStep } from './synth-playback';
import { triggerVoice } from './voices';

const SAMPLE_RATE = 44100;
const START_DELAY = 0.05;
const TAIL = 1.5;

export interface RenderOptions {
  steps: StepCount;
  bpm: number;
  swing: number;
  volume: number;
  repeats: number;
  pattern: Pattern;
  otherPattern?: Pattern;
  slots?: Record<SlotId, Pattern>;
  slotSteps?: Record<SlotId, StepCount>;
  slotBpm?: Record<SlotId, number>;
  activeSlot?: SlotId;
  chain?: string;
  echoMix?: number;
  echoFeedback?: number;
  echoSteps?: EchoSteps;
  reverbMix?: number;
  reverbSize?: number;
  chorusMix?: number;
  chorusRate?: number;
  chorusDepth?: number;
  phaserMix?: number;
  phaserRate?: number;
  phaserDepth?: number;
  eqLow?: number;
  eqMid?: number;
  eqHigh?: number;
  sidechain?: number;
  fill?: boolean;
  sampleData?: Record<string, ArrayBuffer>;
}

export function encodeWav(buffer: AudioBuffer): Blob {
  const channels = buffer.numberOfChannels;
  const bytesPerSample = 2;
  const blockAlign = channels * bytesPerSample;
  const dataSize = buffer.length * blockAlign;
  const bytes = new ArrayBuffer(44 + dataSize);
  const view = new DataView(bytes);
  const writeString = (offset: number, text: string): void => {
    for (let i = 0; i < text.length; i++) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  const channelData = Array.from({ length: channels }, (_, c) => buffer.getChannelData(c));
  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let c = 0; c < channels; c++) {
      const sample = Math.max(-1, Math.min(1, channelData[c]?.[i] ?? 0));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([bytes], { type: 'audio/wav' });
}

async function encodeWavAsync(buffer: AudioBuffer): Promise<Blob> {
  if (typeof Worker !== 'undefined') {
    try {
      const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) =>
        buffer.getChannelData(c).slice(),
      );
      const worker = new Worker(new URL('./wav-worker.ts', import.meta.url), { type: 'module' });
      const data = await new Promise<ArrayBuffer>((resolve, reject) => {
        worker.onmessage = (event: MessageEvent<ArrayBuffer>) => resolve(event.data);
        worker.onerror = (event) => reject(new Error(event.message));
        worker.postMessage(
          { channels, sampleRate: buffer.sampleRate },
          channels.map((c) => c.buffer),
        );
      });
      worker.terminate();
      return new Blob([data], { type: 'audio/wav' });
    } catch {
      // Fall back to main-thread encoding.
    }
  }
  return encodeWav(buffer);
}

export async function renderSessionWav(options: RenderOptions): Promise<Blob> {
  const activeSlot: SlotId = options.activeSlot ?? 'a';
  const otherPattern = options.otherPattern ?? options.pattern;
  const slots: Record<SlotId, Pattern> = options.slots ?? {
    a: activeSlot === 'a' ? options.pattern : otherPattern,
    b: activeSlot === 'b' ? options.pattern : otherPattern,
    c: options.pattern,
    d: options.pattern,
  };
  const chainSlots: SlotId[] = [];
  if (options.chain) {
    for (const letter of options.chain) {
      const slot = letter.toLowerCase() as SlotId;
      if ((['a', 'b', 'c', 'd'] as SlotId[]).includes(slot)) {
        chainSlots.push(slot);
      }
    }
  }
  if (chainSlots.length === 0) {
    chainSlots.push(activeSlot);
  }
  const repeats = Math.max(1, Math.floor(options.repeats));
  const loopConfig = (slotId: SlotId): { steps: StepCount; bpm: number; duration: number } => {
    const slotSteps = options.slotSteps?.[slotId] ?? options.steps;
    const slotBpm = options.slotBpm?.[slotId] ?? options.bpm;
    return { steps: slotSteps, bpm: slotBpm, duration: slotSteps * stepDuration(slotBpm) };
  };
  let totalDuration = 0;
  for (let repeat = 0; repeat < repeats; repeat++) {
    for (const slotId of chainSlots) {
      totalDuration += loopConfig(slotId).duration;
    }
  }
  const duration = START_DELAY + totalDuration + TAIL;
  const length = Math.ceil(duration * SAMPLE_RATE);
  const ctx = new OfflineAudioContext(2, length, SAMPLE_RATE);
  const sampleBuffers = new Map<string, AudioBuffer>();
  if (options.sampleData) {
    for (const [id, data] of Object.entries(options.sampleData)) {
      try {
        sampleBuffers.set(id, await ctx.decodeAudioData(data.slice(0)));
      } catch {
        // Ignore undecodable samples; fall back to synthesis.
      }
    }
  }
  const master = ctx.createGain();
  master.gain.value = clamp(options.volume, 0, 1);
  const duck = ctx.createGain();
  duck.gain.value = 1;
  master.connect(duck);
  if (options.eqLow || options.eqMid || options.eqHigh) {
    const eq = createMasterEq(ctx, duck, {
      lowDb: options.eqLow ?? 0,
      midDb: options.eqMid ?? 0,
      highDb: options.eqHigh ?? 0,
    });
    connectMasterLimiter(ctx, eq.high);
  } else {
    connectMasterLimiter(ctx, duck);
  }
  const { synthBus, reverbInput } = createSynthBus(ctx, master, {
    bpm: options.bpm,
    echoMix: options.echoMix,
    echoFeedback: options.echoFeedback,
    echoSteps: options.echoSteps,
    reverbMix: options.reverbMix,
    reverbSize: options.reverbSize,
    chorusMix: options.chorusMix,
    chorusRate: options.chorusRate,
    chorusDepth: options.chorusDepth,
    phaserMix: options.phaserMix,
    phaserRate: options.phaserRate,
    phaserDepth: options.phaserDepth,
  });

  const lineDelays: (ReturnType<typeof createLineDelay> | undefined)[] = [];
  let loopOffset = 0;
  for (let repeat = 0; repeat < repeats; repeat++) {
    for (let chainIndex = 0; chainIndex < chainSlots.length; chainIndex++) {
      const slotId = chainSlots[chainIndex] ?? activeSlot;
      const slotPattern = slots[slotId] ?? options.pattern;
      const config = loopConfig(slotId);
      for (let step = 0; step < config.steps; step++) {
        const time =
          START_DELAY +
          loopOffset +
          step * stepDuration(config.bpm) +
          (step % 2 === 1 ? swingOffset(config.bpm, options.swing) : 0) +
          swingHumanizeOffset(config.bpm, options.swing, step);
        const sidechainAmount = clamp(options.sidechain ?? 0, 0, 1);
        if (
          sidechainAmount > 0 &&
          slotPattern.drums.kick?.[step] &&
          isVoiceAudible(slotPattern, 'kick')
        ) {
          duck.gain.setValueAtTime(1 - sidechainAmount * 0.6, time);
          duck.gain.linearRampToValueAtTime(1, time + 0.18);
        }
        for (const voice of VOICES) {
          if (slotPattern.drums[voice][step] && isVoiceAudible(slotPattern, voice)) {
            const probability = slotPattern.drumProbability?.[voice]?.[step] ?? 100;
            if (!stepTriggers(probability)) {
              continue;
            }
            const level = slotPattern.drumVelocity?.[voice]?.[step] ?? 0;
            const mixVolume = slotPattern.drumMix?.[voice]?.volume ?? 1;
            const ratchet = slotPattern.drumRatchet?.[voice]?.[step] ?? 1;
            const humanize = slotPattern.drumHumanize?.[voice]?.[step] ?? 0;
            const sample = slotPattern.drumSamples?.[voice];
            const sampleBuffer = sample ? sampleBuffers.get(sample.id) : undefined;
            for (const offset of ratchetOffsets(ratchet, stepDuration(config.bpm))) {
              const hitTime = time + offset + humanizeOffset(humanize);
              const pan = slotPattern.drumMix?.[voice]?.pan ?? 0;
              const send = {
                node: reverbInput,
                gain: slotPattern.drumMix?.[voice]?.reverbSend ?? 0,
              };
              if (sample && sampleBuffer) {
                playSample(
                  ctx,
                  master,
                  sampleBuffer,
                  hitTime,
                  velocityGain(level) * mixVolume,
                  pan,
                  sample.start,
                  sample.end,
                  send,
                );
              } else {
                triggerVoice(
                  ctx,
                  master,
                  voice,
                  hitTime,
                  velocityGain(level) * mixVolume,
                  pan,
                  slotPattern.drumSound?.[voice],
                  send,
                );
              }
            }
          }
        }
        if (options.fill && step >= config.steps - 4) {
          const fillStep = step - (config.steps - 4);
          const fillVoices: Voice[] =
            fillStep === 0
              ? ['snare']
              : fillStep === 1
                ? ['snare']
                : fillStep === 2
                  ? ['tom']
                  : ['snare', 'tom'];
          for (const voice of fillVoices) {
            triggerVoice(
              ctx,
              master,
              voice,
              time + fillStep * 0.01,
              velocityGain(1),
              slotPattern.drumMix?.[voice as keyof typeof slotPattern.drumMix]?.pan ?? 0,
              slotPattern.drumSound?.[voice as keyof typeof slotPattern.drumSound],
              {
                node: reverbInput,
                gain:
                  slotPattern.drumMix?.[voice as keyof typeof slotPattern.drumMix]?.reverbSend ?? 0,
              },
            );
          }
        }
        for (let lineIndex = 0; lineIndex < slotPattern.lines.length; lineIndex++) {
          const line = slotPattern.lines[lineIndex];
          if (!line || !isLineAudible(slotPattern.lines, line)) {
            continue;
          }
          const delaySteps = line.delaySteps || options.echoSteps || 3;
          const lineDelay =
            lineDelays[lineIndex] ??
            createLineDelay(
              ctx,
              master,
              config.bpm,
              delaySteps,
              options.echoMix ?? 0,
              options.echoFeedback ?? 0,
            );
          lineDelays[lineIndex] = lineDelay;
          updateLineDelay(
            lineDelay,
            ctx,
            config.bpm,
            delaySteps,
            options.echoMix ?? 0,
            options.echoFeedback ?? 0,
          );
          triggerLineStep(
            ctx,
            synthBus,
            line,
            step,
            time,
            stepDuration(config.bpm),
            lineDelay.input,
          );
        }
      }
      loopOffset += config.duration;
    }
  }

  const rendered = await ctx.startRendering();
  return await encodeWavAsync(rendered);
}

function filterPattern(pattern: Pattern, kind: 'drum' | 'line', index: number): Pattern {
  const copy = clonePattern(pattern);
  if (kind === 'drum') {
    const target = VOICES[index];
    for (const voice of VOICES) {
      if (voice !== target) {
        copy.drums[voice].fill(false);
        copy.drumVelocity[voice].fill(0);
      }
      copy.drumMix[voice] = {
        ...copy.drumMix[voice],
        muted: voice !== target,
        solo: false,
      };
    }
    for (const line of copy.lines) {
      line.muted = true;
      line.solo = false;
    }
  } else {
    for (const voice of VOICES) {
      copy.drums[voice].fill(false);
      copy.drumVelocity[voice].fill(0);
      copy.drumMix[voice] = { ...copy.drumMix[voice], muted: true, solo: false };
    }
    copy.lines.forEach((line, lineIndex) => {
      line.muted = lineIndex !== index;
      line.solo = false;
    });
  }
  return copy;
}

export async function renderStems(options: RenderOptions): Promise<{ name: string; blob: Blob }[]> {
  const stems: { name: string; blob: Blob }[] = [];
  for (let index = 0; index < VOICES.length; index++) {
    const voice = VOICES[index];
    if (!voice) {
      continue;
    }
    const stemOptions: RenderOptions = {
      ...options,
      repeats: 1,
      pattern: filterPattern(options.pattern, 'drum', index),
    };
    if (options.otherPattern) {
      stemOptions.otherPattern = filterPattern(options.otherPattern, 'drum', index);
    }
    if (options.slots) {
      stemOptions.slots = Object.fromEntries(
        Object.entries(options.slots).map(([slot, pattern]) => [
          slot,
          filterPattern(pattern, 'drum', index),
        ]),
      ) as Record<SlotId, Pattern>;
    }
    const blob = await renderSessionWav(stemOptions);
    stems.push({ name: `${voice}.wav`, blob });
  }
  const lineCount = options.pattern.lines.length;
  for (let index = 0; index < lineCount; index++) {
    const stemOptions: RenderOptions = {
      ...options,
      repeats: 1,
      pattern: filterPattern(options.pattern, 'line', index),
    };
    if (options.otherPattern) {
      stemOptions.otherPattern = filterPattern(options.otherPattern, 'line', index);
    }
    if (options.slots) {
      stemOptions.slots = Object.fromEntries(
        Object.entries(options.slots).map(([slot, pattern]) => [
          slot,
          filterPattern(pattern, 'line', index),
        ]),
      ) as Record<SlotId, Pattern>;
    }
    const blob = await renderSessionWav(stemOptions);
    stems.push({ name: `synth-${index + 1}.wav`, blob });
  }
  return stems;
}
