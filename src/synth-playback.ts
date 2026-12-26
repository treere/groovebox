import { SYNTH_PITCHES, type SynthLine, velocityGain } from './pattern';
import { synthParamsForLine, triggerSynth } from './voices';

interface StepHit {
  midi: number;
  velocity: number;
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
        const level = line.velocity?.[pitch]?.[step] ?? 0;
        pitches.push({ midi, velocity: velocityGain(level) });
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
