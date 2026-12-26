import { isLineAudible, type Pattern, type StepCount, SYNTH_PITCHES, VOICES } from './pattern';
import { clamp, stepDuration, swingOffset } from './scheduler';
import { synthParamsForLine, triggerSynth, triggerVoice } from './voices';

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

export async function renderSessionWav(options: RenderOptions): Promise<Blob> {
  const loopDuration = options.steps * stepDuration(options.bpm);
  const repeats = Math.max(1, Math.floor(options.repeats));
  const duration = START_DELAY + loopDuration * repeats + TAIL;
  const length = Math.ceil(duration * SAMPLE_RATE);
  const ctx = new OfflineAudioContext(2, length, SAMPLE_RATE);
  const master = ctx.createGain();
  master.gain.value = clamp(options.volume, 0, 1);
  master.connect(ctx.destination);

  for (let repeat = 0; repeat < repeats; repeat++) {
    for (let step = 0; step < options.steps; step++) {
      const time =
        START_DELAY +
        repeat * loopDuration +
        step * stepDuration(options.bpm) +
        (step % 2 === 1 ? swingOffset(options.bpm, options.swing) : 0);
      for (const voice of VOICES) {
        if (options.pattern.drums[voice][step]) {
          triggerVoice(ctx, master, voice, time);
        }
      }
      for (const line of options.pattern.lines) {
        if (!isLineAudible(options.pattern.lines, line)) {
          continue;
        }
        for (let pitch = 0; pitch < SYNTH_PITCHES.length; pitch++) {
          if (line.notes[pitch]?.[step]) {
            const midi = SYNTH_PITCHES[pitch];
            if (midi !== undefined) {
              triggerSynth(
                ctx,
                master,
                midi + 12 * line.octave + line.transpose,
                time,
                synthParamsForLine(line),
              );
            }
          }
        }
      }
    }
  }

  const rendered = await ctx.startRendering();
  return encodeWav(rendered);
}
