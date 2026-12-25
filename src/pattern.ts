export const VOICES = ['kick', 'snare', 'clap', 'closedHat', 'openHat', 'tom'] as const;

export type Voice = (typeof VOICES)[number];

export const VOICE_LABELS: Record<Voice, string> = {
  kick: 'Kick',
  snare: 'Snare',
  clap: 'Clap',
  closedHat: 'Closed Hat',
  openHat: 'Open Hat',
  tom: 'Tom',
};

export const STEPS = 16;

export type Pattern = Record<Voice, boolean[]>;

export interface Preset {
  id: string;
  name: string;
  pattern: Pattern;
}

function row(notation: string): boolean[] {
  if (notation.length !== STEPS) {
    throw new Error(`Pattern row must have ${STEPS} characters, got ${notation.length}`);
  }
  return Array.from(notation, (char) => char === 'x');
}

function pattern(rows: Record<Voice, string>): Pattern {
  return {
    kick: row(rows.kick),
    snare: row(rows.snare),
    clap: row(rows.clap),
    closedHat: row(rows.closedHat),
    openHat: row(rows.openHat),
    tom: row(rows.tom),
  };
}

export function emptyPattern(): Pattern {
  return pattern({
    kick: '................',
    snare: '................',
    clap: '................',
    closedHat: '................',
    openHat: '................',
    tom: '................',
  });
}

export const PRESETS: Preset[] = [
  {
    id: 'four-on-the-floor',
    name: 'Four on the Floor',
    pattern: pattern({
      kick: 'x...x...x...x...',
      snare: '................',
      clap: '....x.......x...',
      closedHat: '..x...x...x...x.',
      openHat: '..............x.',
      tom: '................',
    }),
  },
  {
    id: 'boom-bap',
    name: 'Boom Bap',
    pattern: pattern({
      kick: 'x..x..x...x..x..',
      snare: '....x.......x...',
      clap: '................',
      closedHat: 'x.x.x.x.x.x.x.x.',
      openHat: '..............x.',
      tom: '...........x....',
    }),
  },
];

export function clonePattern(source: Pattern): Pattern {
  return {
    kick: [...source.kick],
    snare: [...source.snare],
    clap: [...source.clap],
    closedHat: [...source.closedHat],
    openHat: [...source.openHat],
    tom: [...source.tom],
  };
}

export function loadPreset(preset: Preset): Pattern {
  return clonePattern(preset.pattern);
}

export function toggleStep(target: Pattern, voice: Voice, step: number): void {
  const current = target[voice][step];
  target[voice][step] = !current;
}
