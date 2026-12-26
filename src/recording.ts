export type RecordQuantize = 1 | 2 | 4 | 8;
export type MetronomeAccent = 'bar' | 'half' | 'beat' | 'off';

export const RECORD_QUANTIZE_OPTIONS: { value: RecordQuantize; label: string }[] = [
  { value: 1, label: '1/16' },
  { value: 2, label: '1/8' },
  { value: 4, label: '1/4' },
  { value: 8, label: '1/2' },
];

export const METRONOME_ACCENT_OPTIONS: { value: MetronomeAccent; label: string }[] = [
  { value: 'bar', label: 'Bar (16)' },
  { value: 'half', label: 'Half-bar (8)' },
  { value: 'beat', label: 'Every beat' },
  { value: 'off', label: 'Off' },
];

export function quantizeStep(step: number, steps: number, quantize: number): number {
  const q = Math.min(8, Math.max(1, Math.round(quantize)));
  const wrapped = ((Math.round(step) % steps) + steps) % steps;
  return (Math.round(wrapped / q) * q) % steps;
}

export function metronomeAccent(step: number, mode: MetronomeAccent): boolean {
  if (mode === 'off') {
    return false;
  }
  if (mode === 'beat') {
    return true;
  }
  if (mode === 'half') {
    return step % 8 === 0;
  }
  return step % 16 === 0;
}
