import { describe, expect, it } from 'vitest';
import { buildDemoSession, DEMO_SONGS } from '../../src/demo-songs';
import { parseSession } from '../../src/storage';

describe('demo songs', () => {
  it('has unique ids and valid sessions', () => {
    const ids = new Set(DEMO_SONGS.map((song) => song.id));
    expect(ids.size).toBe(DEMO_SONGS.length);
    for (const song of DEMO_SONGS) {
      const session = buildDemoSession(song);
      expect(parseSession({ version: 8, ...session })).not.toBeNull();
      expect(session.pattern.lines.length).toBeGreaterThan(0);
      expect(session.otherPattern.lines.length).toBeGreaterThan(0);
    }
  });
});
