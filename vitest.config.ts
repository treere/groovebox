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
        'src/voices.ts',
        'src/synth-bus.ts',
        'src/line-delay.ts',
        'src/synth-playback.ts',
        'src/synth-presets.ts',
        'src/performance.ts',
        'src/recording.ts',
        'src/midi-cc.ts',
        'src/midi-input.ts',
      ],
      thresholds: {
        statements: 75,
        branches: 60,
        functions: 75,
        lines: 75,
      },
    },
  },
});
