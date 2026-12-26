import { SYNTH_PITCHES, type SynthLine } from './pattern';
import { synthParamsForLine, triggerSynth } from './voices';

export function triggerLineStep(
  ctx: BaseAudioContext,
  output: AudioNode,
  line: SynthLine,
  step: number,
  time: number,
  stepDuration: number,
): void {
  const pitches: number[] = [];
  for (let pitch = 0; pitch < SYNTH_PITCHES.length; pitch++) {
    if (line.notes[pitch]?.[step]) {
      const midi = SYNTH_PITCHES[pitch];
      if (midi !== undefined) {
        pitches.push(midi);
      }
    }
  }
  if (pitches.length === 0) {
    return;
  }
  const params = synthParamsForLine(line);
  const shift = 12 * line.octave + line.transpose;
  if (line.arp === 'off' || pitches.length === 1) {
    for (const midi of pitches) {
      triggerSynth(ctx, output, midi + shift, time, params);
    }
    return;
  }
  const ordered = [...pitches].sort((a, b) => a - b);
  if (line.arp === 'down') {
    ordered.reverse();
  }
  const spacing = stepDuration / ordered.length;
  ordered.forEach((midi, index) => {
    triggerSynth(ctx, output, midi + shift, time + index * spacing, params);
  });
}
