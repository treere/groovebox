import { describe, expect, it } from 'vitest';
import { defaultSession, parseSession, STORAGE_VERSION, serializeSession } from '../../src/storage';

describe('storage compatibility hardening', () => {
  it('rejects malformed or unsupported payloads without throwing', () => {
    const bad: unknown[] = [
      null,
      undefined,
      '',
      42,
      [],
      {},
      { version: STORAGE_VERSION + 1, steps: 16, bpm: 120, swing: 0, pattern: {} },
      { version: 1, steps: 16, bpm: 120, swing: 0, pattern: {} },
      { version: STORAGE_VERSION, steps: 15, bpm: 120, swing: 0, pattern: {} },
      { version: STORAGE_VERSION, steps: 16, bpm: Number.NaN, swing: 0, pattern: {} },
      { version: STORAGE_VERSION, steps: 16, bpm: 120, swing: Infinity, pattern: {} },
      { version: STORAGE_VERSION, steps: 16, bpm: 120, swing: 0, volume: 'loud', pattern: {} },
    ];
    for (const payload of bad) {
      expect(() => parseSession(payload)).not.toThrow();
      expect(parseSession(payload)).toBeNull();
    }
  });

  it('clamps volume and preserves defaults for optional fields', () => {
    const session = defaultSession();
    const parsed = parseSession({ ...JSON.parse(serializeSession(session)), volume: 9 });
    expect(parsed).not.toBeNull();
    expect(parsed?.volume).toBe(1);
  });

  it('serialized session always carries current version', () => {
    const raw = JSON.parse(serializeSession(defaultSession())) as { version: number };
    expect(raw.version).toBe(STORAGE_VERSION);
  });
});
