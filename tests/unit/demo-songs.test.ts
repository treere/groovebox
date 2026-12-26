import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildDemoSession, DEMO_SONGS } from '../../src/demo-songs';
import { emptyDrumSound } from '../../src/pattern';
import { parseSession, STORAGE_VERSION } from '../../src/storage';

describe('demo songs', () => {
  it('has unique ids and valid sessions', () => {
    const ids = new Set(DEMO_SONGS.map((song) => song.id));
    expect(ids.size).toBe(DEMO_SONGS.length);
    for (const song of DEMO_SONGS) {
      const session = buildDemoSession(song);
      expect(parseSession({ version: 8, ...session })).not.toBeNull();
      expect(session.pattern.lines.length).toBeGreaterThan(0);
      expect(session.otherPattern.lines.length).toBeGreaterThan(0);
      expect(session.pattern.drumSound.kick).not.toEqual(emptyDrumSound().kick);
      expect(session.pattern.lines.some((line) => line.filterType !== 'lowpass')).toBe(true);
      expect(session.pattern.lines.some((line) => line.delaySend !== 1)).toBe(true);
      expect(Object.values(session.pattern.drumMix).some((mix) => mix.pan !== 0)).toBe(true);
      expect(Object.values(session.pattern.drumMix).some((mix) => mix.volume !== 1)).toBe(true);
    }
  });

  it('keeps bundled example JSON files in sync with demo songs', () => {
    for (const song of DEMO_SONGS) {
      const path = fileURLToPath(new URL(`../../public/examples/${song.id}.json`, import.meta.url));
      const example = JSON.parse(readFileSync(path, 'utf8'));
      expect(example).toEqual({ version: STORAGE_VERSION, ...buildDemoSession(song) });
    }
  });
});
