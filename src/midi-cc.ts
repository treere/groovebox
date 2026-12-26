export type MidiCcTarget = 'masterVolume' | 'synthCutoff' | 'synthResonance';

export const DEFAULT_CC_MAP: Record<number, MidiCcTarget> = {
  7: 'masterVolume',
  71: 'synthResonance',
  74: 'synthCutoff',
};

export function ccTarget(cc: number, map: Record<number, MidiCcTarget>): MidiCcTarget | null {
  return map[cc] ?? null;
}

export function ccValueToUnit(value: number): number {
  return Math.min(1, Math.max(0, value / 127));
}
