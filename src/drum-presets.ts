import { type DrumSound, type Pattern, VOICES, type Voice } from './pattern';

export interface DrumKit {
  id: string;
  name: string;
  sounds: Record<Voice, DrumSound>;
}

const base = (overrides: Partial<Record<Voice, DrumSound>>): Record<Voice, DrumSound> => ({
  kick: { tune: 0, decay: 1, tone: 0.5 },
  snare: { tune: 0, decay: 1, tone: 0.5 },
  clap: { tune: 0, decay: 1, tone: 0.5 },
  closedHat: { tune: 0, decay: 1, tone: 0.5 },
  openHat: { tune: 0, decay: 1, tone: 0.5 },
  tom: { tune: 0, decay: 1, tone: 0.5 },
  rim: { tune: 0, decay: 1, tone: 0.5 },
  cowbell: { tune: 0, decay: 1, tone: 0.5 },
  ...overrides,
});

export const DRUM_KITS: DrumKit[] = [
  {
    id: '808',
    name: '808',
    sounds: base({
      kick: { tune: -5, decay: 2.1, tone: 0.3 },
      snare: { tune: -2, decay: 0.8, tone: 0.35 },
      clap: { tune: 0, decay: 1.3, tone: 0.45 },
      closedHat: { tune: 3, decay: 0.7, tone: 0.6 },
      openHat: { tune: 2, decay: 1.5, tone: 0.6 },
      tom: { tune: -4, decay: 1.8, tone: 0.35 },
      rim: { tune: 4, decay: 0.6, tone: 0.55 },
      cowbell: { tune: -2, decay: 1.4, tone: 0.45 },
    }),
  },
  {
    id: '909',
    name: '909',
    sounds: base({
      kick: { tune: 2, decay: 0.8, tone: 0.65 },
      snare: { tune: 1, decay: 0.9, tone: 0.7 },
      clap: { tune: 1, decay: 1, tone: 0.65 },
      closedHat: { tune: 0, decay: 0.6, tone: 0.8 },
      openHat: { tune: 0, decay: 1.1, tone: 0.8 },
      tom: { tune: 0, decay: 0.9, tone: 0.65 },
      rim: { tune: 0, decay: 0.8, tone: 0.75 },
      cowbell: { tune: 0, decay: 1, tone: 0.7 },
    }),
  },
  {
    id: 'lofi',
    name: 'Lo-fi',
    sounds: base({
      kick: { tune: -3, decay: 1.5, tone: 0.15 },
      snare: { tune: -1, decay: 1.2, tone: 0.2 },
      clap: { tune: 0, decay: 1.5, tone: 0.25 },
      closedHat: { tune: -2, decay: 1.1, tone: 0.25 },
      openHat: { tune: -2, decay: 1.7, tone: 0.25 },
      tom: { tune: -2, decay: 1.4, tone: 0.2 },
      rim: { tune: -3, decay: 1.2, tone: 0.25 },
      cowbell: { tune: -2, decay: 1.6, tone: 0.25 },
    }),
  },
  {
    id: 'house',
    name: 'House',
    sounds: base({
      kick: { tune: -1, decay: 1.3, tone: 0.55 },
      snare: { tune: 0, decay: 1, tone: 0.55 },
      clap: { tune: 1, decay: 1.1, tone: 0.75 },
      closedHat: { tune: 1, decay: 0.55, tone: 0.85 },
      openHat: { tune: 0, decay: 1.3, tone: 0.8 },
      tom: { tune: 0, decay: 1, tone: 0.6 },
      rim: { tune: 2, decay: 0.7, tone: 0.8 },
      cowbell: { tune: 0, decay: 1, tone: 0.6 },
    }),
  },
  {
    id: 'techno',
    name: 'Techno',
    sounds: base({
      kick: { tune: 1, decay: 1.5, tone: 0.5 },
      snare: { tune: 1, decay: 0.8, tone: 0.75 },
      clap: { tune: 2, decay: 0.9, tone: 0.7 },
      closedHat: { tune: 2, decay: 0.45, tone: 0.9 },
      openHat: { tune: 1, decay: 1, tone: 0.85 },
      tom: { tune: 1, decay: 0.9, tone: 0.65 },
      rim: { tune: 3, decay: 0.6, tone: 0.8 },
      cowbell: { tune: 2, decay: 0.8, tone: 0.7 },
    }),
  },
  {
    id: 'rock',
    name: 'Rock',
    sounds: base({
      kick: { tune: -2, decay: 1.2, tone: 0.55 },
      snare: { tune: 2, decay: 1.1, tone: 0.7 },
      clap: { tune: 0, decay: 0.7, tone: 0.6 },
      closedHat: { tune: 2, decay: 0.5, tone: 0.85 },
      openHat: { tune: 1, decay: 1.2, tone: 0.8 },
      tom: { tune: -1, decay: 1.4, tone: 0.5 },
      rim: { tune: 2, decay: 0.9, tone: 0.7 },
      cowbell: { tune: 1, decay: 0.9, tone: 0.55 },
    }),
  },
  {
    id: 'trap',
    name: 'Trap',
    sounds: base({
      kick: { tune: -6, decay: 2.4, tone: 0.25 },
      snare: { tune: -1, decay: 0.7, tone: 0.35 },
      clap: { tune: 1, decay: 1.1, tone: 0.55 },
      closedHat: { tune: 4, decay: 0.55, tone: 0.8 },
      openHat: { tune: 3, decay: 1.1, tone: 0.75 },
      tom: { tune: -3, decay: 1.6, tone: 0.35 },
      rim: { tune: 4, decay: 0.5, tone: 0.7 },
      cowbell: { tune: -1, decay: 1.2, tone: 0.5 },
    }),
  },
  {
    id: 'dub',
    name: 'Dub',
    sounds: base({
      kick: { tune: -4, decay: 1.8, tone: 0.2 },
      snare: { tune: -2, decay: 1.4, tone: 0.3 },
      clap: { tune: 0, decay: 1.6, tone: 0.4 },
      closedHat: { tune: -1, decay: 1.2, tone: 0.35 },
      openHat: { tune: -1, decay: 1.9, tone: 0.3 },
      tom: { tune: -3, decay: 1.8, tone: 0.25 },
      rim: { tune: -2, decay: 1.3, tone: 0.3 },
      cowbell: { tune: -1, decay: 1.7, tone: 0.35 },
    }),
  },
];

export function applyDrumKit(pattern: Pattern, kitId: string): boolean {
  const kit = DRUM_KITS.find((entry) => entry.id === kitId);
  if (!kit) {
    return false;
  }
  for (const voice of VOICES) {
    pattern.drumSound[voice] = { ...kit.sounds[voice] };
  }
  return true;
}
