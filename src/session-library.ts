export interface LibraryEntry {
  name: string;
  data: string;
}

export const LIBRARY_KEY = 'groovebox/library';

export function parseLibrary(raw: string | null): LibraryEntry[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (entry): entry is LibraryEntry =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as LibraryEntry).name === 'string' &&
        typeof (entry as LibraryEntry).data === 'string',
    );
  } catch {
    return [];
  }
}

export function serializeLibrary(entries: LibraryEntry[]): string {
  return JSON.stringify(entries);
}

export function upsertLibraryEntry(entries: LibraryEntry[], entry: LibraryEntry): LibraryEntry[] {
  return [...entries.filter((item) => item.name !== entry.name), entry];
}

export function removeLibraryEntry(entries: LibraryEntry[], name: string): LibraryEntry[] {
  return entries.filter((item) => item.name !== name);
}
