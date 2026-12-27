import {
  DEFAULT_NOTE_LENGTH,
  type LfoSync,
  SYNTH_PITCHES,
  type SynthLine,
  velocityGain,
} from './pattern';
import { humanizeOffset, ratchetOffsets, stepTriggers } from './performance';
import { synthParamsForLine, triggerSynth } from './voices';

interface StepHit {
  midi: number;
  velocity: number;
  timeOffset: number;
  length: number;
}

export function lfoRateForSync(sync: LfoSync | undefined, bpm: number, fallback: number): number {
  if (!sync || sync === 'off') {
    return fallback;
  }
  const div = sync === '1/4' ? 1 : sync === '1/8' ? 2 : sync === '1/16' ? 4 : 1;
  const rate = bpm / 60 / div;
  return Math.min(10, Math.max(0.1, rate));
}

export function noteGateSeconds(length: number, stepDuration: number): number | undefined {
  if (!Number.isFinite(length) || length === 1) {
    return undefined;
  }
  return Math.max(0, length * stepDuration);
}

export function triggerLineStep(
  ctx: BaseAudioContext,
  output: AudioNode,
  line: SynthLine,
  step: number,
  time: number,
  stepDuration: number,
  echoSend?: AudioNode,
): void {
  const pitches: StepHit[] = [];
  for (let pitch = 0; pitch < SYNTH_PITCHES.length; pitch++) {
    if (line.notes[pitch]?.[step]) {
      const midi = SYNTH_PITCHES[pitch];
      if (midi !== undefined) {
        const probability = line.probability?.[pitch]?.[step] ?? 100;
        if (!stepTriggers(probability)) {
          continue;
        }
        const level = line.velocity?.[pitch]?.[step] ?? 0;
        const ratchet = line.ratchet?.[pitch]?.[step] ?? 1;
        const humanize = line.humanize?.[pitch]?.[step] ?? 0;
        const length = line.noteLength?.[pitch]?.[step] ?? DEFAULT_NOTE_LENGTH;
        const intervals =
          line.chord === 'major'
            ? [0, 4, 7]
            : line.chord === 'minor'
              ? [0, 3, 7]
              : line.chord === 'fifth'
                ? [0, 7]
                : [0];
        for (const offset of ratchetOffsets(ratchet, stepDuration)) {
          for (const interval of intervals) {
            pitches.push({
              midi: midi + interval,
              velocity: velocityGain(level),
              timeOffset: offset + humanizeOffset(humanize),
              length,
            });
          }
        }
      }
    }
  }
  if (pitches.length === 0) {
    return;
  }
  const params = synthParamsForLine(line);
  params.lfoRate = lfoRateForSync(line.lfoSync, 60 / (stepDuration * 4), params.lfoRate);
  const shift = 12 * line.octave + line.transpose;
  if (line.arp === 'off' || pitches.length === 1) {
    for (const hit of pitches) {
      triggerSynth(
        ctx,
        output,
        hit.midi + shift,
        time,
        params,
        hit.velocity,
        echoSend ? { node: echoSend, gain: line.delaySend ?? 1 } : undefined,
        noteGateSeconds(hit.length, stepDuration),
      );
    }
    return;
  }
  const ordered = [...pitches].sort((a, b) => a.midi - b.midi);
  if (line.arp === 'down') {
    ordered.reverse();
  }
  const spacing = stepDuration / ordered.length;
  ordered.forEach((hit, index) => {
    triggerSynth(
      ctx,
      output,
      hit.midi + shift,
      time + index * spacing,
      params,
      hit.velocity,
      echoSend ? { node: echoSend, gain: line.delaySend ?? 1 } : undefined,
      noteGateSeconds(hit.length, stepDuration),
    );
  });
}
