import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text'],
      include: [
        'src/pattern.ts',
        'src/storage.ts',
        'src/share.ts',
        'src/midi.ts',
        'src/midi-input.ts',
        'src/demo-songs.ts',
        'src/grid-nav.ts',
        'src/zip.ts',
      ],
      thresholds: {
        statements: 55,
        branches: 50,
        functions: 55,
        lines: 55,
      },
    },
  },
});
