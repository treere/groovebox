export interface MasterFx {
  eqLow: number;
  eqMid: number;
  eqHigh: number;
  sidechain: number;
}

export const MASTER_FX_KEY = 'groovebox/master-fx';

export const DEFAULT_MASTER_FX: MasterFx = {
  eqLow: 0,
  eqMid: 0,
  eqHigh: 0,
  sidechain: 0,
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function parseMasterFx(raw: string | null): MasterFx {
  if (!raw) {
    return { ...DEFAULT_MASTER_FX };
  }
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    return {
      eqLow: typeof data.eqLow === 'number' ? clamp(data.eqLow, -12, 12) : 0,
      eqMid: typeof data.eqMid === 'number' ? clamp(data.eqMid, -12, 12) : 0,
      eqHigh: typeof data.eqHigh === 'number' ? clamp(data.eqHigh, -12, 12) : 0,
      sidechain: typeof data.sidechain === 'number' ? clamp(data.sidechain, 0, 1) : 0,
    };
  } catch {
    return { ...DEFAULT_MASTER_FX };
  }
}

export function serializeMasterFx(fx: MasterFx): string {
  return JSON.stringify({
    eqLow: clamp(fx.eqLow, -12, 12),
    eqMid: clamp(fx.eqMid, -12, 12),
    eqHigh: clamp(fx.eqHigh, -12, 12),
    sidechain: clamp(fx.sidechain, 0, 1),
  });
}
