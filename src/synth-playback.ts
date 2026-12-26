import { SYNTH_PITCHES, type SynthLine, velocityGain } from './pattern';
import { humanizeOffset, ratchetOffsets, stepTriggers } from './performance';
import { synthParamsForLine, triggerSynth } from './voices';

interface StepHit {
  midi: number;
  velocity: number;
  timeOffset: number;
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
        for (const offset of ratchetOffsets(ratchet, stepDuration)) {
          pitches.push({
            midi,
            velocity: velocityGain(level),
            timeOffset: offset + humanizeOffset(humanize),
          });
        }
      }
    }
  }
  if (pitches.length === 0) {
    return;
  }
  const params = synthParamsForLine(line);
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
    );
  });
}
