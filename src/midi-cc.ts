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

export function parseCcMap(raw: string | null): Record<number, MidiCcTarget> {
  if (!raw) {
    return { ...DEFAULT_CC_MAP };
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { ...DEFAULT_CC_MAP };
    }
    const result: Record<number, MidiCcTarget> = {};
    for (const [key, value] of Object.entries(parsed)) {
      const cc = Number(key);
      if (
        Number.isInteger(cc) &&
        cc >= 0 &&
        cc <= 127 &&
        (value === 'masterVolume' || value === 'synthCutoff' || value === 'synthResonance')
      ) {
        result[cc] = value;
      }
    }
    return Object.keys(result).length > 0 ? result : { ...DEFAULT_CC_MAP };
  } catch {
    return { ...DEFAULT_CC_MAP };
  }
}

export function serializeCcMap(map: Record<number, MidiCcTarget>): string {
  return JSON.stringify(map);
}
