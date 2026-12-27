import { describe, expect, it } from 'vitest';
import { readFlag, writeFlag } from '../../src/preferences';

describe('preferences flags', () => {
  it('reads defaults, writes and round-trips', () => {
    const data = new Map<string, string>();
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        data.set(key, value);
      },
    };
    expect(readFlag(storage, 'k')).toBe(false);
    expect(readFlag(storage, 'k', true)).toBe(true);
    writeFlag(storage, 'k', true);
    expect(readFlag(storage, 'k')).toBe(true);
    writeFlag(storage, 'k', false);
    expect(readFlag(storage, 'k', true)).toBe(false);
  });
});
