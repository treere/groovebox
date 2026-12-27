export const PREFERENCE_KEYS = {
  simpleMode: 'groovebox/simple-mode',
  fillArmed: 'groovebox/fill-armed',
  compactGrid: 'groovebox/compact-grid',
  midiClockSync: 'groovebox/midi-sync',
} as const;

export function readFlag(
  storage: Pick<Storage, 'getItem'>,
  key: string,
  fallback = false,
): boolean {
  try {
    const value = storage.getItem(key);
    return value === null ? fallback : value === '1';
  } catch {
    return fallback;
  }
}

export function writeFlag(storage: Pick<Storage, 'setItem'>, key: string, value: boolean): void {
  try {
    storage.setItem(key, value ? '1' : '0');
  } catch {
    // Ignore storage errors.
  }
}
