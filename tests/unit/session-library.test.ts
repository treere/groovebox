import { describe, expect, it } from 'vitest';
import {
  parseLibrary,
  removeLibraryEntry,
  serializeLibrary,
  upsertLibraryEntry,
} from '../../src/session-library';

describe('session library module', () => {
  it('parses and filters entries', () => {
    expect(parseLibrary(null)).toEqual([]);
    expect(parseLibrary('bad')).toEqual([]);
    expect(parseLibrary('[{"name":"a","data":"{}"},{"x":1}]')).toEqual([{ name: 'a', data: '{}' }]);
  });

  it('upserts, removes and round-trips', () => {
    const entries = upsertLibraryEntry([], { name: 'a', data: '1' });
    const updated = upsertLibraryEntry(entries, { name: 'a', data: '2' });
    expect(updated).toEqual([{ name: 'a', data: '2' }]);
    expect(parseLibrary(serializeLibrary(updated))).toEqual(updated);
    expect(removeLibraryEntry(updated, 'a')).toEqual([]);
  });
});
