import type { Pattern, StepCount } from './pattern';

export interface CopiedSlot {
  pattern: Pattern;
  steps: StepCount;
  bpm: number;
}

export const CLIPBOARD_KEY = 'groovebox/clipboard';

export function parseCopiedSlot(raw: string | null): CopiedSlot | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as {
      pattern?: Pattern;
      steps?: StepCount;
      bpm?: number;
    };
    if (parsed.pattern && parsed.steps && parsed.bpm) {
      return { pattern: parsed.pattern, steps: parsed.steps, bpm: parsed.bpm };
    }
  } catch {
    return null;
  }
  return null;
}

export function serializeCopiedSlot(slot: CopiedSlot): string {
  return JSON.stringify(slot);
}
