import {
  DEFAULT_NOTE_LENGTH,
  isLineAudible,
  type Pattern,
  SLOT_IDS,
  type SlotId,
  type StepCount,
  SYNTH_PITCHES,
  VOICES,
  type Voice,
} from './pattern';

const TICKS_PER_QUARTER = 480;
const STEP_TICKS = 120;
const DRUM_NOTES: Record<Voice, number> = {
  kick: 36,
  snare: 38,
  clap: 39,
  closedHat: 42,
  openHat: 46,
  tom: 45,
  rim: 37,
  cowbell: 56,
};

export interface MidiOptions {
  steps: StepCount;
  bpm: number;
  pattern: Pattern;
  otherPattern?: Pattern;
  slots?: Record<SlotId, Pattern>;
  slotSteps?: Record<SlotId, StepCount>;
  slotBpm?: Record<SlotId, number>;
  activeSlot?: SlotId;
  chain?: string;
}

interface MidiEvent {
  tick: number;
  order: number;
  data: number[];
}

function variableLength(value: number): number[] {
  let remaining = Math.max(0, Math.floor(value));
  const bytes = [remaining & 0x7f];
  remaining >>= 7;
  while (remaining > 0) {
    bytes.unshift((remaining & 0x7f) | 0x80);
    remaining >>= 7;
  }
  return bytes;
}

function noteVelocity(level: number): number {
  if (level === 1) {
    return 127;
  }
  if (level === 2) {
    return 45;
  }
  return 100;
}

function synthChannel(lineIndex: number): number {
  const channel = lineIndex % 15;
  return channel >= 9 ? channel + 1 : channel;
}

export function noteOffTickOffset(length: number): number {
  return Math.max(1, Math.round(STEP_TICKS * length) - 10);
}

export function encodeMidi(options: MidiOptions): Uint8Array {
  const activeSlot: SlotId = options.activeSlot ?? 'a';
  const otherPattern = options.otherPattern ?? options.pattern;
  const slots: Record<SlotId, Pattern> = options.slots ?? {
    a: activeSlot === 'a' ? options.pattern : otherPattern,
    b: activeSlot === 'b' ? options.pattern : otherPattern,
    c: options.pattern,
    d: options.pattern,
  };
  const chainSlots: SlotId[] = [];
  for (const letter of options.chain ?? '') {
    const slot = letter.toLowerCase() as SlotId;
    if ((SLOT_IDS as readonly string[]).includes(slot)) {
      chainSlots.push(slot);
    }
  }
  if (chainSlots.length === 0) {
    chainSlots.push(activeSlot);
  }

  const events: MidiEvent[] = [];
  events.push({ tick: 0, order: 0, data: [0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08] });

  let loopOffset = 0;
  chainSlots.forEach((slotId) => {
    const slotPattern = slots[slotId] ?? options.pattern;
    const slotSteps = options.slotSteps?.[slotId] ?? options.steps;
    const slotBpm = options.slotBpm?.[slotId] ?? options.bpm;
    const microseconds = Math.round(60_000_000 / Math.max(1, slotBpm));
    events.push({
      tick: loopOffset,
      order: 0,
      data: [
        0xff,
        0x51,
        0x03,
        (microseconds >> 16) & 0xff,
        (microseconds >> 8) & 0xff,
        microseconds & 0xff,
      ],
    });
    for (let step = 0; step < slotSteps; step++) {
      const tick = loopOffset + step * STEP_TICKS;
      for (const voice of VOICES) {
        if (!slotPattern.drums[voice][step]) {
          continue;
        }
        const level = slotPattern.drumVelocity?.[voice]?.[step] ?? 0;
        const note = DRUM_NOTES[voice];
        events.push({ tick, order: 2, data: [0x99, note, noteVelocity(level)] });
        events.push({ tick: tick + STEP_TICKS - 10, order: 1, data: [0x89, note, 0] });
      }
      slotPattern.lines.forEach((line, lineIndex) => {
        if (!isLineAudible(slotPattern.lines, line)) {
          return;
        }
        const channel = synthChannel(lineIndex);
        for (let pitch = 0; pitch < SYNTH_PITCHES.length; pitch++) {
          if (!line.notes[pitch]?.[step]) {
            continue;
          }
          const midi = SYNTH_PITCHES[pitch];
          if (midi === undefined) {
            continue;
          }
          const shifted = midi + 12 * line.octave + line.transpose;
          const level = line.velocity?.[pitch]?.[step] ?? 0;
          const length = line.noteLength?.[pitch]?.[step] ?? DEFAULT_NOTE_LENGTH;
          events.push({
            tick,
            order: 2,
            data: [0x90 | channel, shifted & 0x7f, noteVelocity(level)],
          });
          events.push({
            tick: tick + noteOffTickOffset(length),
            order: 1,
            data: [0x80 | channel, shifted & 0x7f, 0],
          });
        }
      });
    }
    loopOffset += slotSteps * STEP_TICKS;
  });

  events.sort((a, b) => a.tick - b.tick || a.order - b.order);
  const track: number[] = [];
  let previousTick = 0;
  for (const event of events) {
    track.push(...variableLength(event.tick - previousTick), ...event.data);
    previousTick = event.tick;
  }
  track.push(0x00, 0xff, 0x2f, 0x00);

  const header = [
    0x4d,
    0x54,
    0x68,
    0x64,
    0x00,
    0x00,
    0x00,
    0x06,
    0x00,
    0x00,
    0x00,
    0x01,
    (TICKS_PER_QUARTER >> 8) & 0xff,
    TICKS_PER_QUARTER & 0xff,
  ];
  const trackHeader = [
    0x4d,
    0x54,
    0x72,
    0x6b,
    (track.length >> 24) & 0xff,
    (track.length >> 16) & 0xff,
    (track.length >> 8) & 0xff,
    track.length & 0xff,
  ];
  return Uint8Array.from([...header, ...trackHeader, ...track]);
}
