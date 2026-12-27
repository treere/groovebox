import './style.css';
import qrcode from 'qrcode-generator';
import { buildDemoSession, DEMO_SONGS, demoSongFromUrl } from './demo-songs';
import { applyDrumKit, DRUM_KITS } from './drum-presets';
import { nextDrumFocus, nextSynthFocus } from './grid-nav';
import { createLineDelay, type LineDelay, updateLineDelay } from './line-delay';
import { encodeMidi } from './midi';
import { ccTarget, ccValueToUnit, type MidiCcTarget, parseCcMap, serializeCcMap } from './midi-cc';
import {
  bpmFromClockIntervals,
  drumVoiceForKeyboardKey,
  drumVoiceForMidiNote,
  midiClockIntervalMs,
  synthPitchForMidiNote,
  velocityLevelForMidi,
} from './midi-input';
import {
  addSynthLine,
  CHORD_TYPES,
  clearNotes,
  clonePattern,
  DEFAULT_CHORUS_DEPTH,
  DEFAULT_CHORUS_MIX,
  DEFAULT_CHORUS_RATE,
  DEFAULT_ECHO_FEEDBACK,
  DEFAULT_ECHO_MIX,
  DEFAULT_ECHO_STEPS,
  DEFAULT_HUMANIZE,
  DEFAULT_NOTE_LENGTH,
  DEFAULT_PHASER_DEPTH,
  DEFAULT_PHASER_MIX,
  DEFAULT_PHASER_RATE,
  DEFAULT_PROBABILITY,
  DEFAULT_RATCHET,
  DEFAULT_REVERB_MIX,
  DEFAULT_REVERB_SIZE,
  DEFAULT_STEPS,
  duplicateSynthLine,
  ECHO_STEP_OPTIONS,
  type EchoSteps,
  emptyDrumVelocity,
  emptyPattern,
  isLineAudible,
  isVoiceAudible,
  LFO_SYNC_OPTIONS,
  LFO_TARGETS,
  type LfoSync,
  type LfoTarget,
  MAX_CHORUS_RATE,
  MAX_DRUM_DECAY,
  MAX_DRUM_TUNE,
  MAX_LFO_RATE,
  MAX_PHASER_RATE,
  MAX_RATCHET,
  MAX_REVERB_SIZE,
  MAX_SONG_REPEATS,
  MAX_SYNTH_OCTAVE,
  MAX_SYNTH_TRANSPOSE,
  MAX_VIBRATO_RATE,
  MIN_CHORUS_RATE,
  MIN_DRUM_DECAY,
  MIN_DRUM_TUNE,
  MIN_LFO_RATE,
  MIN_PHASER_RATE,
  MIN_REVERB_SIZE,
  MIN_SYNTH_OCTAVE,
  MIN_SYNTH_TRANSPOSE,
  MIN_VIBRATO_RATE,
  NOTE_LENGTH_OPTIONS,
  normalizeChain,
  normalizeNoteLength,
  type Pattern,
  PRESETS,
  presetDrums,
  randomizeGroove,
  removeSynthLine,
  resizePattern,
  SLOT_IDS,
  type SlotId,
  type SongSection,
  STEP_COUNTS,
  type StepCount,
  SYNTH_ARP_MODES,
  SYNTH_FILTER_TYPES,
  SYNTH_PITCHES,
  type SynthArp,
  type SynthChord,
  type SynthFilterType,
  type SynthLine,
  setDrumStep,
  setSynthStep,
  synthPitchLabel,
  type VelocityLevel,
  VOICE_LABELS,
  VOICES,
  type Voice,
  velocityGain,
} from './pattern';
import { humanizeOffset, ratchetOffsets, stepTriggers } from './performance';
import {
  METRONOME_ACCENT_OPTIONS,
  type MetronomeAccent,
  metronomeAccent,
  quantizeStep,
  RECORD_QUANTIZE_OPTIONS,
  type RecordQuantize,
} from './recording';
import { renderSessionWav, renderStems } from './render';
import { deleteSample, loadSample, playSample, saveSample } from './samples';
import {
  clamp,
  DEFAULT_BPM,
  DEFAULT_SWING,
  MAX_BPM,
  MAX_SWING,
  MIN_BPM,
  MIN_SWING,
  Scheduler,
  stepDuration,
} from './scheduler';
import { buildCompressedShareUrl, buildShareUrl, sessionFromHash } from './share';
import {
  loadSession,
  parseSession,
  type SavedSession,
  saveSession,
  serializeSession,
} from './storage';
import { connectMasterLimiter, createMasterEq, createSynthBus, type MasterEq } from './synth-bus';
import { triggerLineStep } from './synth-playback';
import { applySynthSoundPreset, SYNTH_SOUND_PRESETS } from './synth-presets';
import { makeParamPanel } from './ui';
import {
  createReverbImpulse,
  MASTER_DEFAULT_VOLUME,
  SYNTH_DEFAULT_ATTACK,
  SYNTH_DEFAULT_CUTOFF,
  SYNTH_DEFAULT_DECAY,
  SYNTH_DEFAULT_RESONANCE,
  SYNTH_MAX_ATTACK,
  SYNTH_MAX_CUTOFF,
  SYNTH_MAX_DECAY,
  SYNTH_MAX_RESONANCE,
  SYNTH_MIN_ATTACK,
  SYNTH_MIN_CUTOFF,
  SYNTH_MIN_DECAY,
  SYNTH_MIN_RESONANCE,
  type SynthWaveform,
  synthParamsForLine,
  triggerClick,
  triggerSynth,
  triggerVoice,
} from './voices';
import { createZip } from './zip';

interface AudioState {
  ctx: AudioContext;
  master: GainNode;
  synthBus: GainNode;
  echoInput: GainNode;
  reverbInput: GainNode;
  echoDelay: DelayNode;
  echoWet: GainNode;
  echoFeedback: GainNode;
  reverbConvolver: ConvolverNode;
  reverbWet: GainNode;
  reverbSize: number;
  duck: GainNode;
  masterEq: MasterEq;
  streamDest: MediaStreamAudioDestinationNode;
  chorusDelay: DelayNode;
  chorusWet: GainNode;
  chorusLfo: OscillatorNode;
  chorusLfoGain: GainNode;
  phaserFilters: BiquadFilterNode[];
  phaserWet: GainNode;
  phaserLfo: OscillatorNode;
  phaserLfoGain: GainNode;
  lineDelays: (LineDelay | undefined)[];
  scheduler: Scheduler;
}

interface Snapshot {
  steps: StepCount;
  pattern: Pattern;
  slotPatterns: Record<SlotId, Pattern>;
  slotSteps: Record<SlotId, StepCount>;
  slotBpm: Record<SlotId, number>;
  song: SongSection[];
  activeSlot: SlotId;
  chain: string;
  activeLine: number;
  bpm: number;
  swing: number;
  volume: number;
  echoMix: number;
  echoFeedback: number;
  echoSteps: EchoSteps;
  reverbMix: number;
  reverbSize: number;
  chorusMix: number;
  chorusRate: number;
  chorusDepth: number;
  phaserMix: number;
  phaserRate: number;
  phaserDepth: number;
}

const HISTORY_LIMIT = 50;

const sharedSession = sessionFromHash(window.location.hash);
const demoFromUrl = sharedSession
  ? null
  : demoSongFromUrl(window.location.hash, window.location.search);
const demoSaved = demoFromUrl ? buildDemoSession(demoFromUrl) : null;
const saved = sharedSession ?? demoSaved ?? loadSession();
if (sharedSession) {
  saveSession(sharedSession);
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
}
if (demoSaved) {
  saveSession(demoSaved);
}
let activeSlot: SlotId = saved?.activeSlot ?? 'a';
let slotSteps: Record<SlotId, StepCount> = {
  a: saved?.slotSteps?.a ?? saved?.steps ?? DEFAULT_STEPS,
  b: saved?.slotSteps?.b ?? saved?.steps ?? DEFAULT_STEPS,
  c: saved?.slotSteps?.c ?? saved?.steps ?? DEFAULT_STEPS,
  d: saved?.slotSteps?.d ?? saved?.steps ?? DEFAULT_STEPS,
};
let slotBpm: Record<SlotId, number> = {
  a: saved?.slotBpm?.a ?? saved?.bpm ?? DEFAULT_BPM,
  b: saved?.slotBpm?.b ?? saved?.bpm ?? DEFAULT_BPM,
  c: saved?.slotBpm?.c ?? saved?.bpm ?? DEFAULT_BPM,
  d: saved?.slotBpm?.d ?? saved?.bpm ?? DEFAULT_BPM,
};
let slotPatterns: Record<SlotId, Pattern> = {
  a:
    saved?.slots?.a ??
    (activeSlot === 'a' ? saved?.pattern : saved?.otherPattern) ??
    emptyPattern(slotSteps.a),
  b:
    saved?.slots?.b ??
    (activeSlot === 'b' ? saved?.pattern : saved?.otherPattern) ??
    emptyPattern(slotSteps.b),
  c: saved?.slots?.c ?? emptyPattern(slotSteps.c),
  d: saved?.slots?.d ?? emptyPattern(slotSteps.d),
};
let steps: StepCount = slotSteps[activeSlot] ?? saved?.steps ?? DEFAULT_STEPS;
let pattern = slotPatterns[activeSlot] ?? emptyPattern(steps);
let chain = saved?.chain ?? '';
let song: SongSection[] = (saved?.song ?? []).map((section) => ({ ...section }));
let songSectionIndex = 0;
let songRepeatIndex = 0;
let copiedSlot: { pattern: Pattern; steps: StepCount; bpm: number } | null = null;
try {
  const rawClipboard = localStorage.getItem('groovebox/clipboard');
  if (rawClipboard) {
    const parsedClipboard = JSON.parse(rawClipboard) as {
      pattern?: Pattern;
      steps?: StepCount;
      bpm?: number;
    };
    if (parsedClipboard.pattern && parsedClipboard.steps && parsedClipboard.bpm) {
      copiedSlot = {
        pattern: parsedClipboard.pattern,
        steps: parsedClipboard.steps,
        bpm: parsedClipboard.bpm,
      };
    }
  }
} catch {
  copiedSlot = null;
}
let activeLine = saved ? Math.min(saved.activeLine, pattern.lines.length - 1) : 0;
let volume = saved?.volume ?? MASTER_DEFAULT_VOLUME;
let echoMix = saved?.echoMix ?? DEFAULT_ECHO_MIX;
let echoFeedback = saved?.echoFeedback ?? DEFAULT_ECHO_FEEDBACK;
let echoSteps: EchoSteps = saved?.echoSteps ?? DEFAULT_ECHO_STEPS;
let reverbMix = saved?.reverbMix ?? DEFAULT_REVERB_MIX;
let reverbSize = saved?.reverbSize ?? DEFAULT_REVERB_SIZE;
let chorusMix = saved?.chorusMix ?? DEFAULT_CHORUS_MIX;
let chorusRate = saved?.chorusRate ?? DEFAULT_CHORUS_RATE;
let chorusDepth = saved?.chorusDepth ?? DEFAULT_CHORUS_DEPTH;
let phaserMix = saved?.phaserMix ?? DEFAULT_PHASER_MIX;
let phaserRate = saved?.phaserRate ?? DEFAULT_PHASER_RATE;
let phaserDepth = saved?.phaserDepth ?? DEFAULT_PHASER_DEPTH;
let eqLow = 0;
let eqMid = 0;
let eqHigh = 0;
let sidechainAmount = 0;
try {
  const rawMaster = JSON.parse(localStorage.getItem('groovebox/master-fx') ?? '{}') as Record<
    string,
    unknown
  >;
  if (typeof rawMaster.eqLow === 'number') eqLow = Math.max(-12, Math.min(12, rawMaster.eqLow));
  if (typeof rawMaster.eqMid === 'number') eqMid = Math.max(-12, Math.min(12, rawMaster.eqMid));
  if (typeof rawMaster.eqHigh === 'number') eqHigh = Math.max(-12, Math.min(12, rawMaster.eqHigh));
  if (typeof rawMaster.sidechain === 'number')
    sidechainAmount = Math.max(0, Math.min(1, rawMaster.sidechain));
} catch {
  // Ignore storage errors.
}
function saveMasterFx(): void {
  localStorage.setItem(
    'groovebox/master-fx',
    JSON.stringify({ eqLow, eqMid, eqHigh, sidechain: sidechainAmount }),
  );
}
let velocityBrush: VelocityLevel = 0;
let fillArmed = false;
try {
  fillArmed = localStorage.getItem('groovebox/fill-armed') === '1';
} catch {
  fillArmed = false;
}
let sessionName = '';
try {
  sessionName = localStorage.getItem('groovebox/session-name') ?? '';
} catch {
  sessionName = '';
}
let simpleMode = false;
try {
  simpleMode = localStorage.getItem('groovebox/simple-mode') === '1';
  if (new URLSearchParams(window.location.search).get('simple') === '1') {
    simpleMode = true;
  }
} catch {
  simpleMode = false;
}
let compactGrid = false;
try {
  const savedCompact = localStorage.getItem('groovebox/compact-grid');
  compactGrid =
    savedCompact === '1' ||
    (savedCompact === null && window.matchMedia('(max-width: 700px)').matches);
} catch {
  compactGrid = false;
}
const perfBrush = {
  probability: DEFAULT_PROBABILITY,
  ratchet: DEFAULT_RATCHET,
  humanize: DEFAULT_HUMANIZE,
};
let selectedSynth: { pitch: number; step: number } | null = null;
const sampleBuffers = new Map<string, AudioBuffer>();
let sampleVoice: Voice = 'kick';
let chainPosition = 0;
let chainStarted = false;
let audio: AudioState | null = null;
interface MidiInputLike {
  onmidimessage: ((event: { data?: Uint8Array | null }) => void) | null;
}

interface MidiOutputLike {
  send: (data: number[]) => void;
}

interface MidiAccessLike {
  inputs: Map<string, MidiInputLike>;
  outputs: Map<string, MidiOutputLike>;
  onstatechange: (() => void) | null;
}

let playing = false;
let metronomeOn = false;
let recordQuantize: RecordQuantize = 1;
let metronomeAccentMode: MetronomeAccent = 'bar';
try {
  const savedQuantize = Number(localStorage.getItem('groovebox/record-quantize'));
  if (savedQuantize === 1 || savedQuantize === 2 || savedQuantize === 4 || savedQuantize === 8) {
    recordQuantize = savedQuantize;
  }
  const savedAccent = localStorage.getItem('groovebox/metronome-accent');
  if (
    savedAccent === 'bar' ||
    savedAccent === 'half' ||
    savedAccent === 'beat' ||
    savedAccent === 'off'
  ) {
    metronomeAccentMode = savedAccent;
  }
} catch {
  // Ignore storage errors.
}
let recording = false;
let midiEnabled = false;
let midiAccess: MidiAccessLike | null = null;
let midiClockTimer: number | null = null;
let midiCcMap: Record<number, MidiCcTarget> = parseCcMap(localStorage.getItem('groovebox/midi-cc'));
let midiClockSync = localStorage.getItem('groovebox/midi-sync') === '1';
let midiClockLastTime = 0;
let midiClockIntervals: number[] = [];
let midiClockPulseCount = 0;
let midiLearnArmed = false;
let midiLearnTarget: MidiCcTarget | null = null;
const undoStack: Snapshot[] = [];
let redoStack: Snapshot[] = [];

const savedTheme = localStorage.getItem('groovebox/theme');
if (savedTheme === 'light') {
  document.documentElement.dataset.theme = 'light';
}

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) {
  throw new Error('Missing #app element');
}

root.innerHTML = '';
const shell = document.createElement('div');
shell.className = 'shell';
root.append(shell);

const header = document.createElement('header');
header.className = 'header';
shell.append(header);

const title = document.createElement('h1');
title.textContent = 'Groovebox';
header.append(title);

const controls = document.createElement('div');
controls.className = 'controls';
header.append(controls);

const playButton = document.createElement('button');
playButton.type = 'button';
playButton.className = 'play';
playButton.title = 'Play / Stop (Space)';
playButton.setAttribute('aria-keyshortcuts', 'Space');
playButton.textContent = 'Play';
controls.append(playButton);

const undoButton = document.createElement('button');
undoButton.type = 'button';
undoButton.className = 'history-button undo-button';
undoButton.textContent = 'Undo';
undoButton.title = 'Undo (Ctrl+Z)';
undoButton.disabled = true;
controls.append(undoButton);

const redoButton = document.createElement('button');
redoButton.type = 'button';
redoButton.className = 'history-button redo-button';
redoButton.textContent = 'Redo';
redoButton.title = 'Redo (Ctrl+Shift+Z)';
redoButton.disabled = true;
controls.append(redoButton);

undoButton.addEventListener('click', () => undo());
redoButton.addEventListener('click', () => redo());

const clickButton = document.createElement('button');
clickButton.type = 'button';
clickButton.className = 'history-button click-button';
clickButton.textContent = 'Click';
clickButton.title = 'Metronome click';
clickButton.title = 'Metronome click on beats';
clickButton.setAttribute('aria-pressed', 'false');
controls.append(clickButton);
clickButton.addEventListener('click', () => {
  metronomeOn = !metronomeOn;
  clickButton.classList.toggle('active', metronomeOn);
  clickButton.setAttribute('aria-pressed', String(metronomeOn));
});

const recordButton = document.createElement('button');
recordButton.type = 'button';
recordButton.className = 'history-button record-button';
recordButton.textContent = 'Rec';
recordButton.title = 'Record MIDI notes into the active pattern while playing';
recordButton.setAttribute('aria-label', 'Rec — record MIDI input');
recordButton.setAttribute('aria-pressed', 'false');
controls.append(recordButton);
recordButton.addEventListener('click', () => {
  recording = !recording;
  recordButton.classList.toggle('active', recording);
  recordButton.setAttribute('aria-pressed', String(recording));
  if (recording && !playing) {
    void togglePlayback();
  }
});

const midiButton = document.createElement('button');
midiButton.type = 'button';
midiButton.className = 'history-button midi-button';
midiButton.textContent = 'MIDI';
midiButton.title = 'Enable Web MIDI input (drums on GM notes, synth notes on active line)';
midiButton.setAttribute('aria-label', 'Toggle MIDI input');
midiButton.setAttribute('aria-pressed', 'false');
controls.append(midiButton);

const midiLearnButton = document.createElement('button');
midiLearnButton.type = 'button';
midiLearnButton.className = 'history-button midi-learn-button';
midiLearnButton.textContent = 'CC Learn';
midiLearnButton.title = 'Learn MIDI CC mappings';
midiLearnButton.title =
  'MIDI CC learn: click Learn, touch a control (Volume, Cutoff, Resonance), then move a MIDI CC knob';
midiLearnButton.setAttribute('aria-label', 'MIDI CC learn');
midiLearnButton.setAttribute('aria-pressed', 'false');
controls.append(midiLearnButton);

const midiSyncButton = document.createElement('button');
midiSyncButton.type = 'button';
midiSyncButton.className = 'history-button midi-sync-button';
midiSyncButton.textContent = 'Sync';
midiSyncButton.title = 'Sync tempo and transport to incoming MIDI clock';
midiSyncButton.title = 'Sync tempo and transport to incoming MIDI clock (24 PPQN)';
midiSyncButton.setAttribute('aria-label', 'Toggle MIDI clock sync');
midiSyncButton.setAttribute('aria-pressed', String(midiClockSync));
if (midiClockSync) {
  midiSyncButton.classList.add('active');
}
controls.append(midiSyncButton);

const themeButton = document.createElement('button');
themeButton.type = 'button';
themeButton.className = 'history-button theme-button';
themeButton.textContent = 'Theme';
themeButton.title = 'Toggle light/dark theme';
themeButton.setAttribute('aria-label', 'Toggle theme');
controls.append(themeButton);
themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  if (next === 'light') {
    document.documentElement.dataset.theme = 'light';
  } else {
    delete document.documentElement.dataset.theme;
  }
  localStorage.setItem('groovebox/theme', next);
});

const shortcutsButton = document.createElement('button');
shortcutsButton.type = 'button';
shortcutsButton.className = 'history-button shortcuts-button';
shortcutsButton.textContent = '?';
shortcutsButton.title = 'Keyboard shortcuts';
shortcutsButton.setAttribute('aria-label', 'Keyboard shortcuts');
controls.append(shortcutsButton);

const simpleModeButton = document.createElement('button');
simpleModeButton.type = 'button';
simpleModeButton.className = 'history-button simple-mode-button';
simpleModeButton.textContent = 'Simple';
simpleModeButton.title = 'Toggle Simple mode (hide advanced controls)';
simpleModeButton.setAttribute('aria-label', 'Toggle Simple mode');
simpleModeButton.setAttribute('aria-pressed', String(simpleMode));
if (simpleMode) {
  simpleModeButton.classList.add('active');
}
controls.append(simpleModeButton);
shell.classList.toggle('simple-mode', simpleMode);
simpleModeButton.addEventListener('click', () => {
  simpleMode = !simpleMode;
  shell.classList.toggle('simple-mode', simpleMode);
  simpleModeButton.classList.toggle('active', simpleMode);
  simpleModeButton.setAttribute('aria-pressed', String(simpleMode));
  localStorage.setItem('groovebox/simple-mode', simpleMode ? '1' : '0');
});

const fillButton = document.createElement('button');
fillButton.type = 'button';
fillButton.className = 'history-button fill-button';
fillButton.textContent = 'Fill';
fillButton.title = 'Play a drum fill on the last beat of each loop';
fillButton.setAttribute('aria-label', 'Fill — add drum fill on last beat');
fillButton.setAttribute('aria-pressed', String(fillArmed));
if (fillArmed) {
  fillButton.classList.add('active');
}
fillButton.addEventListener('click', () => {
  fillArmed = !fillArmed;
  fillButton.classList.toggle('active', fillArmed);
  fillButton.setAttribute('aria-pressed', String(fillArmed));
  localStorage.setItem('groovebox/fill-armed', fillArmed ? '1' : '0');
});

function makeControl(
  labelText: string,
  input: HTMLInputElement | HTMLSelectElement,
  readout?: HTMLOutputElement,
): HTMLDivElement {
  const group = document.createElement('div');
  group.className = 'control';
  const label = document.createElement('span');
  label.className = 'control-label';
  label.textContent = labelText;
  group.append(label, input);
  if (readout) {
    group.append(readout);
  }
  controls.append(group);
  return group;
}

const bpmInput = document.createElement('input');
bpmInput.type = 'range';
bpmInput.min = String(MIN_BPM);
bpmInput.max = String(MAX_BPM);
bpmInput.step = '1';
bpmInput.value = String(slotBpm[activeSlot] ?? saved?.bpm ?? DEFAULT_BPM);
bpmInput.setAttribute('aria-label', 'Tempo in BPM');
const bpmReadout = document.createElement('output');
bpmReadout.textContent = `${slotBpm[activeSlot] ?? saved?.bpm ?? DEFAULT_BPM} BPM`;
const tempoGroup = makeControl('Tempo', bpmInput, bpmReadout);

const bpmNumber = document.createElement('input');
bpmNumber.type = 'number';
bpmNumber.min = String(MIN_BPM);
bpmNumber.max = String(MAX_BPM);
bpmNumber.step = '1';
bpmNumber.value = String(slotBpm[activeSlot] ?? saved?.bpm ?? DEFAULT_BPM);
bpmNumber.className = 'bpm-number';
bpmNumber.setAttribute('aria-label', 'Numeric tempo in BPM');
tempoGroup.append(bpmNumber);

function setBpm(value: number): void {
  const clamped = Math.round(clamp(value, MIN_BPM, MAX_BPM));
  bpmInput.value = String(clamped);
  bpmNumber.value = String(clamped);
  bpmReadout.textContent = `${clamped} BPM`;
  slotBpm[activeSlot] = clamped;
  audio?.scheduler.setBpm(clamped);
  updateEchoAudio();
  persist();
}

bpmInput.addEventListener('input', () => {
  setBpm(currentBpm());
});

bpmNumber.addEventListener('input', () => {
  if (bpmNumber.value.trim() === '') {
    return;
  }
  const raw = Number(bpmNumber.value);
  if (!Number.isFinite(raw) || !Number.isInteger(raw) || raw < MIN_BPM || raw > MAX_BPM) {
    return;
  }
  setBpm(raw);
});

bpmNumber.addEventListener('change', () => {
  if (bpmNumber.value.trim() === '') {
    bpmNumber.value = String(currentBpm());
    return;
  }
  const raw = Number(bpmNumber.value);
  if (!Number.isFinite(raw)) {
    bpmNumber.value = String(currentBpm());
    return;
  }
  setBpm(raw);
  bpmNumber.value = bpmInput.value;
});

const tapButton = document.createElement('button');
tapButton.type = 'button';
tapButton.className = 'tap-button';
tapButton.textContent = 'Tap';
tapButton.title = 'Tap tempo';
tapButton.setAttribute('aria-label', 'Tap tempo');
tempoGroup.append(tapButton);

const tapTimes: number[] = [];
const TAP_RESET_MS = 2000;
const TAP_HISTORY = 5;

function applyTempoFromTap(bpm: number): void {
  setBpm(bpm);
}

tapButton.addEventListener('click', () => {
  const now = performance.now();
  const last = tapTimes[tapTimes.length - 1];
  if (last !== undefined && now - last > TAP_RESET_MS) {
    tapTimes.length = 0;
  }
  tapTimes.push(now);
  if (tapTimes.length > TAP_HISTORY) {
    tapTimes.shift();
  }
  if (tapTimes.length >= 2) {
    let total = 0;
    for (let i = 1; i < tapTimes.length; i++) {
      total += (tapTimes[i] ?? 0) - (tapTimes[i - 1] ?? 0);
    }
    const average = total / (tapTimes.length - 1);
    if (average > 0) {
      applyTempoFromTap(60000 / average);
    }
  }
});

const swingInput = document.createElement('input');
swingInput.type = 'range';
swingInput.min = String(MIN_SWING);
swingInput.max = String(MAX_SWING);
swingInput.step = '1';
swingInput.value = String(saved?.swing ?? DEFAULT_SWING);
swingInput.setAttribute('aria-label', 'Swing percentage');
const swingReadout = document.createElement('output');
swingReadout.textContent = `${saved?.swing ?? DEFAULT_SWING}%`;
const swingGroup = makeControl('Swing', swingInput, swingReadout);

const volumeInput = document.createElement('input');
volumeInput.type = 'range';
volumeInput.min = '0';
volumeInput.max = '100';
volumeInput.step = '1';
volumeInput.value = String(Math.round(volume * 100));
volumeInput.setAttribute('aria-label', 'Volume');
volumeInput.dataset.midiTarget = 'masterVolume';
const volumeReadout = document.createElement('output');
volumeReadout.textContent = `${Math.round(volume * 100)}%`;
const volumeGroup = makeControl('Volume', volumeInput, volumeReadout);

volumeInput.addEventListener('input', () => {
  const percent = clamp(Number(volumeInput.value), 0, 100);
  volume = percent / 100;
  volumeReadout.textContent = `${Math.round(percent)}%`;
  if (audio) {
    audio.master.gain.value = volume;
  }
  persist();
});

const stepsGroup = document.createElement('div');
stepsGroup.className = 'control';
const stepsLabel = document.createElement('span');
stepsLabel.className = 'control-label';
stepsLabel.textContent = 'Steps';
const stepsRow = document.createElement('div');
stepsRow.className = 'preset-row steps-row';
stepsGroup.append(stepsLabel, stepsRow);
controls.append(stepsGroup);

const stepCountButtons = new Map<StepCount, HTMLButtonElement>();
for (const count of STEP_COUNTS) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'preset step-count';
  button.textContent = String(count);
  button.dataset.steps = String(count);
  button.addEventListener('click', () => changeSteps(count));
  stepsRow.append(button);
  stepCountButtons.set(count, button);
}

const songSelect = document.createElement('select');
songSelect.setAttribute('aria-label', 'Demo song');
const songPlaceholder = document.createElement('option');
songPlaceholder.value = '';
songPlaceholder.textContent = 'Load example…';
songPlaceholder.disabled = true;
songPlaceholder.selected = true;
songSelect.append(songPlaceholder);
for (const song of DEMO_SONGS) {
  const option = document.createElement('option');
  option.value = song.id;
  option.textContent = song.name;
  option.title = song.description;
  songSelect.append(option);
}
songSelect.addEventListener('change', () => {
  const song = DEMO_SONGS.find((entry) => entry.id === songSelect.value);
  if (song) {
    recordHistory();
    applySession(buildDemoSession(song), false);
  }
  songSelect.value = '';
});
const songGroup = document.createElement('label');
songGroup.className = 'control';
const songLabel = document.createElement('span');
songLabel.className = 'control-label';
songLabel.textContent = 'Examples';
songGroup.append(songLabel, songSelect);

const slotGroup = document.createElement('div');
slotGroup.className = 'control';
const slotLabel = document.createElement('span');
slotLabel.className = 'control-label';
slotLabel.textContent = 'Pattern';
const slotRow = document.createElement('div');
slotRow.className = 'preset-row slot-row';
const slotButtons = new Map<SlotId, HTMLButtonElement>();
for (const slot of SLOT_IDS) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'preset slot-button';
  button.textContent = slot.toUpperCase();
  button.dataset.slot = slot;
  button.setAttribute('aria-label', `Pattern slot ${slot.toUpperCase()}`);
  button.addEventListener('click', () => chooseSlot(slot));
  slotRow.append(button);
  slotButtons.set(slot, button);
}
slotGroup.append(slotLabel, slotRow);

const chainInput = document.createElement('input');
chainInput.type = 'text';
chainInput.className = 'chain-input';
chainInput.maxLength = 8;
chainInput.placeholder = 'A B C D';
chainInput.value = chain;
chainInput.setAttribute('aria-label', 'Song chain');
let chainEditRecorded = false;
chainInput.addEventListener('input', () => {
  if (!chainEditRecorded) {
    recordHistory();
    chainEditRecorded = true;
  }
  chain = normalizeChain(chainInput.value);
  chainPosition = 0;
  chainStarted = false;
  renderChainChips();
});
chainInput.addEventListener('change', () => {
  if (!chainEditRecorded) {
    recordHistory();
  }
  chain = normalizeChain(chainInput.value);
  chainInput.value = chain;
  chainPosition = 0;
  chainStarted = false;
  chainEditRecorded = false;
  persist();
});
const chainGroup = document.createElement('div');
chainGroup.className = 'control';
const chainLabel = document.createElement('span');
chainLabel.className = 'control-label';
chainLabel.textContent = 'Chain';
chainGroup.append(chainLabel, chainInput);

const songMenu = document.createElement('details');
songMenu.className = 'menu song-menu';
const songSummary = document.createElement('summary');
songSummary.className = 'menu-toggle';
songSummary.textContent = 'Song mode';
const songPanel = document.createElement('div');
songPanel.className = 'menu-panel song-panel';
const songHint = document.createElement('p');
songHint.className = 'song-hint';
songHint.textContent = 'Sections play in order with repeats; when present they replace Chain.';
const songSections = document.createElement('div');
songSections.className = 'song-sections';
const songAddRow = document.createElement('div');
songAddRow.className = 'song-add-row';
const songAddSlot = document.createElement('select');
songAddSlot.setAttribute('aria-label', 'New song section slot');
for (const slot of SLOT_IDS) {
  const option = document.createElement('option');
  option.value = slot;
  option.textContent = slot.toUpperCase();
  songAddSlot.append(option);
}
const songAddRepeats = document.createElement('input');
songAddRepeats.type = 'number';
songAddRepeats.min = '1';
songAddRepeats.max = String(MAX_SONG_REPEATS);
songAddRepeats.value = '1';
songAddRepeats.setAttribute('aria-label', 'New song section repeats');
const songAddButton = document.createElement('button');
songAddButton.type = 'button';
songAddButton.className = 'preset song-add';
songAddButton.textContent = 'Add section';
const songClearButton = document.createElement('button');
songClearButton.type = 'button';
songClearButton.className = 'preset song-clear';
songClearButton.textContent = 'Clear';
songAddRow.append(songAddSlot, songAddRepeats, songAddButton, songClearButton);
songPanel.append(songHint, songSections, songAddRow);
songMenu.append(songSummary, songPanel);

function renderSongSections(): void {
  songSections.replaceChildren();
  songSummary.textContent = song.length > 0 ? `Song mode (${song.length})` : 'Song mode';
  if (song.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'song-empty';
    empty.textContent = 'No song sections yet.';
    songSections.append(empty);
    return;
  }
  song.forEach((section, index) => {
    const row = document.createElement('div');
    row.className = 'song-row';
    const slotSelect = document.createElement('select');
    slotSelect.setAttribute('aria-label', `Song section ${index + 1} slot`);
    for (const slot of SLOT_IDS) {
      const option = document.createElement('option');
      option.value = slot;
      option.textContent = slot.toUpperCase();
      slotSelect.append(option);
    }
    slotSelect.value = section.slot;
    slotSelect.addEventListener('change', () => {
      recordHistory();
      section.slot = slotSelect.value as SlotId;
      resetSongPlayback();
      persist();
      updateHistoryButtons();
    });
    const repeatsInput = document.createElement('input');
    repeatsInput.type = 'number';
    repeatsInput.min = '1';
    repeatsInput.max = String(MAX_SONG_REPEATS);
    repeatsInput.value = String(section.repeats);
    repeatsInput.setAttribute('aria-label', `Song section ${index + 1} repeats`);
    repeatsInput.addEventListener('change', () => {
      recordHistory();
      section.repeats = Math.min(
        MAX_SONG_REPEATS,
        Math.max(1, Math.round(Number(repeatsInput.value) || 1)),
      );
      repeatsInput.value = String(section.repeats);
      resetSongPlayback();
      persist();
      updateHistoryButtons();
    });
    const up = document.createElement('button');
    up.type = 'button';
    up.className = 'preset song-move';
    up.textContent = '↑';
    up.setAttribute('aria-label', `Move section ${index + 1} up`);
    up.disabled = index === 0;
    up.addEventListener('click', () => {
      if (index === 0) {
        return;
      }
      recordHistory();
      const previous = song[index - 1];
      if (previous) {
        song[index - 1] = section;
        song[index] = previous;
      }
      resetSongPlayback();
      renderSongSections();
      persist();
      updateHistoryButtons();
    });
    const down = document.createElement('button');
    down.type = 'button';
    down.className = 'preset song-move';
    down.textContent = '↓';
    down.setAttribute('aria-label', `Move section ${index + 1} down`);
    down.disabled = index === song.length - 1;
    down.addEventListener('click', () => {
      if (index === song.length - 1) {
        return;
      }
      recordHistory();
      const next = song[index + 1];
      if (next) {
        song[index + 1] = section;
        song[index] = next;
      }
      resetSongPlayback();
      renderSongSections();
      persist();
      updateHistoryButtons();
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'preset song-remove';
    remove.textContent = '✕';
    remove.setAttribute('aria-label', `Remove section ${index + 1}`);
    remove.addEventListener('click', () => {
      recordHistory();
      song.splice(index, 1);
      resetSongPlayback();
      renderSongSections();
      persist();
      updateHistoryButtons();
    });
    row.append(slotSelect, repeatsInput, up, down, remove);
    songSections.append(row);
  });
}

songAddButton.addEventListener('click', () => {
  if (song.length >= 32) {
    return;
  }
  recordHistory();
  song.push({
    slot: songAddSlot.value as SlotId,
    repeats: Math.min(MAX_SONG_REPEATS, Math.max(1, Math.round(Number(songAddRepeats.value) || 1))),
  });
  songAddRepeats.value = '1';
  resetSongPlayback();
  renderSongSections();
  persist();
  updateHistoryButtons();
});

songClearButton.addEventListener('click', () => {
  if (song.length === 0) {
    return;
  }
  recordHistory();
  song = [];
  resetSongPlayback();
  renderSongSections();
  persist();
  updateHistoryButtons();
});

const chainChips = document.createElement('div');
chainChips.className = 'chain-chips';
chainChips.setAttribute('role', 'group');
chainChips.setAttribute('aria-label', 'Song chain steps');
chainGroup.append(chainChips);

function renderChainChips(): void {
  chainChips.replaceChildren();
  for (let index = 0; index < chain.length; index++) {
    const letter = chain[index] ?? '';
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chain-chip';
    chip.textContent = letter;
    chip.title = `Remove ${letter} from chain`;
    chip.setAttribute('aria-label', `Remove slot ${letter} from chain`);
    chip.addEventListener('click', () => {
      recordHistory();
      chain = `${chain.slice(0, index)}${chain.slice(index + 1)}`;
      chainInput.value = chain;
      chainPosition = 0;
      chainStarted = false;
      renderChainChips();
      persist();
      updateHistoryButtons();
    });
    chainChips.append(chip);
  }
}

const velocitySelect = document.createElement('select');
velocitySelect.setAttribute('aria-label', 'Velocity brush');
for (const option of [
  { value: 'normal', label: 'Normal' },
  { value: 'accent', label: 'Accent' },
  { value: 'ghost', label: 'Ghost' },
]) {
  const element = document.createElement('option');
  element.value = option.value;
  element.textContent = option.label;
  velocitySelect.append(element);
}
velocitySelect.value = 'normal';
velocitySelect.addEventListener('change', () => {
  velocityBrush = velocitySelect.value === 'accent' ? 1 : velocitySelect.value === 'ghost' ? 2 : 0;
});
const velocityGroup = document.createElement('label');
velocityGroup.className = 'control';
const velocityLabel = document.createElement('span');
velocityLabel.className = 'control-label';
velocityLabel.textContent = 'Velocity';
velocityGroup.append(velocityLabel, velocitySelect);

const quantizeSelect = document.createElement('select');
quantizeSelect.setAttribute('aria-label', 'Record quantize');
for (const option of RECORD_QUANTIZE_OPTIONS) {
  const element = document.createElement('option');
  element.value = String(option.value);
  element.textContent = option.label;
  quantizeSelect.append(element);
}
quantizeSelect.value = String(recordQuantize);
quantizeSelect.addEventListener('change', () => {
  recordQuantize = Number(quantizeSelect.value) as RecordQuantize;
  localStorage.setItem('groovebox/record-quantize', String(recordQuantize));
});
const quantizeGroup = document.createElement('label');
quantizeGroup.className = 'control';
const quantizeLabel = document.createElement('span');
quantizeLabel.className = 'control-label';
quantizeLabel.textContent = 'Quantize';
quantizeGroup.append(quantizeLabel, quantizeSelect);

const accentSelect = document.createElement('select');
accentSelect.setAttribute('aria-label', 'Metronome accent');
for (const option of METRONOME_ACCENT_OPTIONS) {
  const element = document.createElement('option');
  element.value = option.value;
  element.textContent = option.label;
  accentSelect.append(element);
}
accentSelect.value = metronomeAccentMode;
accentSelect.addEventListener('change', () => {
  metronomeAccentMode = accentSelect.value as MetronomeAccent;
  localStorage.setItem('groovebox/metronome-accent', metronomeAccentMode);
});
const accentGroup = document.createElement('label');
accentGroup.className = 'control';
const accentLabel = document.createElement('span');
accentLabel.className = 'control-label';
accentLabel.textContent = 'Accent';
accentGroup.append(accentLabel, accentSelect);

const recordingGroup = document.createElement('div');
recordingGroup.className = 'toolbar-group';
recordingGroup.append(quantizeGroup, accentGroup);

const drumTools = document.createElement('div');
drumTools.className = 'section-tools';

const drumPresetSelect = document.createElement('select');
drumPresetSelect.className = 'drum-preset-select';
drumPresetSelect.setAttribute('aria-label', 'Drum preset');
const drumPresetPlaceholder = document.createElement('option');
drumPresetPlaceholder.value = '';
drumPresetPlaceholder.textContent = 'Preset';
drumPresetPlaceholder.disabled = true;
drumPresetPlaceholder.selected = true;
drumPresetSelect.append(drumPresetPlaceholder);
for (const preset of PRESETS) {
  const option = document.createElement('option');
  option.value = preset.id;
  option.textContent = preset.name;
  drumPresetSelect.append(option);
}
drumPresetSelect.addEventListener('change', () => {
  const preset = PRESETS.find((entry) => entry.id === drumPresetSelect.value);
  if (preset) {
    recordHistory();
    pattern = {
      drums: presetDrums(preset, steps),
      drumVelocity: emptyDrumVelocity(steps),
      drumMix: pattern.drumMix,
      drumSound: pattern.drumSound,
      drumProbability: pattern.drumProbability,
      drumRatchet: pattern.drumRatchet,
      drumHumanize: pattern.drumHumanize,
      drumSamples: pattern.drumSamples,
      lines: pattern.lines,
    };
    syncAll();
    syncDrumMixControls();
    syncDrumSoundControls();
    persist();
  }
  drumPresetSelect.value = '';
});
drumTools.append(drumPresetSelect);

const randomButton = document.createElement('button');
randomButton.type = 'button';
randomButton.className = 'preset random-button';
randomButton.textContent = 'Random';
randomButton.title = 'Fill drums and the selected synth line with a new groove (undoable)';
randomButton.addEventListener('click', () => {
  recordHistory();
  randomizeGroove(pattern, activeLine);
  syncAll();
  persist();
});
drumTools.append(randomButton);

const clearButton = document.createElement('button');
clearButton.type = 'button';
clearButton.className = 'preset clear-button';
clearButton.textContent = 'Clear';
clearButton.title = 'Clear all notes (undoable)';
clearButton.addEventListener('click', () => {
  recordHistory();
  clearNotes(pattern);
  syncAll();
  persist();
});
drumTools.append(clearButton);

const compactGridButton = document.createElement('button');
compactGridButton.type = 'button';
compactGridButton.className = 'preset compact-grid-button';
compactGridButton.textContent = '8×2';
compactGridButton.title = 'Toggle compact 8-column drum grid (mobile)';
compactGridButton.setAttribute('aria-label', '8×2 toggle compact grid');
compactGridButton.setAttribute('aria-pressed', String(compactGrid));
compactGridButton.addEventListener('click', () => {
  compactGrid = !compactGrid;
  compactGridButton.classList.toggle('active', compactGrid);
  compactGridButton.setAttribute('aria-pressed', String(compactGrid));
  localStorage.setItem('groovebox/compact-grid', compactGrid ? '1' : '0');
  buildGrids();
});
drumTools.append(compactGridButton);

const drumMixMenu = document.createElement('details');
drumMixMenu.className = 'menu drum-mix-menu';
const drumMixSummary = document.createElement('summary');
drumMixSummary.className = 'menu-toggle';
drumMixSummary.textContent = 'Mix';
const drumMixPanel = document.createElement('div');
drumMixPanel.className = 'menu-panel drum-mix-panel';
drumMixMenu.append(drumMixSummary, drumMixPanel);
const drumMixControls = new Map<
  Voice,
  {
    mute: HTMLButtonElement;
    solo: HTMLButtonElement;
    volume: HTMLInputElement;
    readout: HTMLOutputElement;
    pan: HTMLInputElement;
    reverbSend: HTMLInputElement;
  }
>();
for (const voice of VOICES) {
  const row = document.createElement('div');
  row.className = 'mix-row';
  const name = document.createElement('span');
  name.className = 'mix-name';
  name.textContent = VOICE_LABELS[voice];
  const mute = document.createElement('button');
  mute.type = 'button';
  mute.className = 'preset mix-mute';
  mute.textContent = 'M';
  mute.title = `Mute ${VOICE_LABELS[voice]}`;
  mute.setAttribute('aria-label', `Mute ${VOICE_LABELS[voice]}`);
  const solo = document.createElement('button');
  solo.type = 'button';
  solo.className = 'preset mix-solo';
  solo.textContent = 'S';
  solo.title = `Solo ${VOICE_LABELS[voice]}`;
  solo.setAttribute('aria-label', `Solo ${VOICE_LABELS[voice]}`);
  const volume = document.createElement('input');
  volume.type = 'range';
  volume.min = '0';
  volume.max = '100';
  volume.step = '1';
  volume.value = '100';
  volume.setAttribute('aria-label', `${VOICE_LABELS[voice]} volume`);
  const readout = document.createElement('output');
  readout.textContent = '100%';
  const pan = document.createElement('input');
  pan.type = 'range';
  pan.min = '-100';
  pan.max = '100';
  pan.step = '5';
  pan.value = '0';
  pan.setAttribute('aria-label', `${VOICE_LABELS[voice]} pan`);
  const reverbSend = document.createElement('input');
  reverbSend.type = 'range';
  reverbSend.min = '0';
  reverbSend.max = '100';
  reverbSend.step = '1';
  reverbSend.value = '0';
  reverbSend.setAttribute('aria-label', `${VOICE_LABELS[voice]} reverb send`);
  let mixGestureRecorded = false;
  let panGestureRecorded = false;
  let reverbGestureRecorded = false;
  mute.addEventListener('click', () => {
    recordHistory();
    const mix = pattern.drumMix[voice];
    mix.muted = !mix.muted;
    syncDrumMixControls();
    syncDrumSoundControls();
    persist();
  });
  solo.addEventListener('click', () => {
    recordHistory();
    const mix = pattern.drumMix[voice];
    mix.solo = !mix.solo;
    syncDrumMixControls();
    syncDrumSoundControls();
    persist();
  });
  volume.addEventListener('input', () => {
    if (!mixGestureRecorded) {
      recordHistory();
      mixGestureRecorded = true;
    }
    const value = clamp(Number(volume.value), 0, 100);
    pattern.drumMix[voice].volume = value / 100;
    readout.textContent = `${Math.round(value)}%`;
    persist();
  });
  volume.addEventListener('change', () => {
    mixGestureRecorded = false;
  });
  pan.addEventListener('input', () => {
    if (!panGestureRecorded) {
      recordHistory();
      panGestureRecorded = true;
    }
    const value = clamp(Number(pan.value), -100, 100);
    pattern.drumMix[voice].pan = value / 100;
    persist();
  });
  pan.addEventListener('change', () => {
    panGestureRecorded = false;
  });
  reverbSend.addEventListener('input', () => {
    if (!reverbGestureRecorded) {
      recordHistory();
      reverbGestureRecorded = true;
    }
    const value = clamp(Number(reverbSend.value), 0, 100);
    pattern.drumMix[voice].reverbSend = value / 100;
    persist();
  });
  reverbSend.addEventListener('change', () => {
    reverbGestureRecorded = false;
  });
  row.append(name, mute, solo, volume, readout, pan, reverbSend);
  drumMixPanel.append(row);
  drumMixControls.set(voice, { mute, solo, volume, readout, pan, reverbSend });
}
drumTools.append(drumMixMenu);

const drumSoundMenu = document.createElement('details');
drumSoundMenu.className = 'menu drum-sound-menu';
const drumSoundSummary = document.createElement('summary');
drumSoundSummary.className = 'menu-toggle';
drumSoundSummary.textContent = 'Sound';
const drumSoundPanel = document.createElement('div');
drumSoundPanel.className = 'menu-panel drum-sound-panel';
const drumSoundKitRow = document.createElement('div');
drumSoundKitRow.className = 'drum-sound-kit-row';
const drumSoundKitLabel = document.createElement('span');
drumSoundKitLabel.className = 'mix-name';
drumSoundKitLabel.textContent = 'Kit';
const drumSoundKitSelect = document.createElement('select');
drumSoundKitSelect.setAttribute('aria-label', 'Drum kit preset');
const kitDefault = document.createElement('option');
kitDefault.value = '';
kitDefault.textContent = 'Kit…';
drumSoundKitSelect.append(kitDefault);
for (const kit of DRUM_KITS) {
  const option = document.createElement('option');
  option.value = kit.id;
  option.textContent = kit.name;
  drumSoundKitSelect.append(option);
}
drumSoundKitRow.append(drumSoundKitLabel, drumSoundKitSelect);
drumSoundPanel.append(drumSoundKitRow);
const drumSoundHead = document.createElement('div');
drumSoundHead.className = 'drum-sound-row drum-sound-head';
for (const text of ['', 'Tune', 'Decay', 'Tone']) {
  const label = document.createElement('span');
  label.textContent = text;
  drumSoundHead.append(label);
}
drumSoundPanel.append(drumSoundHead);
const drumSoundControls = new Map<
  Voice,
  {
    tune: HTMLInputElement;
    decay: HTMLInputElement;
    tone: HTMLInputElement;
    tuneOut: HTMLOutputElement;
    decayOut: HTMLOutputElement;
    toneOut: HTMLOutputElement;
  }
>();
for (const voice of VOICES) {
  const row = document.createElement('div');
  row.className = 'drum-sound-row';
  const name = document.createElement('span');
  name.className = 'mix-name';
  name.textContent = VOICE_LABELS[voice];
  const tune = document.createElement('input');
  tune.type = 'range';
  tune.min = String(MIN_DRUM_TUNE);
  tune.max = String(MAX_DRUM_TUNE);
  tune.step = '1';
  tune.setAttribute('aria-label', `${VOICE_LABELS[voice]} tune`);
  const tuneOut = document.createElement('output');
  const decay = document.createElement('input');
  decay.type = 'range';
  decay.min = String(Math.round(MIN_DRUM_DECAY * 100));
  decay.max = String(Math.round(MAX_DRUM_DECAY * 100));
  decay.step = '5';
  decay.setAttribute('aria-label', `${VOICE_LABELS[voice]} decay`);
  const decayOut = document.createElement('output');
  const tone = document.createElement('input');
  tone.type = 'range';
  tone.min = '0';
  tone.max = '100';
  tone.step = '1';
  tone.setAttribute('aria-label', `${VOICE_LABELS[voice]} tone`);
  const toneOut = document.createElement('output');
  let tuneRecorded = false;
  let decayRecorded = false;
  let toneRecorded = false;
  tune.addEventListener('input', () => {
    if (!tuneRecorded) {
      recordHistory();
      tuneRecorded = true;
    }
    const value = clamp(Number(tune.value), MIN_DRUM_TUNE, MAX_DRUM_TUNE);
    pattern.drumSound[voice].tune = value;
    tuneOut.textContent = `${value > 0 ? '+' : ''}${value}`;
    persist();
  });
  tune.addEventListener('change', () => {
    tuneRecorded = false;
  });
  decay.addEventListener('input', () => {
    if (!decayRecorded) {
      recordHistory();
      decayRecorded = true;
    }
    const value = Number(decay.value);
    pattern.drumSound[voice].decay = value / 100;
    decayOut.textContent = `${(value / 100).toFixed(2)}×`;
    persist();
  });
  decay.addEventListener('change', () => {
    decayRecorded = false;
  });
  tone.addEventListener('input', () => {
    if (!toneRecorded) {
      recordHistory();
      toneRecorded = true;
    }
    const value = clamp(Number(tone.value), 0, 100);
    pattern.drumSound[voice].tone = value / 100;
    toneOut.textContent = `${Math.round(value)}%`;
    persist();
  });
  tone.addEventListener('change', () => {
    toneRecorded = false;
  });
  row.append(name, tune, tuneOut, decay, decayOut, tone, toneOut);
  drumSoundPanel.append(row);
  drumSoundControls.set(voice, { tune, decay, tone, tuneOut, decayOut, toneOut });
}
drumSoundKitSelect.addEventListener('change', () => {
  const kit = drumSoundKitSelect.value;
  if (!kit) {
    return;
  }
  recordHistory();
  applyDrumKit(pattern, kit);
  syncDrumSoundControls();
  drumSoundKitSelect.value = '';
  persist();
  updateHistoryButtons();
});
drumSoundMenu.append(drumSoundSummary, drumSoundPanel);
drumTools.append(drumSoundMenu);

const perfMenu = document.createElement('details');
perfMenu.className = 'menu perf-menu';
const perfSummary = document.createElement('summary');
perfSummary.className = 'menu-toggle';
perfSummary.textContent = 'Performance';
const perfPanel = document.createElement('div');
perfPanel.className = 'menu-panel perf-panel';
const perfHint = document.createElement('p');
perfHint.className = 'song-hint';
perfHint.textContent = 'Brush values applied to steps you activate next.';
const perfProbability = document.createElement('input');
perfProbability.type = 'range';
perfProbability.min = '0';
perfProbability.max = '100';
perfProbability.step = '1';
perfProbability.value = String(DEFAULT_PROBABILITY);
perfProbability.setAttribute('aria-label', 'Perf probability');
const perfProbabilityOut = document.createElement('output');
perfProbabilityOut.textContent = `${DEFAULT_PROBABILITY}%`;
const perfRatchet = document.createElement('input');
perfRatchet.type = 'range';
perfRatchet.min = '1';
perfRatchet.max = String(MAX_RATCHET);
perfRatchet.step = '1';
perfRatchet.value = String(DEFAULT_RATCHET);
perfRatchet.setAttribute('aria-label', 'Perf ratchet');
const perfRatchetOut = document.createElement('output');
perfRatchetOut.textContent = `${DEFAULT_RATCHET}×`;
const perfHumanize = document.createElement('input');
perfHumanize.type = 'range';
perfHumanize.min = '0';
perfHumanize.max = '100';
perfHumanize.step = '1';
perfHumanize.value = String(DEFAULT_HUMANIZE);
perfHumanize.setAttribute('aria-label', 'Perf humanize');
const perfHumanizeOut = document.createElement('output');
perfHumanizeOut.textContent = `${DEFAULT_HUMANIZE}%`;
for (const [labelText, input, output] of [
  ['Probability', perfProbability, perfProbabilityOut],
  ['Ratchet', perfRatchet, perfRatchetOut],
  ['Humanize', perfHumanize, perfHumanizeOut],
] as [string, HTMLInputElement, HTMLOutputElement][]) {
  const row = document.createElement('label');
  row.className = 'perf-row';
  const label = document.createElement('span');
  label.className = 'control-label';
  label.textContent = labelText;
  row.append(label, input, output);
  perfPanel.append(row);
}
const noteLengthSelect = document.createElement('select');
noteLengthSelect.setAttribute('aria-label', 'Note length');
noteLengthSelect.title = 'Length of the selected active synth step';
noteLengthSelect.disabled = true;
for (const length of NOTE_LENGTH_OPTIONS) {
  const option = document.createElement('option');
  option.value = String(length);
  option.textContent = length === 0.5 ? '½ step' : length === 1 ? '1 step' : `${length} steps`;
  noteLengthSelect.append(option);
}
noteLengthSelect.value = String(DEFAULT_NOTE_LENGTH);
const noteLengthRow = document.createElement('label');
noteLengthRow.className = 'perf-row perf-note-length';
const noteLengthLabel = document.createElement('span');
noteLengthLabel.className = 'control-label';
noteLengthLabel.textContent = 'Note length';
noteLengthRow.append(noteLengthLabel, noteLengthSelect);
perfPanel.append(noteLengthRow);
noteLengthSelect.addEventListener('change', () => {
  if (!selectedSynth) {
    return;
  }
  const line = currentLine();
  const { pitch, step } = selectedSynth;
  if (!line.notes[pitch]?.[step]) {
    return;
  }
  const next = normalizeNoteLength(Number(noteLengthSelect.value));
  const current = normalizeNoteLength(line.noteLength?.[pitch]?.[step] ?? DEFAULT_NOTE_LENGTH);
  if (next === current) {
    noteLengthSelect.value = String(current);
    return;
  }
  recordHistory();
  if (line.noteLength?.[pitch]) {
    line.noteLength[pitch][step] = next;
  }
  syncSynthCell(pitch, step);
  syncNoteLengthControl();
  persist();
  updateHistoryButtons();
});
perfPanel.prepend(perfHint);
perfProbability.addEventListener('input', () => {
  perfBrush.probability = clamp(Number(perfProbability.value), 0, 100);
  perfProbabilityOut.textContent = `${Math.round(perfBrush.probability)}%`;
});
perfRatchet.addEventListener('input', () => {
  perfBrush.ratchet = Math.min(MAX_RATCHET, Math.max(1, Math.round(Number(perfRatchet.value))));
  perfRatchetOut.textContent = `${perfBrush.ratchet}×`;
});
perfHumanize.addEventListener('input', () => {
  perfBrush.humanize = clamp(Number(perfHumanize.value), 0, 100);
  perfHumanizeOut.textContent = `${Math.round(perfBrush.humanize)}%`;
});
perfMenu.append(perfSummary, perfPanel);
drumTools.append(perfMenu);

const samplesMenu = document.createElement('details');
samplesMenu.className = 'menu samples-menu';
const samplesSummary = document.createElement('summary');
samplesSummary.className = 'menu-toggle';
samplesSummary.textContent = 'Samples';
const samplesPanel = document.createElement('div');
samplesPanel.className = 'menu-panel samples-panel';
const samplesHint = document.createElement('p');
samplesHint.className = 'song-hint';
samplesHint.textContent = 'Replace a drum voice with an audio file (stored locally in IndexedDB).';
const sampleVoiceSelect = document.createElement('select');
sampleVoiceSelect.setAttribute('aria-label', 'Sample voice');
for (const voice of VOICES) {
  const option = document.createElement('option');
  option.value = voice;
  option.textContent = VOICE_LABELS[voice];
  sampleVoiceSelect.append(option);
}
const sampleFileInput = document.createElement('input');
sampleFileInput.type = 'file';
sampleFileInput.accept = 'audio/*';
sampleFileInput.setAttribute('aria-label', 'Sample file');
const sampleName = document.createElement('span');
sampleName.className = 'sample-name';
const sampleStart = document.createElement('input');
sampleStart.type = 'range';
sampleStart.min = '0';
sampleStart.max = '100';
sampleStart.step = '1';
sampleStart.value = '0';
sampleStart.setAttribute('aria-label', 'Sample start');
const sampleStartOut = document.createElement('output');
const sampleEnd = document.createElement('input');
sampleEnd.type = 'range';
sampleEnd.min = '0';
sampleEnd.max = '100';
sampleEnd.step = '1';
sampleEnd.value = '100';
sampleEnd.setAttribute('aria-label', 'Sample end');
const sampleEndOut = document.createElement('output');
const sampleClear = document.createElement('button');
sampleClear.type = 'button';
sampleClear.className = 'preset sample-clear';
sampleClear.textContent = 'Clear sample';
const sampleTrimRow = document.createElement('div');
sampleTrimRow.className = 'sample-trim-row';
sampleTrimRow.append(sampleStart, sampleStartOut, sampleEnd, sampleEndOut);
samplesPanel.append(
  samplesHint,
  sampleVoiceSelect,
  sampleFileInput,
  sampleName,
  sampleTrimRow,
  sampleClear,
);
samplesMenu.append(samplesSummary, samplesPanel);
drumTools.append(samplesMenu);

function syncSamplesControls(): void {
  const sample = pattern.drumSamples?.[sampleVoice] ?? null;
  sampleName.textContent = sample ? sample.name : 'Synthesized voice';
  sampleStart.value = String(Math.round((sample?.start ?? 0) * 100));
  sampleEnd.value = String(Math.round((sample?.end ?? 1) * 100));
  sampleStartOut.textContent = `${Math.round((sample?.start ?? 0) * 100)}%`;
  sampleEndOut.textContent = `${Math.round((sample?.end ?? 1) * 100)}%`;
  sampleStart.disabled = !sample;
  sampleEnd.disabled = !sample;
  sampleClear.disabled = !sample;
}

sampleVoiceSelect.addEventListener('change', () => {
  sampleVoice = sampleVoiceSelect.value as Voice;
  syncSamplesControls();
});

sampleFileInput.addEventListener('change', () => {
  const file = sampleFileInput.files?.[0];
  if (!file) {
    return;
  }
  void (async () => {
    try {
      const data = await file.arrayBuffer();
      const decodeCtx = new AudioContext();
      const buffer = await decodeCtx.decodeAudioData(data.slice(0));
      await decodeCtx.close();
      const id = `${sampleVoice}-${Date.now()}`;
      await saveSample(id, data);
      recordHistory();
      pattern.drumSamples[sampleVoice] = { id, name: file.name, start: 0, end: 1 };
      sampleBuffers.set(id, buffer);
      syncSamplesControls();
      persist();
      updateHistoryButtons();
    } catch {
      sampleName.textContent = 'Could not decode audio file';
    } finally {
      sampleFileInput.value = '';
    }
  })();
});

let sampleStartRecorded = false;
let sampleEndRecorded = false;
sampleStart.addEventListener('input', () => {
  const sample = pattern.drumSamples?.[sampleVoice];
  if (!sample) {
    return;
  }
  if (!sampleStartRecorded) {
    recordHistory();
    sampleStartRecorded = true;
  }
  const value = clamp(Number(sampleStart.value), 0, 99) / 100;
  sample.start = Math.min(value, sample.end - 0.01);
  sampleStartOut.textContent = `${Math.round(sample.start * 100)}%`;
  persist();
});
sampleStart.addEventListener('change', () => {
  sampleStartRecorded = false;
});
sampleEnd.addEventListener('input', () => {
  const sample = pattern.drumSamples?.[sampleVoice];
  if (!sample) {
    return;
  }
  if (!sampleEndRecorded) {
    recordHistory();
    sampleEndRecorded = true;
  }
  const value = clamp(Number(sampleEnd.value), 1, 100) / 100;
  sample.end = Math.max(value, sample.start + 0.01);
  sampleEndOut.textContent = `${Math.round(sample.end * 100)}%`;
  persist();
});
sampleEnd.addEventListener('change', () => {
  sampleEndRecorded = false;
});
sampleClear.addEventListener('click', () => {
  const sample = pattern.drumSamples?.[sampleVoice];
  if (!sample) {
    return;
  }
  recordHistory();
  void deleteSample(sample.id);
  sampleBuffers.delete(sample.id);
  pattern.drumSamples[sampleVoice] = null;
  syncSamplesControls();
  persist();
  updateHistoryButtons();
});

const sessionMenu = document.createElement('details');
sessionMenu.className = 'menu session-menu';
const sessionSummary = document.createElement('summary');
sessionSummary.className = 'menu-toggle';
sessionSummary.textContent = 'Session';
const sessionPanel = document.createElement('div');
sessionPanel.className = 'menu-panel';
sessionMenu.append(sessionSummary, sessionPanel);

const repeatsSelect = document.createElement('select');
repeatsSelect.className = 'loop-repeat';
repeatsSelect.setAttribute('aria-label', 'WAV loop repetitions');
for (const count of [1, 2, 4]) {
  const option = document.createElement('option');
  option.value = String(count);
  option.textContent = `${count}x`;
  repeatsSelect.append(option);
}
repeatsSelect.value = '1';
const repeatsLabel = document.createElement('label');
repeatsLabel.className = 'control';
const repeatsLabelText = document.createElement('span');
repeatsLabelText.className = 'control-label';
repeatsLabelText.textContent = 'WAV loops';
repeatsLabel.append(repeatsLabelText, repeatsSelect);
sessionPanel.append(repeatsLabel);

const exportWavButton = document.createElement('button');
exportWavButton.type = 'button';
exportWavButton.className = 'preset export-wav';
exportWavButton.textContent = 'Export WAV';
exportWavButton.title = 'Download the current loop as a WAV file';
let renderingWav = false;

async function exportWav(): Promise<void> {
  if (renderingWav) {
    return;
  }
  renderingWav = true;
  exportWavButton.disabled = true;
  exportWavButton.textContent = 'Rendering…';
  try {
    const blob = await renderSessionWav({
      steps,
      bpm: currentBpm(),
      swing: currentSwing(),
      volume,
      repeats: Number(repeatsSelect.value) || 1,
      pattern: clonePattern(pattern),
      slots: cloneSlots(slotPatterns),
      slotSteps: { ...slotSteps },
      slotBpm: { ...slotBpm },
      activeSlot,
      chain: effectiveChain(),
      echoMix,
      echoFeedback,
      echoSteps,
      reverbMix,
      reverbSize,
      chorusMix,
      chorusRate,
      chorusDepth,
      phaserMix,
      phaserRate,
      phaserDepth,
      eqLow,
      eqMid,
      eqHigh,
      sidechain: sidechainAmount,
      fill: fillArmed,
      sampleData: await collectSampleData(),
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'drum-machine-loop.wav';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } finally {
    renderingWav = false;
    exportWavButton.disabled = false;
    exportWavButton.textContent = 'Export WAV';
  }
}

exportWavButton.addEventListener('click', () => {
  sessionMenu.open = false;
  void exportWav();
});
sessionPanel.append(exportWavButton);

const exportMidiButton = document.createElement('button');
exportMidiButton.type = 'button';
exportMidiButton.className = 'preset export-midi';
exportMidiButton.textContent = 'Export MIDI';
exportMidiButton.title = 'Download the current pattern or chain as a MIDI file';
exportMidiButton.addEventListener('click', () => {
  sessionMenu.open = false;
  const bytes = encodeMidi({
    steps,
    bpm: currentBpm(),
    pattern: clonePattern(pattern),
    slots: cloneSlots(slotPatterns),
    slotSteps: { ...slotSteps },
    slotBpm: { ...slotBpm },
    activeSlot,
    chain: effectiveChain(),
  });
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'groovebox-loop.mid';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});
sessionPanel.append(exportMidiButton);

const exportStemsButton = document.createElement('button');
exportStemsButton.type = 'button';
exportStemsButton.className = 'preset export-stems';
exportStemsButton.textContent = 'Export stems';
exportStemsButton.title = 'Download a ZIP with one WAV per drum voice and synth line';
let renderingStems = false;
exportStemsButton.addEventListener('click', () => {
  sessionMenu.open = false;
  if (renderingStems) {
    return;
  }
  renderingStems = true;
  exportStemsButton.disabled = true;
  exportStemsButton.textContent = 'Rendering…';
  void (async () => {
    try {
      const stems = await renderStems({
        steps,
        bpm: currentBpm(),
        swing: currentSwing(),
        volume,
        repeats: 1,
        pattern: clonePattern(pattern),
        slots: cloneSlots(slotPatterns),
        slotSteps: { ...slotSteps },
        slotBpm: { ...slotBpm },
        activeSlot,
        chain: effectiveChain(),
        echoMix,
        echoFeedback,
        echoSteps,
        reverbMix,
        reverbSize,
        chorusMix,
        chorusRate,
        chorusDepth,
        phaserMix,
        phaserRate,
        phaserDepth,
        eqLow,
        eqMid,
        eqHigh,
        sidechain: sidechainAmount,
        fill: fillArmed,
        sampleData: await collectSampleData(),
      });
      const files = await Promise.all(
        stems.map(async (stem) => ({
          name: stem.name,
          data: new Uint8Array(await stem.blob.arrayBuffer()),
        })),
      );
      const zip = createZip(files);
      const blob = new Blob([zip.buffer as ArrayBuffer], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'groovebox-stems.zip';
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      renderingStems = false;
      exportStemsButton.disabled = false;
      exportStemsButton.textContent = 'Export stems';
    }
  })();
});
sessionPanel.append(exportStemsButton);

const duplicateSlotButton = document.createElement('button');
duplicateSlotButton.type = 'button';
duplicateSlotButton.className = 'preset duplicate-slot';
duplicateSlotButton.textContent = 'Duplicate slot';
duplicateSlotButton.title = 'Copy the active slot into the next slot (A→B→C→D→A)';
duplicateSlotButton.addEventListener('click', () => {
  sessionMenu.open = false;
  recordHistory();
  const index = SLOT_IDS.indexOf(activeSlot);
  const nextSlot = SLOT_IDS[(index + 1) % SLOT_IDS.length] ?? 'a';
  slotPatterns[activeSlot] = pattern;
  slotSteps[activeSlot] = steps;
  slotBpm[activeSlot] = currentBpm();
  slotPatterns[nextSlot] = clonePattern(pattern);
  slotSteps[nextSlot] = steps;
  slotBpm[nextSlot] = currentBpm();
  switchSlotState(nextSlot, false);
  updateHistoryButtons();
});
sessionPanel.append(duplicateSlotButton);

const shareButton = document.createElement('button');
shareButton.type = 'button';
shareButton.className = 'preset share-link';
shareButton.textContent = 'Share';
shareButton.title = 'Copy a link with this session';
let shareResetTimer: number | undefined;

async function shareSession(): Promise<void> {
  const session = currentSession();
  const url = buildShareUrl(window.location.href, session);
  try {
    await navigator.clipboard.writeText(url);
    shareButton.textContent = 'Copied!';
  } catch {
    shareButton.textContent = 'Copy failed';
  }
  if (shareResetTimer !== undefined) {
    window.clearTimeout(shareResetTimer);
  }
  shareResetTimer = window.setTimeout(() => {
    shareButton.textContent = 'Share';
    shareResetTimer = undefined;
  }, 1500);
}

shareButton.addEventListener('click', () => {
  sessionMenu.open = false;
  void shareSession();
});
sessionPanel.append(shareButton);

const shareQrButton = document.createElement('button');
shareQrButton.type = 'button';
shareQrButton.className = 'preset share-qr';
shareQrButton.textContent = 'Show QR';
shareQrButton.title = 'Show a QR code for the current share link';
sessionPanel.append(shareQrButton);

const sessionNameInput = document.createElement('input');
sessionNameInput.type = 'text';
sessionNameInput.className = 'library-name';
sessionNameInput.placeholder = 'Session name';
sessionNameInput.setAttribute('aria-label', 'Session name');
sessionNameInput.value = sessionName;
sessionNameInput.addEventListener('input', () => {
  sessionName = sessionNameInput.value.trim();
  localStorage.setItem('groovebox/session-name', sessionName);
});
const sessionNameLabel = document.createElement('label');
sessionNameLabel.className = 'control';
const sessionNameLabelText = document.createElement('span');
sessionNameLabelText.className = 'control-label';
sessionNameLabelText.textContent = 'Session name';
sessionNameLabel.append(sessionNameLabelText, sessionNameInput);
sessionPanel.append(sessionNameLabel);

let audioRecorder: MediaRecorder | null = null;
let audioRecordingChunks: Blob[] = [];
const audioRecButton = document.createElement('button');
audioRecButton.type = 'button';
audioRecButton.className = 'preset audio-rec';
audioRecButton.textContent = 'Record audio';
audioRecButton.title = 'Record the live master output as a WebM file';
audioRecButton.setAttribute('aria-pressed', 'false');
sessionPanel.append(audioRecButton);
audioRecButton.addEventListener('click', async () => {
  if (audioRecorder) {
    audioRecorder.stop();
    audioRecorder = null;
    return;
  }
  if (typeof MediaRecorder === 'undefined') {
    audioRecButton.textContent = 'Audio rec unavailable';
    audioRecButton.disabled = true;
    return;
  }
  const state = await ensureAudio();
  audioRecordingChunks = [];
  const recorder = new MediaRecorder(state.streamDest.stream);
  audioRecorder = recorder;
  recorder.addEventListener('dataavailable', (event) => {
    if (event.data.size > 0) {
      audioRecordingChunks.push(event.data);
    }
  });
  recorder.addEventListener('stop', () => {
    const blob = new Blob(audioRecordingChunks, { type: 'audio/webm' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'groovebox-recording.webm';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    audioRecButton.textContent = 'Record audio';
    audioRecButton.classList.remove('active');
    audioRecButton.setAttribute('aria-pressed', 'false');
  });
  recorder.start();
  audioRecButton.textContent = 'Stop audio rec';
  audioRecButton.classList.add('active');
  audioRecButton.setAttribute('aria-pressed', 'true');
});

const exportJsonButton = document.createElement('button');
exportJsonButton.type = 'button';
exportJsonButton.className = 'preset export-json';
exportJsonButton.textContent = 'Export JSON';
exportJsonButton.title = 'Download this session as a JSON file';
exportJsonButton.addEventListener('click', () => {
  sessionMenu.open = false;
  const session = currentSession();
  const blob = new Blob([serializeSession(session)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'drum-machine-session.json';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});
sessionPanel.append(exportJsonButton);

const importButton = document.createElement('button');
importButton.type = 'button';
importButton.className = 'preset import-json';
importButton.textContent = 'Import';
importButton.title = 'Load a session JSON file';
let importResetTimer: number | undefined;

const importInput = document.createElement('input');
importInput.type = 'file';
importInput.accept = 'application/json,.json';
importInput.hidden = true;
document.body.append(importInput);

function setImportFeedback(text: string): void {
  importButton.textContent = text;
  if (importResetTimer !== undefined) {
    window.clearTimeout(importResetTimer);
  }
  importResetTimer = window.setTimeout(() => {
    importButton.textContent = 'Import';
    importResetTimer = undefined;
  }, 1500);
}

importButton.addEventListener('click', () => {
  sessionMenu.open = false;
  importInput.click();
});

importInput.addEventListener('change', () => {
  const file = importInput.files?.[0];
  if (!file) {
    return;
  }
  void (async () => {
    try {
      const raw = await file.text();
      const parsed = parseSession(JSON.parse(raw));
      if (!parsed) {
        setImportFeedback('Import failed');
        return;
      }
      applySession(parsed);
      setImportFeedback('Imported!');
    } catch {
      setImportFeedback('Import failed');
    } finally {
      importInput.value = '';
    }
  })();
});
sessionPanel.append(importButton);

const copySlotButton = document.createElement('button');
copySlotButton.type = 'button';
copySlotButton.className = 'preset copy-slot';
copySlotButton.textContent = 'Copy slot';
copySlotButton.title = 'Copy the active slot (pattern, steps, BPM)';
copySlotButton.addEventListener('click', () => {
  sessionMenu.open = false;
  copiedSlot = { pattern: clonePattern(pattern), steps, bpm: currentBpm() };
  localStorage.setItem('groovebox/clipboard', JSON.stringify(copiedSlot));
  copySlotButton.textContent = 'Copied ✓';
  window.setTimeout(() => {
    copySlotButton.textContent = 'Copy slot';
  }, 1200);
});
sessionPanel.append(copySlotButton);

const pasteSlotButton = document.createElement('button');
pasteSlotButton.type = 'button';
pasteSlotButton.className = 'preset paste-slot';
pasteSlotButton.textContent = 'Paste slot';
pasteSlotButton.title = 'Paste the copied slot into the active slot';
pasteSlotButton.addEventListener('click', () => {
  sessionMenu.open = false;
  if (!copiedSlot) {
    return;
  }
  recordHistory();
  pattern = clonePattern(copiedSlot.pattern);
  steps = copiedSlot.steps;
  slotPatterns[activeSlot] = pattern;
  slotSteps[activeSlot] = steps;
  slotBpm[activeSlot] = copiedSlot.bpm;
  bpmInput.value = String(copiedSlot.bpm);
  bpmNumber.value = String(copiedSlot.bpm);
  bpmReadout.textContent = `${copiedSlot.bpm} BPM`;
  audio?.scheduler.setSteps(steps);
  audio?.scheduler.setBpm(copiedSlot.bpm);
  updateEchoAudio();
  applySlotChanges();
  updateHistoryButtons();
});
sessionPanel.append(pasteSlotButton);

const libraryRow = document.createElement('div');
libraryRow.className = 'library-row';
const libraryNameInput = document.createElement('input');
libraryNameInput.type = 'text';
libraryNameInput.className = 'library-name';
libraryNameInput.placeholder = 'Session name';
libraryNameInput.setAttribute('aria-label', 'Library name');
const librarySaveButton = document.createElement('button');
librarySaveButton.type = 'button';
librarySaveButton.className = 'preset library-save';
librarySaveButton.textContent = 'Save';
const librarySelect = document.createElement('select');
librarySelect.setAttribute('aria-label', 'Saved sessions');
const libraryDeleteButton = document.createElement('button');
libraryDeleteButton.type = 'button';
libraryDeleteButton.className = 'preset library-delete';
libraryDeleteButton.textContent = 'Delete';
libraryRow.append(libraryNameInput, librarySaveButton, librarySelect, libraryDeleteButton);
sessionPanel.append(libraryRow);

interface LibraryEntry {
  name: string;
  data: string;
}

function readLibrary(): LibraryEntry[] {
  try {
    const raw = localStorage.getItem('groovebox/library');
    if (!raw) {
      return [];
    }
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

function writeLibrary(entries: LibraryEntry[]): void {
  localStorage.setItem('groovebox/library', JSON.stringify(entries));
}

function renderLibrary(): void {
  const entries = readLibrary();
  librarySelect.replaceChildren();
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = entries.length > 0 ? 'Library…' : 'Library (empty)';
  librarySelect.append(placeholder);
  for (const entry of entries) {
    const option = document.createElement('option');
    option.value = entry.name;
    option.textContent = entry.name;
    librarySelect.append(option);
  }
  librarySelect.value = '';
}

librarySaveButton.addEventListener('click', () => {
  const name = libraryNameInput.value.trim() || `Session ${new Date().toLocaleString()}`;
  const entries = readLibrary().filter((entry) => entry.name !== name);
  entries.unshift({ name, data: serializeSession(currentSession()) });
  writeLibrary(entries);
  libraryNameInput.value = '';
  renderLibrary();
  librarySelect.value = name;
});

librarySelect.addEventListener('change', () => {
  const name = librarySelect.value;
  if (!name) {
    return;
  }
  const entry = readLibrary().find((item) => item.name === name);
  if (!entry) {
    return;
  }
  try {
    const parsed = parseSession(JSON.parse(entry.data));
    if (parsed) {
      recordHistory();
      applySession(parsed, false);
      updateHistoryButtons();
    }
  } catch {
    // Ignore corrupt library entries.
  }
});

libraryDeleteButton.addEventListener('click', () => {
  const name = librarySelect.value;
  if (!name) {
    return;
  }
  writeLibrary(readLibrary().filter((entry) => entry.name !== name));
  renderLibrary();
});

renderLibrary();

const topRow = document.createElement('div');
topRow.className = 'top-row';
const transportGroup = document.createElement('div');
transportGroup.className = 'transport-group';
transportGroup.append(
  playButton,
  undoButton,
  redoButton,
  clickButton,
  recordButton,
  midiButton,
  midiLearnButton,
  midiSyncButton,
  themeButton,
  shortcutsButton,
  simpleModeButton,
  fillButton,
);
topRow.append(title, transportGroup, sessionMenu);

const toolbar = document.createElement('div');
toolbar.className = 'toolbar controls';
const timingGroup = document.createElement('div');
timingGroup.className = 'toolbar-group';
timingGroup.append(tempoGroup, swingGroup, volumeGroup);
const songModeGroup = document.createElement('div');
songModeGroup.className = 'control';
const songModeLabel = document.createElement('span');
songModeLabel.className = 'control-label';
songModeLabel.textContent = 'Arrangement';
songModeGroup.append(songModeLabel, songMenu);

const structureGroup = document.createElement('div');
structureGroup.className = 'toolbar-group';
structureGroup.append(
  stepsGroup,
  slotGroup,
  chainGroup,
  songModeGroup,
  velocityGroup,
  recordingGroup,
  songGroup,
);
toolbar.append(timingGroup, structureGroup);

header.innerHTML = '';
header.append(toolbar);
shell.insertBefore(topRow, header);

document.addEventListener(
  'toggle',
  (event) => {
    const menu = event.target;
    if (!(menu instanceof HTMLDetailsElement) || !menu.classList.contains('menu') || !menu.open) {
      return;
    }
    document.querySelectorAll<HTMLDetailsElement>('details.menu').forEach((other) => {
      if (other !== menu) {
        other.open = false;
      }
    });
  },
  true,
);

const body = document.createElement('main');
shell.append(body);

function makeSection(name: string): { section: HTMLElement; header: HTMLElement } {
  const section = document.createElement('section');
  section.className = 'section';
  const sectionHeader = document.createElement('div');
  sectionHeader.className = 'section-head';
  const heading = document.createElement('h2');
  heading.textContent = name;
  sectionHeader.append(heading);
  section.append(sectionHeader);
  body.append(section);
  return { section, header: sectionHeader };
}

const drumSection = makeSection('Drums');
drumSection.header.append(drumTools);
const drumScroll = document.createElement('div');
drumScroll.className = 'grid-scroll';
drumSection.section.append(drumScroll);
const drumScrollHint = document.createElement('div');
drumScrollHint.className = 'scroll-hint';
drumScrollHint.textContent = 'Swipe the grid sideways to see all steps →';
drumSection.section.append(drumScrollHint);

const gridLegend = document.createElement('div');
gridLegend.className = 'grid-legend';
gridLegend.innerHTML =
  '<span><i class="legend-dot active"></i>Active step</span>' +
  '<span><i class="legend-dot ghost"></i>Ghost velocity</span>' +
  '<span><i class="legend-dot beat"></i>Beat marker</span>';
drumSection.section.append(gridLegend);
const emptyState = document.createElement('div');
emptyState.className = 'empty-state';
emptyState.hidden = true;
const emptyStateText = document.createElement('span');
emptyStateText.textContent = 'The grid is empty. Start with a ready groove or tap steps.';
const quickStartButton = document.createElement('button');
quickStartButton.type = 'button';
quickStartButton.className = 'preset quick-start';
quickStartButton.textContent = 'Four-on-the-floor';
quickStartButton.addEventListener('click', () => {
  recordHistory();
  for (const voice of VOICES) {
    pattern.drums[voice].fill(false);
    pattern.drumVelocity[voice].fill(0);
  }
  for (let step = 0; step < steps; step += 4) {
    setDrumStep(pattern, 'kick', step, true, 0);
  }
  for (let step = 1; step < steps; step += 2) {
    setDrumStep(pattern, 'closedHat', step, true, 2);
  }
  for (const step of [4, 12]) {
    if (step < steps) {
      setDrumStep(pattern, 'snare', step, true, 0);
    }
  }
  syncAll();
  persist();
  updateHistoryButtons();
});
emptyState.append(emptyStateText, quickStartButton);

const drumGrid = document.createElement('div');
drumGrid.className = 'grid';
drumScroll.append(drumGrid);
drumSection.section.insertBefore(emptyState, drumScroll);

function patternIsEmpty(): boolean {
  return (
    !VOICES.some((voice) => pattern.drums[voice].some(Boolean)) &&
    !pattern.lines.some((line) => line.notes.some((row) => row.some(Boolean)))
  );
}

function updateEmptyState(): void {
  emptyState.hidden = !patternIsEmpty();
}
updateEmptyState();

const synthSection = makeSection('Synth');
const lineTabs = document.createElement('div');
lineTabs.className = 'synth-tabs';
synthSection.header.append(lineTabs);

const synthSettings = document.createElement('div');
synthSettings.className = 'synth-settings synth-controls';

const tonePanel = makeParamPanel('Tone');
const shapePanel = makeParamPanel('Shape');
const modPanel = makeParamPanel('Mod');
const fxPanel = makeParamPanel('FX');
tonePanel.panel.classList.add('panel-tone');
shapePanel.panel.classList.add('panel-shape');
modPanel.panel.classList.add('panel-mod');
fxPanel.panel.classList.add('panel-fx');

const synthPanels = [tonePanel, shapePanel, modPanel, fxPanel];
for (const item of synthPanels) {
  const title = item.panel.querySelector<HTMLButtonElement>('.param-title');
  title?.addEventListener('click', () => {
    if (!window.matchMedia('(max-width: 700px)').matches) {
      return;
    }
    if (!item.panel.classList.contains('collapsed')) {
      for (const other of synthPanels) {
        if (other === item) {
          continue;
        }
        other.panel.classList.add('collapsed');
        other.panel.querySelector('.param-title')?.setAttribute('aria-expanded', 'false');
      }
    }
  });
}
const toneGrid = tonePanel.grid;
const shapeGrid = shapePanel.grid;
const modGrid = modPanel.grid;
const fxGrid = fxPanel.grid;
synthSettings.append(tonePanel.panel, shapePanel.panel, modPanel.panel, fxPanel.panel);
synthSection.section.append(synthSettings);

const soundSelect = document.createElement('select');
soundSelect.setAttribute('aria-label', 'Synth sound preset');
const soundPlaceholder = document.createElement('option');
soundPlaceholder.value = '';
soundPlaceholder.textContent = 'Preset';
soundPlaceholder.disabled = true;
soundPlaceholder.selected = true;
soundSelect.append(soundPlaceholder);
for (const preset of SYNTH_SOUND_PRESETS) {
  const option = document.createElement('option');
  option.value = preset.id;
  option.textContent = preset.name;
  soundSelect.append(option);
}
const soundGroup = document.createElement('label');
soundGroup.className = 'control';
const soundLabel = document.createElement('span');
soundLabel.className = 'control-label';
soundLabel.textContent = 'Sound';
soundGroup.append(soundLabel, soundSelect);
toneGrid.append(soundGroup);

soundSelect.addEventListener('change', () => {
  const preset = SYNTH_SOUND_PRESETS.find((entry) => entry.id === soundSelect.value);
  if (preset) {
    recordHistory();
    applySynthSoundPreset(currentLine(), preset);
    refreshSynthLineUi();
  }
  soundSelect.value = '';
});

const waveformSelect = document.createElement('select');
waveformSelect.setAttribute('aria-label', 'Synth waveform');
for (const waveform of ['sine', 'triangle', 'sawtooth', 'square'] as const) {
  const option = document.createElement('option');
  option.value = waveform;
  option.textContent = waveform;
  waveformSelect.append(option);
}
waveformSelect.addEventListener('change', () => {
  currentLine().waveform = waveformSelect.value as SynthWaveform;
  persist();
});
const waveformGroup = document.createElement('label');
waveformGroup.className = 'control';
const waveformLabel = document.createElement('span');
waveformLabel.className = 'control-label';
waveformLabel.textContent = 'Waveform';
waveformGroup.append(waveformLabel, waveformSelect);
toneGrid.append(waveformGroup);

const filterSelect = document.createElement('select');
filterSelect.setAttribute('aria-label', 'Synth filter type');
for (const filterType of SYNTH_FILTER_TYPES) {
  const option = document.createElement('option');
  option.value = filterType;
  option.textContent =
    filterType === 'lowpass' ? 'Lowpass' : filterType === 'bandpass' ? 'Bandpass' : 'Highpass';
  filterSelect.append(option);
}
const filterGroup = document.createElement('label');
filterGroup.className = 'control';
const filterLabel = document.createElement('span');
filterLabel.className = 'control-label';
filterLabel.textContent = 'Filter';
filterGroup.append(filterLabel, filterSelect);
toneGrid.append(filterGroup);
filterSelect.addEventListener('change', () => {
  currentLine().filterType = filterSelect.value as SynthFilterType;
  persist();
});

const cutoffInput = document.createElement('input');
cutoffInput.type = 'range';
cutoffInput.min = String(SYNTH_MIN_CUTOFF);
cutoffInput.max = String(SYNTH_MAX_CUTOFF);
cutoffInput.step = '10';
cutoffInput.value = String(SYNTH_DEFAULT_CUTOFF);
cutoffInput.setAttribute('aria-label', 'Synth cutoff in Hz');
cutoffInput.dataset.midiTarget = 'synthCutoff';
const cutoffReadout = document.createElement('output');
cutoffReadout.textContent = `${SYNTH_DEFAULT_CUTOFF} Hz`;
const cutoffGroup = document.createElement('label');
cutoffGroup.className = 'control';
const cutoffLabel = document.createElement('span');
cutoffLabel.className = 'control-label';
cutoffLabel.textContent = 'Cutoff';
cutoffGroup.append(cutoffLabel, cutoffInput, cutoffReadout);
toneGrid.append(cutoffGroup);

cutoffInput.addEventListener('input', () => {
  const value = clamp(Number(cutoffInput.value), SYNTH_MIN_CUTOFF, SYNTH_MAX_CUTOFF);
  currentLine().cutoff = value;
  cutoffReadout.textContent = `${Math.round(value)} Hz`;
  persist();
});

const octaveSelect = document.createElement('select');
octaveSelect.setAttribute('aria-label', 'Synth octave');
for (let octave = MIN_SYNTH_OCTAVE; octave <= MAX_SYNTH_OCTAVE; octave++) {
  const option = document.createElement('option');
  option.value = String(octave);
  option.textContent = octave > 0 ? `+${octave}` : String(octave);
  octaveSelect.append(option);
}
const octaveGroup = document.createElement('label');
octaveGroup.className = 'control';
const octaveLabel = document.createElement('span');
octaveLabel.className = 'control-label';
octaveLabel.textContent = 'Octave';
octaveGroup.append(octaveLabel, octaveSelect);
shapeGrid.append(octaveGroup);

octaveSelect.addEventListener('change', () => {
  const value = clamp(Math.round(Number(octaveSelect.value)), MIN_SYNTH_OCTAVE, MAX_SYNTH_OCTAVE);
  currentLine().octave = value;
  buildGrids();
  persist();
});

const transposeInput = document.createElement('input');
transposeInput.type = 'number';
transposeInput.min = String(MIN_SYNTH_TRANSPOSE);
transposeInput.max = String(MAX_SYNTH_TRANSPOSE);
transposeInput.step = '1';
transposeInput.value = '0';
transposeInput.className = 'bpm-number synth-number';
transposeInput.setAttribute('aria-label', 'Synth transpose');
const transposeReadout = document.createElement('output');
transposeReadout.textContent = '0 st';
const transposeGroup = document.createElement('label');
transposeGroup.className = 'control';
const transposeLabel = document.createElement('span');
transposeLabel.className = 'control-label';
transposeLabel.textContent = 'Transpose';
transposeGroup.append(transposeLabel, transposeInput, transposeReadout);
shapeGrid.append(transposeGroup);

function applyTranspose(value: number): void {
  const clamped = clamp(Math.round(value), MIN_SYNTH_TRANSPOSE, MAX_SYNTH_TRANSPOSE);
  currentLine().transpose = clamped;
  transposeInput.value = String(clamped);
  transposeReadout.textContent = `${clamped > 0 ? '+' : ''}${clamped} st`;
  buildGrids();
  persist();
}

transposeInput.addEventListener('input', () => {
  if (transposeInput.value.trim() === '') {
    return;
  }
  const raw = Number(transposeInput.value);
  if (
    !Number.isFinite(raw) ||
    !Number.isInteger(raw) ||
    raw < MIN_SYNTH_TRANSPOSE ||
    raw > MAX_SYNTH_TRANSPOSE
  ) {
    return;
  }
  applyTranspose(raw);
});

transposeInput.addEventListener('change', () => {
  const raw = Number(transposeInput.value);
  applyTranspose(Number.isFinite(raw) ? raw : 0);
});

const decayInput = document.createElement('input');
decayInput.type = 'range';
decayInput.min = String(SYNTH_MIN_DECAY * 1000);
decayInput.max = String(SYNTH_MAX_DECAY * 1000);
decayInput.step = '10';
decayInput.value = String(SYNTH_DEFAULT_DECAY * 1000);
decayInput.setAttribute('aria-label', 'Synth decay');
const decayReadout = document.createElement('output');
decayReadout.textContent = `${SYNTH_DEFAULT_DECAY.toFixed(2)} s`;
const decayGroup = document.createElement('label');
decayGroup.className = 'control';
const decayLabel = document.createElement('span');
decayLabel.className = 'control-label';
decayLabel.textContent = 'Decay';
decayGroup.append(decayLabel, decayInput, decayReadout);
shapeGrid.append(decayGroup);

decayInput.addEventListener('input', () => {
  const value = clamp(Number(decayInput.value) / 1000, SYNTH_MIN_DECAY, SYNTH_MAX_DECAY);
  currentLine().decay = value;
  decayReadout.textContent = `${value.toFixed(2)} s`;
  persist();
});

function addSynthRange(options: {
  label: string;
  aria: string;
  className: string;
  min: number;
  max: number;
  step: number;
  value: number;
  format: (value: number) => string;
  apply: (value: number) => void;
  container: HTMLElement;
}): HTMLInputElement {
  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(options.min);
  input.max = String(options.max);
  input.step = String(options.step);
  input.value = String(options.value);
  input.setAttribute('aria-label', options.aria);
  const readout = document.createElement('output');
  readout.className = options.className;
  readout.textContent = options.format(options.value);
  const group = document.createElement('label');
  group.className = 'control';
  const label = document.createElement('span');
  label.className = 'control-label';
  label.textContent = options.label;
  group.append(label, input, readout);
  options.container.append(group);
  let gestureRecorded = false;
  input.addEventListener('input', () => {
    if (!gestureRecorded) {
      recordHistory();
      gestureRecorded = true;
    }
    const value = clamp(Number(input.value), options.min, options.max);
    readout.textContent = options.format(value);
    options.apply(value);
    schedulePersist();
  });
  input.addEventListener('change', () => {
    gestureRecorded = false;
    flushPersist();
  });
  return input;
}

const resonanceInput = addSynthRange({
  label: 'Resonance',
  aria: 'Synth resonance',
  className: 'out-resonance',
  min: SYNTH_MIN_RESONANCE,
  max: SYNTH_MAX_RESONANCE,
  step: 0.1,
  value: SYNTH_DEFAULT_RESONANCE,
  format: (value) => value.toFixed(1),
  apply: (value) => {
    currentLine().resonance = value;
  },
  container: toneGrid,
});

resonanceInput.dataset.midiTarget = 'synthResonance';

const attackInput = addSynthRange({
  label: 'Attack',
  aria: 'Synth attack',
  className: 'out-attack',
  min: SYNTH_MIN_ATTACK * 1000,
  max: SYNTH_MAX_ATTACK * 1000,
  step: 1,
  value: Math.round(SYNTH_DEFAULT_ATTACK * 1000),
  format: (value) => `${Math.round(value)} ms`,
  apply: (value) => {
    currentLine().attack = value / 1000;
  },
  container: shapeGrid,
});

const levelInput = addSynthRange({
  label: 'Level',
  aria: 'Synth level',
  className: 'out-level',
  min: 0,
  max: 100,
  step: 1,
  value: 100,
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    currentLine().level = value / 100;
  },
  container: toneGrid,
});

const arpSelect = document.createElement('select');
arpSelect.setAttribute('aria-label', 'Synth arpeggiator');
for (const mode of SYNTH_ARP_MODES) {
  const option = document.createElement('option');
  option.value = mode;
  option.textContent = mode;
  arpSelect.append(option);
}
arpSelect.value = 'off';
const arpGroup = document.createElement('label');
arpGroup.className = 'control';
const arpLabel = document.createElement('span');
arpLabel.className = 'control-label';
arpLabel.textContent = 'Arp';
arpGroup.append(arpLabel, arpSelect);
shapeGrid.append(arpGroup);

arpSelect.addEventListener('change', () => {
  currentLine().arp = arpSelect.value as SynthArp;
  persist();
});

const chordSelect = document.createElement('select');
chordSelect.setAttribute('aria-label', 'Synth chord');
for (const chord of CHORD_TYPES) {
  const option = document.createElement('option');
  option.value = chord;
  option.textContent =
    chord === 'off' ? 'Off' : chord === 'major' ? 'Major' : chord === 'minor' ? 'Minor' : 'Fifth';
  chordSelect.append(option);
}
chordSelect.value = 'off';
const chordGroup = document.createElement('label');
chordGroup.className = 'control';
const chordLabel = document.createElement('span');
chordLabel.className = 'control-label';
chordLabel.textContent = 'Chord';
chordGroup.append(chordLabel, chordSelect);
shapeGrid.append(chordGroup);
chordSelect.addEventListener('change', () => {
  currentLine().chord = chordSelect.value as SynthChord;
  persist();
});

const vibratoDepthInput = addSynthRange({
  label: 'Vibrato',
  aria: 'Synth vibrato depth',
  className: 'out-vibrato-depth',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round(currentLine().vibratoDepth * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    currentLine().vibratoDepth = value / 100;
  },
  container: modGrid,
});

const vibratoRateInput = addSynthRange({
  label: 'Rate',
  aria: 'Synth vibrato rate',
  className: 'out-vibrato-rate',
  min: MIN_VIBRATO_RATE,
  max: MAX_VIBRATO_RATE,
  step: 0.1,
  value: currentLine().vibratoRate,
  format: (value) => `${value.toFixed(1)} Hz`,
  apply: (value) => {
    currentLine().vibratoRate = value;
  },
  container: modGrid,
});

const delaySendInput = addSynthRange({
  label: 'Delay send',
  aria: 'Synth delay send',
  className: 'out-delay-send',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round((currentLine().delaySend ?? 1) * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    currentLine().delaySend = value / 100;
  },
  container: modGrid,
});

const delayTimeSelect = document.createElement('select');
delayTimeSelect.setAttribute('aria-label', 'Synth delay time');
for (const option of [
  { value: '0', label: 'Global' },
  { value: '1', label: '1/16' },
  { value: '2', label: '1/8' },
  { value: '3', label: '3/16' },
  { value: '4', label: '1/4' },
]) {
  const element = document.createElement('option');
  element.value = option.value;
  element.textContent = option.label;
  delayTimeSelect.append(element);
}
const delayTimeGroup = document.createElement('label');
delayTimeGroup.className = 'control';
const delayTimeLabel = document.createElement('span');
delayTimeLabel.className = 'control-label';
delayTimeLabel.textContent = 'Delay time';
delayTimeGroup.append(delayTimeLabel, delayTimeSelect);
modGrid.append(delayTimeGroup);
delayTimeSelect.addEventListener('change', () => {
  currentLine().delaySteps = Number(delayTimeSelect.value) as 0 | 1 | 2 | 3 | 4;
  updateEchoAudio();
  persist();
});

const lfoTargetSelect = document.createElement('select');
lfoTargetSelect.setAttribute('aria-label', 'Synth LFO target');
for (const target of LFO_TARGETS) {
  const option = document.createElement('option');
  option.value = target;
  option.textContent = target === 'off' ? 'Off' : target === 'cutoff' ? 'Cutoff' : 'Level';
  lfoTargetSelect.append(option);
}
const lfoTargetGroup = document.createElement('label');
lfoTargetGroup.className = 'control';
const lfoTargetLabel = document.createElement('span');
lfoTargetLabel.className = 'control-label';
lfoTargetLabel.textContent = 'LFO target';
lfoTargetGroup.append(lfoTargetLabel, lfoTargetSelect);
modGrid.append(lfoTargetGroup);
lfoTargetSelect.addEventListener('change', () => {
  currentLine().lfoTarget = lfoTargetSelect.value as LfoTarget;
  updateLfoControls();
  persist();
});

const lfoRateInput = addSynthRange({
  label: 'LFO rate',
  aria: 'Synth LFO rate',
  className: 'out-lfo-rate',
  min: MIN_LFO_RATE,
  max: MAX_LFO_RATE,
  step: 0.1,
  value: currentLine().lfoRate,
  format: (value) => `${value.toFixed(1)} Hz`,
  apply: (value) => {
    currentLine().lfoRate = value;
  },
  container: modGrid,
});

const lfoSyncSelect = document.createElement('select');
lfoSyncSelect.setAttribute('aria-label', 'Synth LFO sync');
for (const option of LFO_SYNC_OPTIONS) {
  const element = document.createElement('option');
  element.value = option;
  element.textContent = option === 'off' ? 'Off' : option;
  lfoSyncSelect.append(element);
}
const lfoSyncGroup = document.createElement('label');
lfoSyncGroup.className = 'control';
const lfoSyncLabel = document.createElement('span');
lfoSyncLabel.className = 'control-label';
lfoSyncLabel.textContent = 'LFO sync';
lfoSyncGroup.append(lfoSyncLabel, lfoSyncSelect);
modGrid.append(lfoSyncGroup);
lfoSyncSelect.addEventListener('change', () => {
  currentLine().lfoSync = lfoSyncSelect.value as LfoSync;
  updateLfoControls();
  persist();
});

const lfoDepthInput = addSynthRange({
  label: 'LFO depth',
  aria: 'Synth LFO depth',
  className: 'out-lfo-depth',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round(currentLine().lfoDepth * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    currentLine().lfoDepth = value / 100;
  },
  container: modGrid,
});

function updateLfoControls(): void {
  const off = (currentLine().lfoTarget ?? 'off') === 'off';
  const synced = (currentLine().lfoSync ?? 'off') !== 'off';
  lfoRateInput.disabled = off || synced;
  lfoSyncSelect.disabled = off;
  lfoDepthInput.disabled = off;
}

const filterEnvInput = addSynthRange({
  label: 'Filter env',
  aria: 'Synth filter envelope',
  className: 'out-filter-env',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round(currentLine().filterEnv * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    currentLine().filterEnv = value / 100;
  },
  container: modGrid,
});

const echoMixInput = addSynthRange({
  label: 'Echo',
  aria: 'Echo mix',
  className: 'out-echo-mix',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round(echoMix * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    echoMix = value / 100;
    updateEchoAudio();
  },
  container: fxGrid,
});

const echoFeedbackInput = addSynthRange({
  label: 'Feedback',
  aria: 'Echo feedback',
  className: 'out-echo-feedback',
  min: 0,
  max: 80,
  step: 1,
  value: Math.round(echoFeedback * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    echoFeedback = value / 100;
    updateEchoAudio();
  },
  container: fxGrid,
});

const echoTimeSelect = document.createElement('select');
echoTimeSelect.setAttribute('aria-label', 'Echo time');
for (const option of ECHO_STEP_OPTIONS) {
  const element = document.createElement('option');
  element.value = String(option);
  element.textContent =
    option === 1 ? '1/16' : option === 2 ? '1/8' : option === 3 ? '3/16' : '1/4';
  echoTimeSelect.append(element);
}
echoTimeSelect.value = String(echoSteps);
echoTimeSelect.addEventListener('change', () => {
  recordHistory();
  const raw = Number(echoTimeSelect.value);
  echoSteps = clamp(Math.round(raw), 1, 4) as EchoSteps;
  updateEchoAudio();
  persist();
});
const echoTimeGroup = document.createElement('label');
echoTimeGroup.className = 'control';
const echoTimeLabel = document.createElement('span');
echoTimeLabel.className = 'control-label';
echoTimeLabel.textContent = 'Time';
echoTimeGroup.append(echoTimeLabel, echoTimeSelect);
fxGrid.append(echoTimeGroup);

const reverbMixInput = addSynthRange({
  label: 'Reverb',
  aria: 'Reverb mix',
  className: 'out-reverb-mix',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round(reverbMix * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    reverbMix = value / 100;
    updateEchoAudio();
  },
  container: fxGrid,
});

const reverbSizeInput = addSynthRange({
  label: 'Size',
  aria: 'Reverb size',
  className: 'out-reverb-size',
  min: MIN_REVERB_SIZE,
  max: MAX_REVERB_SIZE,
  step: 0.1,
  value: reverbSize,
  format: (value) => `${value.toFixed(1)} s`,
  apply: (value) => {
    reverbSize = value;
    updateEchoAudio();
  },
  container: fxGrid,
});

const chorusMixInput = addSynthRange({
  label: 'Chorus',
  aria: 'Chorus mix',
  className: 'out-chorus-mix',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round(chorusMix * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    chorusMix = value / 100;
    updateEchoAudio();
  },
  container: fxGrid,
});

const chorusRateInput = addSynthRange({
  label: 'Chorus rate',
  aria: 'Chorus rate',
  className: 'out-chorus-rate',
  min: MIN_CHORUS_RATE,
  max: MAX_CHORUS_RATE,
  step: 0.1,
  value: chorusRate,
  format: (value) => `${value.toFixed(1)} Hz`,
  apply: (value) => {
    chorusRate = value;
    updateEchoAudio();
  },
  container: fxGrid,
});

const chorusDepthInput = addSynthRange({
  label: 'Chorus depth',
  aria: 'Chorus depth',
  className: 'out-chorus-depth',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round(chorusDepth * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    chorusDepth = value / 100;
    updateEchoAudio();
  },
  container: fxGrid,
});

const phaserMixInput = addSynthRange({
  label: 'Phaser',
  aria: 'Phaser mix',
  className: 'out-phaser-mix',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round(phaserMix * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    phaserMix = value / 100;
    updateEchoAudio();
  },
  container: fxGrid,
});

const phaserRateInput = addSynthRange({
  label: 'Phaser rate',
  aria: 'Phaser rate',
  className: 'out-phaser-rate',
  min: MIN_PHASER_RATE,
  max: MAX_PHASER_RATE,
  step: 0.1,
  value: phaserRate,
  format: (value) => `${value.toFixed(1)} Hz`,
  apply: (value) => {
    phaserRate = value;
    updateEchoAudio();
  },
  container: fxGrid,
});

const phaserDepthInput = addSynthRange({
  label: 'Phaser depth',
  aria: 'Phaser depth',
  className: 'out-phaser-depth',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round(phaserDepth * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    phaserDepth = value / 100;
    updateEchoAudio();
  },
  container: fxGrid,
});

const sidechainInput = addSynthRange({
  label: 'Sidechain',
  aria: 'Sidechain',
  className: 'out-sidechain',
  min: 0,
  max: 100,
  step: 1,
  value: Math.round(sidechainAmount * 100),
  format: (value) => `${Math.round(value)}%`,
  apply: (value) => {
    sidechainAmount = value / 100;
    saveMasterFx();
  },
  container: fxGrid,
});

const eqLowInput = addSynthRange({
  label: 'EQ low',
  aria: 'EQ low',
  className: 'out-eq-low',
  min: -12,
  max: 12,
  step: 1,
  value: eqLow,
  format: (value) => `${value > 0 ? '+' : ''}${Math.round(value)} dB`,
  apply: (value) => {
    eqLow = value;
    saveMasterFx();
    updateMasterAudio();
  },
  container: fxGrid,
});

const eqMidInput = addSynthRange({
  label: 'EQ mid',
  aria: 'EQ mid',
  className: 'out-eq-mid',
  min: -12,
  max: 12,
  step: 1,
  value: eqMid,
  format: (value) => `${value > 0 ? '+' : ''}${Math.round(value)} dB`,
  apply: (value) => {
    eqMid = value;
    saveMasterFx();
    updateMasterAudio();
  },
  container: fxGrid,
});

const eqHighInput = addSynthRange({
  label: 'EQ high',
  aria: 'EQ high',
  className: 'out-eq-high',
  min: -12,
  max: 12,
  step: 1,
  value: eqHigh,
  format: (value) => `${value > 0 ? '+' : ''}${Math.round(value)} dB`,
  apply: (value) => {
    eqHigh = value;
    saveMasterFx();
    updateMasterAudio();
  },
  container: fxGrid,
});

const synthScroll = document.createElement('div');
synthScroll.className = 'grid-scroll synth-scroll';
synthSection.section.append(synthScroll);
const synthScrollHint = document.createElement('div');
synthScrollHint.className = 'scroll-hint';
synthScrollHint.textContent = 'Swipe the notes sideways to see all steps →';
synthSection.section.append(synthScrollHint);
const synthGrid = document.createElement('div');
synthGrid.className = 'grid synth-grid';
synthScroll.append(synthGrid);

function currentLine(): SynthLine {
  const line = pattern.lines[activeLine] ?? pattern.lines[0];
  if (!line) {
    throw new Error('No synth line available');
  }
  return line;
}

function syncSynthControls(): void {
  const line = currentLine();
  soundSelect.value = '';
  waveformSelect.value = line.waveform;
  filterSelect.value = line.filterType ?? 'lowpass';
  cutoffInput.value = String(line.cutoff);
  cutoffReadout.textContent = `${Math.round(line.cutoff)} Hz`;
  octaveSelect.value = String(line.octave);
  transposeInput.value = String(line.transpose);
  transposeReadout.textContent = `${line.transpose > 0 ? '+' : ''}${line.transpose} st`;
  arpSelect.value = line.arp;
  chordSelect.value = line.chord ?? 'off';
  decayInput.value = String(Math.round(line.decay * 1000));
  decayReadout.textContent = `${line.decay.toFixed(2)} s`;
  resonanceInput.value = String(line.resonance);
  const resoOut = resonanceInput.parentElement?.querySelector<HTMLOutputElement>('.out-resonance');
  if (resoOut) {
    resoOut.textContent = line.resonance.toFixed(1);
  }
  attackInput.value = String(Math.round(line.attack * 1000));
  const attackOut = attackInput.parentElement?.querySelector<HTMLOutputElement>('.out-attack');
  if (attackOut) {
    attackOut.textContent = `${Math.round(line.attack * 1000)} ms`;
  }
  levelInput.value = String(Math.round(line.level * 100));
  const levelOut = levelInput.parentElement?.querySelector<HTMLOutputElement>('.out-level');
  if (levelOut) {
    levelOut.textContent = `${Math.round(line.level * 100)}%`;
  }
  delayTimeSelect.value = String(line.delaySteps ?? 0);
  lfoTargetSelect.value = line.lfoTarget ?? 'off';
  lfoSyncSelect.value = line.lfoSync ?? 'off';
  lfoRateInput.value = String(line.lfoRate ?? 1);
  const lfoRateOut = lfoRateInput.parentElement?.querySelector<HTMLOutputElement>('.out-lfo-rate');
  if (lfoRateOut) {
    lfoRateOut.textContent = `${(line.lfoRate ?? 1).toFixed(1)} Hz`;
  }
  lfoDepthInput.value = String(Math.round((line.lfoDepth ?? 0) * 100));
  const lfoDepthOut =
    lfoDepthInput.parentElement?.querySelector<HTMLOutputElement>('.out-lfo-depth');
  if (lfoDepthOut) {
    lfoDepthOut.textContent = `${Math.round((line.lfoDepth ?? 0) * 100)}%`;
  }
  updateLfoControls();
  delaySendInput.value = String(Math.round((line.delaySend ?? 1) * 100));
  const delayOut =
    delaySendInput.parentElement?.querySelector<HTMLOutputElement>('.out-delay-send');
  if (delayOut) {
    delayOut.textContent = `${Math.round((line.delaySend ?? 1) * 100)}%`;
  }
  vibratoDepthInput.value = String(Math.round((line.vibratoDepth ?? 0) * 100));
  const vibOut =
    vibratoDepthInput.parentElement?.querySelector<HTMLOutputElement>('.out-vibrato-depth');
  if (vibOut) {
    vibOut.textContent = `${Math.round((line.vibratoDepth ?? 0) * 100)}%`;
  }
  vibratoRateInput.value = String(line.vibratoRate ?? 5.5);
  const rateOut =
    vibratoRateInput.parentElement?.querySelector<HTMLOutputElement>('.out-vibrato-rate');
  if (rateOut) {
    rateOut.textContent = `${(line.vibratoRate ?? 5.5).toFixed(1)} Hz`;
  }
  filterEnvInput.value = String(Math.round((line.filterEnv ?? 0) * 100));
  const filterOut =
    filterEnvInput.parentElement?.querySelector<HTMLOutputElement>('.out-filter-env');
  if (filterOut) {
    filterOut.textContent = `${Math.round((line.filterEnv ?? 0) * 100)}%`;
  }
}

function renderLineTabs(): void {
  lineTabs.innerHTML = '';
  pattern.lines.forEach((_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'synth-tab';
    button.textContent = `Synth ${index + 1}`;
    button.dataset.line = String(index);
    button.setAttribute('aria-pressed', String(index === activeLine));
    button.classList.toggle('active', index === activeLine);
    button.classList.toggle('muted', pattern.lines[index]?.muted ?? false);
    button.classList.toggle('soloed', pattern.lines[index]?.solo ?? false);
    button.addEventListener('click', () => selectLine(index));
    lineTabs.append(button);
  });
  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.className = 'synth-tab synth-add';
  addButton.textContent = '+ Add';
  addButton.addEventListener('click', addLine);
  lineTabs.append(addButton);
  const muteButton = document.createElement('button');
  muteButton.type = 'button';
  muteButton.className = 'synth-tab synth-mute';
  muteButton.textContent = 'Mute';
  muteButton.setAttribute('aria-pressed', String(currentLine().muted));
  muteButton.classList.toggle('active', currentLine().muted);
  muteButton.addEventListener('click', toggleMute);
  lineTabs.append(muteButton);
  const soloButton = document.createElement('button');
  soloButton.type = 'button';
  soloButton.className = 'synth-tab synth-solo';
  soloButton.textContent = 'Solo';
  soloButton.setAttribute('aria-pressed', String(currentLine().solo));
  soloButton.classList.toggle('active', currentLine().solo);
  soloButton.addEventListener('click', toggleSolo);
  lineTabs.append(soloButton);

  const lineMenu = document.createElement('details');
  lineMenu.className = 'menu line-menu';
  const lineSummary = document.createElement('summary');
  lineSummary.className = 'menu-toggle';
  lineSummary.textContent = 'Line options';
  const linePanel = document.createElement('div');
  linePanel.className = 'menu-panel';
  lineMenu.append(lineSummary, linePanel);
  lineTabs.append(lineMenu);

  const duplicateButton = document.createElement('button');
  duplicateButton.type = 'button';
  duplicateButton.className = 'preset synth-duplicate';
  duplicateButton.textContent = 'Duplicate';
  duplicateButton.addEventListener('click', duplicateLine);
  linePanel.append(duplicateButton);

  const presetNameInput = document.createElement('input');
  presetNameInput.type = 'text';
  presetNameInput.className = 'library-name';
  presetNameInput.placeholder = 'Preset name';
  presetNameInput.setAttribute('aria-label', 'User preset name');
  const savePresetButton = document.createElement('button');
  savePresetButton.type = 'button';
  savePresetButton.className = 'preset save-user-preset';
  savePresetButton.textContent = 'Save preset';
  const presetRow = document.createElement('div');
  presetRow.className = 'library-row';
  presetRow.append(presetNameInput, savePresetButton);
  const presetList = document.createElement('div');
  presetList.className = 'user-presets';
  linePanel.append(presetRow, presetList);

  interface UserPreset {
    name: string;
    data: Partial<SynthLine>;
  }
  const USER_PRESET_KEY = 'groovebox/user-presets';
  const readUserPresets = (): UserPreset[] => {
    try {
      const raw = JSON.parse(localStorage.getItem(USER_PRESET_KEY) ?? '[]') as unknown;
      return Array.isArray(raw)
        ? raw.filter(
            (entry): entry is UserPreset =>
              typeof entry === 'object' &&
              entry !== null &&
              typeof (entry as UserPreset).name === 'string' &&
              typeof (entry as UserPreset).data === 'object',
          )
        : [];
    } catch {
      return [];
    }
  };
  const writeUserPresets = (presets: UserPreset[]): void => {
    localStorage.setItem(USER_PRESET_KEY, JSON.stringify(presets));
  };
  const captureLine = (line: SynthLine): Partial<SynthLine> => ({
    waveform: line.waveform,
    cutoff: line.cutoff,
    octave: line.octave,
    transpose: line.transpose,
    decay: line.decay,
    attack: line.attack,
    resonance: line.resonance,
    level: line.level,
    arp: line.arp,
    chord: line.chord,
    filterType: line.filterType,
    delaySend: line.delaySend,
    delaySteps: line.delaySteps,
    lfoTarget: line.lfoTarget,
    lfoRate: line.lfoRate,
    lfoDepth: line.lfoDepth,
    vibratoDepth: line.vibratoDepth,
    vibratoRate: line.vibratoRate,
    filterEnv: line.filterEnv,
  });
  const applyUserPreset = (preset: UserPreset): void => {
    recordHistory();
    Object.assign(currentLine(), preset.data);
    syncSynthControls();
    persist();
    updateHistoryButtons();
  };
  const renderUserPresets = (): void => {
    presetList.replaceChildren();
    const presets = readUserPresets();
    if (presets.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'song-empty';
      empty.textContent = 'No user presets saved.';
      presetList.append(empty);
      return;
    }
    presets.forEach((preset, index) => {
      const row = document.createElement('div');
      row.className = 'library-row';
      const load = document.createElement('button');
      load.type = 'button';
      load.className = 'preset load-user-preset';
      load.textContent = preset.name;
      load.addEventListener('click', () => applyUserPreset(preset));
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'preset delete-user-preset';
      del.textContent = '×';
      del.title = `Delete ${preset.name}`;
      del.setAttribute('aria-label', `Delete preset ${preset.name}`);
      del.addEventListener('click', () => {
        const next = readUserPresets();
        next.splice(index, 1);
        writeUserPresets(next);
        renderUserPresets();
      });
      row.append(load, del);
      presetList.append(row);
    });
  };
  savePresetButton.addEventListener('click', () => {
    const name = presetNameInput.value.trim() || `Preset ${readUserPresets().length + 1}`;
    const presets = readUserPresets().filter((entry) => entry.name !== name);
    presets.push({ name, data: captureLine(currentLine()) });
    writeUserPresets(presets);
    presetNameInput.value = '';
    renderUserPresets();
  });
  renderUserPresets();
  const removeButton = document.createElement('button');
  removeButton.type = 'button';
  removeButton.className = 'preset synth-remove';
  removeButton.textContent = 'Remove';
  removeButton.disabled = pattern.lines.length <= 1;
  removeButton.addEventListener('click', removeLine);
  linePanel.append(removeButton);
}

function refreshSynthLineUi(): void {
  renderLineTabs();
  syncSynthControls();
  buildGrids();
  persist();
}

function selectLine(index: number): void {
  if (index < 0 || index >= pattern.lines.length || index === activeLine) {
    return;
  }
  activeLine = index;
  selectedSynth = null;
  refreshSynthLineUi();
}

function addLine(): void {
  recordHistory();
  addSynthLine(pattern, steps);
  activeLine = pattern.lines.length - 1;
  refreshSynthLineUi();
}

function duplicateLine(): void {
  recordHistory();
  duplicateSynthLine(pattern, activeLine);
  activeLine = Math.min(activeLine + 1, pattern.lines.length - 1);
  refreshSynthLineUi();
}

function toggleMute(): void {
  recordHistory();
  const line = currentLine();
  line.muted = !line.muted;
  refreshSynthLineUi();
}

function toggleSolo(): void {
  recordHistory();
  const line = currentLine();
  line.solo = !line.solo;
  refreshSynthLineUi();
}

function removeLine(): void {
  if (pattern.lines.length <= 1) {
    return;
  }
  recordHistory();
  removeSynthLine(pattern, activeLine);
  activeLine = Math.min(activeLine, pattern.lines.length - 1);
  refreshSynthLineUi();
}

let drumCells: HTMLButtonElement[][] = [];
let synthCells: HTMLButtonElement[][] = [];
let columns: HTMLButtonElement[][] = [];
let highlightedStep = -1;

function stepLabel(step: number): string {
  return String(step + 1);
}

function applyGridLayout(grid: HTMLElement): void {
  if (grid === drumGrid && compactGrid) {
    grid.classList.add('compact');
    grid.style.gridTemplateColumns = 'repeat(8, minmax(0, 1fr))';
    grid.style.minWidth = '0';
    return;
  }
  grid.classList.remove('compact');
  grid.style.gridTemplateColumns = `84px repeat(${steps}, minmax(34px, 1fr))`;
  grid.style.minWidth = `${84 + steps * 39}px`;
}

function appendStepHeader(grid: HTMLElement): void {
  if (grid === drumGrid && compactGrid) {
    for (let step = 0; step < Math.min(8, steps); step++) {
      const number = document.createElement('div');
      number.className = 'step-number';
      number.textContent = stepLabel(step);
      grid.append(number);
    }
    return;
  }
  const corner = document.createElement('div');
  corner.className = 'corner';
  grid.append(corner);
  for (let step = 0; step < steps; step++) {
    const number = document.createElement('div');
    number.className = 'step-number';
    number.textContent = stepLabel(step);
    grid.append(number);
  }
}

function syncDrumCell(voice: Voice, step: number): void {
  const voiceIndex = VOICES.indexOf(voice);
  const cell = drumCells[voiceIndex]?.[step];
  if (!cell) {
    return;
  }
  const active = pattern.drums[voice][step] ?? false;
  const level = pattern.drumVelocity[voice]?.[step] ?? 0;
  cell.classList.toggle('active', active);
  cell.classList.toggle('accent', active && level === 1);
  cell.classList.toggle('ghost', active && level === 2);
  cell.dataset.velocity = String(active ? level : 0);
  cell.setAttribute('aria-pressed', String(active));
}

function syncSynthCell(pitchIndex: number, step: number): void {
  const cell = synthCells[pitchIndex]?.[step];
  if (!cell) {
    return;
  }
  const line = currentLine();
  const active = line.notes[pitchIndex]?.[step] ?? false;
  const level = line.velocity[pitchIndex]?.[step] ?? 0;
  const length = normalizeNoteLength(line.noteLength?.[pitchIndex]?.[step] ?? DEFAULT_NOTE_LENGTH);
  cell.classList.toggle('active', active);
  cell.classList.toggle('accent', active && level === 1);
  cell.classList.toggle('ghost', active && level === 2);
  cell.classList.toggle('sustained', active && length > 1);
  cell.classList.toggle('short', active && length < 1);
  cell.classList.toggle(
    'selected',
    selectedSynth?.pitch === pitchIndex && selectedSynth.step === step,
  );
  cell.dataset.velocity = String(active ? level : 0);
  cell.dataset.noteLength = String(length);
  cell.setAttribute('aria-pressed', String(active));
  const baseLabel =
    cell.dataset.baseLabel ??
    `Synth ${synthPitchLabel(pitchIndex, line.octave, line.transpose)} step ${stepLabel(step)}`;
  const suffix =
    active && length !== DEFAULT_NOTE_LENGTH ? `, note length ${noteLengthText(length)}` : '';
  cell.setAttribute('aria-label', `${baseLabel}${suffix}`);
}

function noteLengthText(length: number): string {
  return length === 0.5 ? '½ step' : length === 1 ? '1 step' : `${length} steps`;
}

function syncNoteLengthControl(): void {
  if (!selectedSynth) {
    noteLengthSelect.disabled = true;
    noteLengthSelect.value = String(DEFAULT_NOTE_LENGTH);
    return;
  }
  const line = currentLine();
  const { pitch, step } = selectedSynth;
  const active = line.notes[pitch]?.[step] ?? false;
  const length = normalizeNoteLength(line.noteLength?.[pitch]?.[step] ?? DEFAULT_NOTE_LENGTH);
  noteLengthSelect.disabled = !active;
  noteLengthSelect.value = String(length);
}

function setSelectedSynth(pitch: number, step: number): void {
  const previous = selectedSynth;
  if (previous?.pitch === pitch && previous.step === step) {
    return;
  }
  selectedSynth = { pitch, step };
  if (previous) {
    syncSynthCell(previous.pitch, previous.step);
  }
  syncSynthCell(pitch, step);
  syncNoteLengthControl();
}

function syncAll(): void {
  for (const voice of VOICES) {
    for (let step = 0; step < steps; step++) {
      syncDrumCell(voice, step);
    }
  }
  for (let pitch = 0; pitch < SYNTH_PITCHES.length; pitch++) {
    for (let step = 0; step < steps; step++) {
      syncSynthCell(pitch, step);
    }
  }
  syncNoteLengthControl();
  updateEmptyState();
}

interface PaintSession {
  mode: boolean;
  painted: Set<string>;
}

let paintSession: PaintSession | null = null;
let suppressNextClick = false;
let touchHoldTimer: number | undefined;
let touchPaintActive = false;

function endPointerGesture(): void {
  if (touchHoldTimer !== undefined) {
    window.clearTimeout(touchHoldTimer);
    touchHoldTimer = undefined;
  }
  touchPaintActive = false;
  paintSession = null;
  window.setTimeout(() => {
    suppressNextClick = false;
  }, 0);
}

window.addEventListener('pointerup', endPointerGesture);
window.addEventListener('pointercancel', endPointerGesture);
window.addEventListener(
  'pointermove',
  (event) => {
    if (!touchPaintActive || !paintSession) {
      return;
    }
    event.preventDefault();
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const cell = target instanceof Element ? target.closest<HTMLButtonElement>('.step') : null;
    if (!cell) {
      return;
    }
    const step = Number(cell.dataset.step);
    if (!Number.isInteger(step)) {
      return;
    }
    if (cell.dataset.voice) {
      const voice = cell.dataset.voice as Voice;
      continuePaint(`drum:${voice}:${step}`, (mode) =>
        setDrumCell(voice, step, mode, mode ? velocityBrush : 0),
      );
    } else if (cell.dataset.pitch) {
      const pitch = Number(cell.dataset.pitch);
      if (Number.isInteger(pitch)) {
        continuePaint(`synth:${pitch}:${step}`, (mode) =>
          setSynthCell(pitch, step, mode, mode ? velocityBrush : 0),
        );
      }
    }
  },
  { passive: false },
);

function handleDrumKey(event: KeyboardEvent, voice: Voice, step: number): void {
  const focus = nextDrumFocus(VOICES.indexOf(voice), step, steps, VOICES.length, event.key);
  if (!focus) {
    return;
  }
  event.preventDefault();
  drumCells[focus.voiceIndex]?.[focus.step]?.focus();
}

function handleSynthKey(event: KeyboardEvent, pitch: number, step: number): void {
  const focus = nextSynthFocus(pitch, step, steps, SYNTH_PITCHES.length, event.key);
  if (!focus) {
    return;
  }
  event.preventDefault();
  synthCells[focus.pitch]?.[focus.step]?.focus();
}

function beginPaint(key: string, mode: boolean, apply: (mode: boolean) => void): void {
  recordHistory();
  paintSession = { mode, painted: new Set([key]) };
  apply(mode);
}

function continuePaint(key: string, apply: (mode: boolean) => void): void {
  if (!paintSession || paintSession.painted.has(key)) {
    return;
  }
  paintSession.painted.add(key);
  apply(paintSession.mode);
}

function setDrumCell(voice: Voice, step: number, active: boolean, level = 0): void {
  const currentActive = pattern.drums[voice][step] ?? false;
  const currentLevel = pattern.drumVelocity[voice]?.[step] ?? 0;
  const nextLevel = active ? level : 0;
  if (currentActive === active && (!active || currentLevel === nextLevel)) {
    return;
  }
  setDrumStep(pattern, voice, step, active, nextLevel);
  if (pattern.drumProbability?.[voice]) {
    pattern.drumProbability[voice][step] = active ? perfBrush.probability : DEFAULT_PROBABILITY;
  }
  if (pattern.drumRatchet?.[voice]) {
    pattern.drumRatchet[voice][step] = active ? perfBrush.ratchet : DEFAULT_RATCHET;
  }
  if (pattern.drumHumanize?.[voice]) {
    pattern.drumHumanize[voice][step] = active ? perfBrush.humanize : DEFAULT_HUMANIZE;
  }
  syncDrumCell(voice, step);
  if (active) {
    previewDrum(voice, nextLevel);
  }
  persist();
}

function setSynthCell(pitch: number, step: number, active: boolean, level = 0): void {
  const line = currentLine();
  const row = line.notes[pitch];
  const velocityRow = line.velocity[pitch];
  if (!row || !velocityRow) {
    return;
  }
  const currentActive = row[step] ?? false;
  const currentLevel = velocityRow[step] ?? 0;
  const nextLevel = active ? level : 0;
  if (currentActive === active && (!active || currentLevel === nextLevel)) {
    return;
  }
  setSynthStep(pattern, activeLine, pitch, step, active, nextLevel);
  if (line.probability?.[pitch]) {
    line.probability[pitch][step] = active ? perfBrush.probability : DEFAULT_PROBABILITY;
  }
  if (line.ratchet?.[pitch]) {
    line.ratchet[pitch][step] = active ? perfBrush.ratchet : DEFAULT_RATCHET;
  }
  if (line.humanize?.[pitch]) {
    line.humanize[pitch][step] = active ? perfBrush.humanize : DEFAULT_HUMANIZE;
  }
  if (line.noteLength?.[pitch] && (!currentActive || !active)) {
    line.noteLength[pitch][step] = DEFAULT_NOTE_LENGTH;
  }
  syncSynthCell(pitch, step);
  if (active) {
    const midi = SYNTH_PITCHES[pitch];
    if (midi !== undefined) {
      previewSynth(midi, nextLevel);
    }
  }
  syncNoteLengthControl();
  persist();
}

let lastGridStructureKey = '';

function buildGrids(): void {
  const viewLineForKeys = currentLine();
  const structureKey = [
    steps,
    compactGrid ? 'compact' : 'wide',
    pattern.lines.length,
    viewLineForKeys.octave,
    viewLineForKeys.transpose,
  ].join('|');
  if (structureKey === lastGridStructureKey) {
    if (highlightedStep >= 0) {
      for (const cell of columns[highlightedStep] ?? []) {
        cell.classList.remove('playing-column');
      }
    }
    highlightedStep = -1;
    syncAll();
    return;
  }
  lastGridStructureKey = structureKey;
  highlightedStep = -1;
  if (
    selectedSynth &&
    (selectedSynth.pitch < 0 ||
      selectedSynth.pitch >= SYNTH_PITCHES.length ||
      selectedSynth.step < 0 ||
      selectedSynth.step >= steps)
  ) {
    selectedSynth = null;
  }
  columns = Array.from({ length: steps }, () => []);
  drumGrid.innerHTML = '';
  synthGrid.innerHTML = '';
  compactGridButton.classList.toggle('active', compactGrid);
  compactGridButton.setAttribute('aria-pressed', String(compactGrid));
  drumScrollHint.hidden = compactGrid;
  applyGridLayout(drumGrid);
  applyGridLayout(synthGrid);
  appendStepHeader(drumGrid);
  appendStepHeader(synthGrid);
  const drumFragment = document.createDocumentFragment();
  const synthFragment = document.createDocumentFragment();

  drumCells = [];
  for (const voice of VOICES) {
    const rowLabel = document.createElement('button');
    rowLabel.type = 'button';
    rowLabel.className = 'row-label row-preview';
    rowLabel.textContent = VOICE_LABELS[voice];
    rowLabel.title = `Preview ${VOICE_LABELS[voice]}`;
    rowLabel.setAttribute('aria-label', `Preview ${VOICE_LABELS[voice]}`);
    rowLabel.addEventListener('click', () => previewDrum(voice));
    drumFragment.append(rowLabel);

    const rowCells: HTMLButtonElement[] = [];
    for (let step = 0; step < steps; step++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'step';
      cell.dataset.voice = voice;
      cell.dataset.step = String(step);
      cell.setAttribute('aria-pressed', 'false');
      cell.setAttribute('aria-label', `${VOICE_LABELS[voice]} step ${stepLabel(step)}`);
      if (step % 4 === 0) {
        cell.classList.add('beat');
      }
      drumFragment.append(cell);
      rowCells.push(cell);
      columns[step]?.push(cell);
    }
    drumCells.push(rowCells);
  }

  synthCells = SYNTH_PITCHES.map(() => []);
  const viewLine = currentLine();
  const viewOctave = viewLine.octave;
  const viewTranspose = viewLine.transpose;
  for (let pitch = SYNTH_PITCHES.length - 1; pitch >= 0; pitch--) {
    const midi = SYNTH_PITCHES[pitch];
    const rowLabel = document.createElement('button');
    rowLabel.type = 'button';
    rowLabel.className = 'row-label row-preview';
    rowLabel.textContent = synthPitchLabel(pitch, viewOctave, viewTranspose);
    rowLabel.title = `Preview ${synthPitchLabel(pitch, viewOctave, viewTranspose)}`;
    rowLabel.setAttribute(
      'aria-label',
      `Preview ${synthPitchLabel(pitch, viewOctave, viewTranspose)}`,
    );
    if (midi !== undefined) {
      rowLabel.addEventListener('click', () => previewSynth(midi));
    }
    synthFragment.append(rowLabel);

    const rowCells: HTMLButtonElement[] = [];
    for (let step = 0; step < steps; step++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'step synth-step';
      cell.dataset.pitch = String(pitch);
      cell.dataset.step = String(step);
      cell.setAttribute('aria-pressed', 'false');
      const baseLabel = `Synth ${synthPitchLabel(pitch, viewOctave, viewTranspose)} step ${stepLabel(step)}`;
      cell.setAttribute('aria-label', baseLabel);
      cell.dataset.baseLabel = baseLabel;
      if (step % 4 === 0) {
        cell.classList.add('beat');
      }
      synthFragment.append(cell);
      rowCells.push(cell);
      columns[step]?.push(cell);
    }
    synthCells[pitch] = rowCells;
  }
  drumGrid.append(drumFragment);
  synthGrid.append(synthFragment);
  syncAll();
}

function updateStepCountButtons(): void {
  for (const [count, button] of stepCountButtons) {
    const active = count === steps;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
}

function changeSteps(next: StepCount): void {
  if (next === steps) {
    return;
  }
  recordHistory();
  steps = next;
  slotSteps[activeSlot] = next;
  pattern = resizePattern(pattern, steps);
  slotPatterns[activeSlot] = pattern;
  audio?.scheduler.setSteps(steps);
  updateStepCountButtons();
  buildGrids();
  persist();
}

function setPlayhead(step: number): void {
  if (step === highlightedStep) {
    return;
  }
  if (highlightedStep >= 0) {
    for (const cell of columns[highlightedStep] ?? []) {
      cell.classList.remove('playing-column');
    }
  }
  highlightedStep = step;
  if (step >= 0) {
    for (const cell of columns[step] ?? []) {
      cell.classList.add('playing-column');
    }
  }
}

function currentBpm(): number {
  return clamp(Number(bpmInput.value), MIN_BPM, MAX_BPM);
}

function currentSwing(): number {
  return clamp(Number(swingInput.value), MIN_SWING, MAX_SWING);
}

function songToChain(sections: SongSection[]): string {
  return sections
    .map((section) =>
      section.slot.toUpperCase().repeat(Math.max(1, Math.min(MAX_SONG_REPEATS, section.repeats))),
    )
    .join('');
}

function effectiveChain(): string {
  return song.length > 0 ? songToChain(song) : chain;
}

function resetSongPlayback(): void {
  songSectionIndex = 0;
  songRepeatIndex = 0;
  chainPosition = 0;
  chainStarted = false;
}

function cloneSlots(source: Record<SlotId, Pattern>): Record<SlotId, Pattern> {
  return {
    a: clonePattern(source.a),
    b: clonePattern(source.b),
    c: clonePattern(source.c),
    d: clonePattern(source.d),
  };
}

function currentSession(): SavedSession {
  slotPatterns[activeSlot] = pattern;
  slotSteps[activeSlot] = steps;
  slotBpm[activeSlot] = currentBpm();
  const slots = cloneSlots(slotPatterns);
  return {
    steps,
    bpm: currentBpm(),
    swing: currentSwing(),
    volume,
    activeLine,
    pattern: slots[activeSlot],
    otherPattern: slots[activeSlot === 'a' ? 'b' : 'a'],
    activeSlot,
    chain,
    echoMix,
    echoFeedback,
    echoSteps,
    reverbMix,
    reverbSize,
    chorusMix,
    chorusRate,
    chorusDepth,
    phaserMix,
    phaserRate,
    phaserDepth,
    slots,
    slotSteps: { ...slotSteps },
    slotBpm: { ...slotBpm },
    song: song.map((section) => ({ ...section })),
  };
}

let persistTimer: number | undefined;

function persist(): void {
  saveSession(currentSession());
  updateEmptyState();
}

function schedulePersist(): void {
  if (persistTimer !== undefined) {
    return;
  }
  persistTimer = window.setTimeout(() => {
    persistTimer = undefined;
    persist();
  }, 120);
}

function flushPersist(): void {
  if (persistTimer === undefined) {
    return;
  }
  window.clearTimeout(persistTimer);
  persistTimer = undefined;
  persist();
}

window.addEventListener('pagehide', flushPersist);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    flushPersist();
  }
});

function updateMasterAudio(): void {
  if (!audio) {
    return;
  }
  const now = audio.ctx.currentTime;
  audio.masterEq.low.gain.setValueAtTime(eqLow, now);
  audio.masterEq.mid.gain.setValueAtTime(eqMid, now);
  audio.masterEq.high.gain.setValueAtTime(eqHigh, now);
}

function updateEchoAudio(): void {
  if (!audio) {
    return;
  }
  const now = audio.ctx.currentTime;
  const delayTime = echoSteps * stepDuration(currentBpm());
  audio.echoDelay.delayTime.cancelScheduledValues(now);
  audio.echoDelay.delayTime.setValueAtTime(delayTime, now);
  audio.echoWet.gain.setValueAtTime(echoMix, now);
  audio.echoFeedback.gain.setValueAtTime(echoFeedback, now);
  audio.reverbWet.gain.setValueAtTime(reverbMix, now);
  audio.chorusWet.gain.setValueAtTime(chorusMix, now);
  audio.chorusLfo.frequency.setValueAtTime(chorusRate, now);
  audio.chorusLfoGain.gain.setValueAtTime(chorusDepth * 0.008, now);
  audio.phaserWet.gain.setValueAtTime(phaserMix, now);
  audio.phaserLfo.frequency.setValueAtTime(phaserRate, now);
  audio.phaserLfoGain.gain.setValueAtTime(phaserDepth * 700, now);
  const currentAudio = audio;
  currentAudio.lineDelays.forEach((lineDelay, index) => {
    if (!lineDelay) {
      return;
    }
    const line = pattern.lines[index];
    const steps = line?.delaySteps || echoSteps;
    updateLineDelay(lineDelay, currentAudio.ctx, currentBpm(), steps, echoMix, echoFeedback);
  });
  if (audio.reverbSize !== reverbSize) {
    audio.reverbSize = reverbSize;
    audio.reverbConvolver.buffer = createReverbImpulse(audio.ctx, reverbSize);
  }
}

function syncDrumMixControls(): void {
  for (const voice of VOICES) {
    const controls = drumMixControls.get(voice);
    const mix = pattern.drumMix[voice];
    if (!controls || !mix) {
      continue;
    }
    controls.mute.classList.toggle('active', mix.muted);
    controls.mute.setAttribute('aria-pressed', String(mix.muted));
    controls.solo.classList.toggle('active', mix.solo);
    controls.solo.setAttribute('aria-pressed', String(mix.solo));
    controls.volume.value = String(Math.round(mix.volume * 100));
    controls.readout.textContent = `${Math.round(mix.volume * 100)}%`;
    controls.pan.value = String(Math.round((mix.pan ?? 0) * 100));
    controls.reverbSend.value = String(Math.round((mix.reverbSend ?? 0) * 100));
  }
}

function syncDrumSoundControls(): void {
  for (const voice of VOICES) {
    const controls = drumSoundControls.get(voice);
    const sound = pattern.drumSound[voice];
    if (!controls || !sound) {
      continue;
    }
    controls.tune.value = String(Math.round(sound.tune));
    controls.tuneOut.textContent = `${sound.tune > 0 ? '+' : ''}${Math.round(sound.tune)}`;
    controls.decay.value = String(Math.round(sound.decay * 100));
    controls.decayOut.textContent = `${sound.decay.toFixed(2)}×`;
    controls.tone.value = String(Math.round(sound.tone * 100));
    controls.toneOut.textContent = `${Math.round(sound.tone * 100)}%`;
  }
}

function updateSlotButtons(): void {
  for (const [slot, button] of slotButtons) {
    const active = slot === activeSlot;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
}

function applySlotChanges(): void {
  activeLine = Math.min(activeLine, pattern.lines.length - 1);
  updateStepCountButtons();
  updateSlotButtons();
  syncDrumMixControls();
  syncDrumSoundControls();
  syncSamplesControls();
  renderSongSections();
  renderLineTabs();
  syncSynthControls();
  buildGrids();
  persist();
}

function switchSlotState(slot: SlotId, record: boolean): void {
  if (slot === activeSlot) {
    return;
  }
  if (record) {
    recordHistory();
  }
  slotPatterns[activeSlot] = pattern;
  slotSteps[activeSlot] = steps;
  slotBpm[activeSlot] = currentBpm();
  activeSlot = slot;
  pattern = slotPatterns[slot] ?? emptyPattern(slotSteps[slot]);
  slotPatterns[slot] = pattern;
  steps = slotSteps[slot] ?? DEFAULT_STEPS;
  const nextBpm = slotBpm[slot] ?? DEFAULT_BPM;
  bpmInput.value = String(nextBpm);
  bpmNumber.value = String(nextBpm);
  bpmReadout.textContent = `${nextBpm} BPM`;
  if (record) {
    audio?.scheduler.setSteps(steps);
    audio?.scheduler.setBpm(nextBpm);
  } else {
    audio?.scheduler.setLoopConfig(steps, nextBpm);
  }
  updateEchoAudio();
  applySlotChanges();
  if (record) {
    updateHistoryButtons();
  }
}

function chooseSlot(slot: SlotId): void {
  switchSlotState(slot, true);
}

function switchSlotForChain(slot: SlotId): void {
  switchSlotState(slot, false);
}

function syncEchoControls(): void {
  echoMixInput.value = String(Math.round(echoMix * 100));
  const mixOut = echoMixInput.parentElement?.querySelector<HTMLOutputElement>('.out-echo-mix');
  if (mixOut) {
    mixOut.textContent = `${Math.round(echoMix * 100)}%`;
  }
  echoFeedbackInput.value = String(Math.round(echoFeedback * 100));
  const feedbackOut =
    echoFeedbackInput.parentElement?.querySelector<HTMLOutputElement>('.out-echo-feedback');
  if (feedbackOut) {
    feedbackOut.textContent = `${Math.round(echoFeedback * 100)}%`;
  }
  echoTimeSelect.value = String(echoSteps);
  reverbMixInput.value = String(Math.round(reverbMix * 100));
  const reverbOut =
    reverbMixInput.parentElement?.querySelector<HTMLOutputElement>('.out-reverb-mix');
  if (reverbOut) {
    reverbOut.textContent = `${Math.round(reverbMix * 100)}%`;
  }
  reverbSizeInput.value = String(reverbSize);
  const sizeOut =
    reverbSizeInput.parentElement?.querySelector<HTMLOutputElement>('.out-reverb-size');
  if (sizeOut) {
    sizeOut.textContent = `${reverbSize.toFixed(1)} s`;
  }
  const setRange = (input: HTMLInputElement, className: string, value: string, text: string) => {
    input.value = value;
    const out = input.parentElement?.querySelector<HTMLOutputElement>(`.${className}`);
    if (out) {
      out.textContent = text;
    }
  };
  setRange(
    chorusMixInput,
    'out-chorus-mix',
    String(Math.round(chorusMix * 100)),
    `${Math.round(chorusMix * 100)}%`,
  );
  setRange(chorusRateInput, 'out-chorus-rate', String(chorusRate), `${chorusRate.toFixed(1)} Hz`);
  setRange(
    chorusDepthInput,
    'out-chorus-depth',
    String(Math.round(chorusDepth * 100)),
    `${Math.round(chorusDepth * 100)}%`,
  );
  setRange(
    phaserMixInput,
    'out-phaser-mix',
    String(Math.round(phaserMix * 100)),
    `${Math.round(phaserMix * 100)}%`,
  );
  setRange(phaserRateInput, 'out-phaser-rate', String(phaserRate), `${phaserRate.toFixed(1)} Hz`);
  setRange(
    phaserDepthInput,
    'out-phaser-depth',
    String(Math.round(phaserDepth * 100)),
    `${Math.round(phaserDepth * 100)}%`,
  );
  setRange(
    sidechainInput,
    'out-sidechain',
    String(Math.round(sidechainAmount * 100)),
    `${Math.round(sidechainAmount * 100)}%`,
  );
  setRange(
    eqLowInput,
    'out-eq-low',
    String(eqLow),
    `${eqLow > 0 ? '+' : ''}${Math.round(eqLow)} dB`,
  );
  setRange(
    eqMidInput,
    'out-eq-mid',
    String(eqMid),
    `${eqMid > 0 ? '+' : ''}${Math.round(eqMid)} dB`,
  );
  setRange(
    eqHighInput,
    'out-eq-high',
    String(eqHigh),
    `${eqHigh > 0 ? '+' : ''}${Math.round(eqHigh)} dB`,
  );
  updateEchoAudio();
  updateMasterAudio();
}

function snapshot(): Snapshot {
  slotPatterns[activeSlot] = pattern;
  slotSteps[activeSlot] = steps;
  slotBpm[activeSlot] = currentBpm();
  return {
    steps,
    pattern: clonePattern(pattern),
    slotPatterns: cloneSlots(slotPatterns),
    slotSteps: { ...slotSteps },
    slotBpm: { ...slotBpm },
    song: song.map((section) => ({ ...section })),
    activeSlot,
    chain,
    activeLine,
    bpm: currentBpm(),
    swing: currentSwing(),
    volume,
    echoMix,
    echoFeedback,
    echoSteps,
    reverbMix,
    reverbSize,
    chorusMix,
    chorusRate,
    chorusDepth,
    phaserMix,
    phaserRate,
    phaserDepth,
  };
}

function updateHistoryButtons(): void {
  undoButton.disabled = undoStack.length === 0;
  redoButton.disabled = redoStack.length === 0;
}

function recordHistory(): void {
  undoStack.push(snapshot());
  if (undoStack.length > HISTORY_LIMIT) {
    undoStack.shift();
  }
  redoStack = [];
  updateHistoryButtons();
}

function restoreSnapshot(target: Snapshot): void {
  steps = target.steps;
  slotPatterns = cloneSlots(target.slotPatterns);
  slotSteps = { ...target.slotSteps };
  slotBpm = { ...target.slotBpm };
  song = target.song.map((section) => ({ ...section }));
  resetSongPlayback();
  activeSlot = target.activeSlot;
  pattern = clonePattern(target.pattern);
  slotPatterns[activeSlot] = pattern;
  chain = target.chain;
  activeLine = Math.min(target.activeLine, pattern.lines.length - 1);
  echoMix = target.echoMix;
  echoFeedback = target.echoFeedback;
  echoSteps = target.echoSteps;
  reverbMix = target.reverbMix;
  reverbSize = target.reverbSize;
  chorusMix = target.chorusMix;
  chorusRate = target.chorusRate;
  chorusDepth = target.chorusDepth;
  phaserMix = target.phaserMix;
  phaserRate = target.phaserRate;
  phaserDepth = target.phaserDepth;
  bpmInput.value = String(target.bpm);
  bpmNumber.value = String(target.bpm);
  bpmReadout.textContent = `${target.bpm} BPM`;
  swingInput.value = String(target.swing);
  swingReadout.textContent = `${target.swing}%`;
  volume = target.volume;
  volumeInput.value = String(Math.round(volume * 100));
  volumeReadout.textContent = `${Math.round(volume * 100)}%`;
  chainInput.value = chain;
  audio?.scheduler.setSteps(steps);
  audio?.scheduler.setBpm(target.bpm);
  audio?.scheduler.setSwing(target.swing);
  if (audio) {
    audio.master.gain.value = volume;
  }
  updateStepCountButtons();
  updateSlotButtons();
  syncDrumMixControls();
  syncDrumSoundControls();
  syncEchoControls();
  renderLineTabs();
  syncSynthControls();
  buildGrids();
  persist();
  updateHistoryButtons();
}

function applySession(session: SavedSession, resetHistory = true): void {
  activeSlot = session.activeSlot;
  slotPatterns = cloneSlots(session.slots);
  slotSteps = { ...session.slotSteps };
  slotBpm = { ...session.slotBpm };
  song = (session.song ?? []).map((section) => ({ ...section }));
  resetSongPlayback();
  steps = slotSteps[activeSlot] ?? session.steps;
  pattern = clonePattern(slotPatterns[activeSlot] ?? session.pattern);
  slotPatterns[activeSlot] = pattern;
  chain = session.chain;
  echoMix = session.echoMix;
  echoFeedback = session.echoFeedback;
  echoSteps = session.echoSteps;
  reverbMix = session.reverbMix;
  reverbSize = session.reverbSize;
  chorusMix = session.chorusMix;
  chorusRate = session.chorusRate;
  chorusDepth = session.chorusDepth;
  phaserMix = session.phaserMix;
  phaserRate = session.phaserRate;
  phaserDepth = session.phaserDepth;
  activeLine = Math.min(session.activeLine, pattern.lines.length - 1);
  volume = session.volume;
  const sessionBpm = slotBpm[activeSlot] ?? session.bpm;
  bpmInput.value = String(sessionBpm);
  bpmNumber.value = String(sessionBpm);
  bpmReadout.textContent = `${sessionBpm} BPM`;
  swingInput.value = String(session.swing);
  swingReadout.textContent = `${session.swing}%`;
  volumeInput.value = String(Math.round(volume * 100));
  volumeReadout.textContent = `${Math.round(volume * 100)}%`;
  chainInput.value = chain;
  chainPosition = 0;
  chainStarted = false;
  audio?.scheduler.setSteps(steps);
  audio?.scheduler.setBpm(sessionBpm);
  audio?.scheduler.setSwing(session.swing);
  if (audio) {
    audio.master.gain.value = volume;
  }
  updateStepCountButtons();
  updateSlotButtons();
  syncDrumMixControls();
  syncDrumSoundControls();
  syncEchoControls();
  renderLineTabs();
  syncSynthControls();
  buildGrids();
  persist();
  if (resetHistory) {
    undoStack.length = 0;
    redoStack = [];
  }
  updateHistoryButtons();
}

function undo(): void {
  const previous = undoStack.pop();
  if (!previous) {
    return;
  }
  redoStack.push(snapshot());
  restoreSnapshot(previous);
}

function redo(): void {
  const next = redoStack.pop();
  if (!next) {
    return;
  }
  undoStack.push(snapshot());
  restoreSnapshot(next);
}

async function previewSound(
  play: (ctx: AudioContext, master: GainNode, synthBus: GainNode, time: number) => void,
): Promise<void> {
  const state = await ensureAudio();
  play(state.ctx, state.master, state.synthBus, state.ctx.currentTime + 0.01);
}

function sendMidiOutput(bytes: number[]): void {
  if (!midiAccess || !midiEnabled) {
    return;
  }
  for (const output of midiAccess.outputs.values()) {
    output.send(bytes);
  }
}

function stopMidiClock(): void {
  if (midiClockSync) {
    return;
  }
  if (midiClockTimer !== null) {
    window.clearTimeout(midiClockTimer);
    midiClockTimer = null;
  }
  sendMidiOutput([0xfc]);
}

function startMidiClock(): void {
  if (midiClockSync || !midiAccess || !midiEnabled) {
    return;
  }
  stopMidiClock();
  sendMidiOutput([0xfa]);
  const tick = () => {
    sendMidiOutput([0xf8]);
    midiClockTimer = window.setTimeout(tick, midiClockIntervalMs(currentBpm()));
  };
  tick();
}

function syncMidiInputs(): void {
  if (!midiAccess) {
    return;
  }
  const handler = midiEnabled ? handleMidiMessage : null;
  for (const input of midiAccess.inputs.values()) {
    input.onmidimessage = handler;
  }
}

function handleMidiRealtime(status: number): void {
  if (!midiClockSync) {
    return;
  }
  if (status === 0xfa) {
    midiClockLastTime = 0;
    midiClockIntervals = [];
    midiClockPulseCount = 0;
    if (!playing) {
      void togglePlayback();
    }
    return;
  }
  if (status === 0xfc) {
    if (playing) {
      stopPlayback();
    }
    return;
  }
  if (status !== 0xf8) {
    return;
  }
  const now = performance.now();
  if (midiClockLastTime > 0) {
    const delta = now - midiClockLastTime;
    if (delta > 5 && delta < 500) {
      midiClockIntervals.push(delta);
      if (midiClockIntervals.length > 24) {
        midiClockIntervals.shift();
      }
      const bpm = bpmFromClockIntervals(midiClockIntervals);
      if (bpm !== null) {
        const rounded = Math.round(bpm);
        bpmInput.value = String(rounded);
        bpmNumber.value = String(rounded);
        bpmReadout.textContent = `${rounded} BPM`;
        slotBpm[activeSlot] = rounded;
        audio?.scheduler.setBpm(rounded);
        updateEchoAudio();
        midiClockPulseCount += 1;
        if (midiClockPulseCount % 24 === 0) {
          persist();
        }
      }
    }
  }
  midiClockLastTime = now;
}

function handleMidiMessage(event: { data?: Uint8Array | null }): void {
  const data = event.data;
  if (!data || data.length === 0) {
    return;
  }
  if ((data[0] ?? 0) >= 0xf8) {
    handleMidiRealtime(data[0] ?? 0);
    return;
  }
  if (data.length < 3) {
    return;
  }
  const status = (data[0] ?? 0) & 0xf0;
  const note = data[1] ?? 0;
  const velocity = data[2] ?? 0;
  if (status === 0xb0) {
    handleMidiCc(note, velocity);
    return;
  }
  if (status !== 0x90 || velocity <= 0) {
    return;
  }
  const level = velocityLevelForMidi(velocity);
  const voice = drumVoiceForMidiNote(note);
  const step = audio?.scheduler.playheadStep(audio.ctx.currentTime) ?? 0;
  if (voice) {
    if (recording && playing) {
      recordDrumHit(voice, quantizeStep(step, steps, recordQuantize), level);
    } else {
      previewDrum(voice, level);
    }
    return;
  }
  const line = currentLine();
  const pitch = synthPitchForMidiNote(note, line.octave, line.transpose);
  if (pitch === null) {
    return;
  }
  const midi = SYNTH_PITCHES[pitch];
  if (midi === undefined) {
    return;
  }
  if (recording && playing) {
    recordSynthHit(pitch, quantizeStep(step, steps, recordQuantize), level);
  } else {
    previewSynth(midi, level);
  }
}

function updateMidiLearnButton(): void {
  midiLearnButton.classList.toggle('active', midiLearnArmed);
  midiLearnButton.setAttribute('aria-pressed', String(midiLearnArmed));
  midiLearnButton.textContent = midiLearnArmed
    ? midiLearnTarget
      ? 'Learn CC…'
      : 'Learn?'
    : 'Learn';
}

function applyMidiCc(target: MidiCcTarget, unit: number): void {
  if (target === 'masterVolume') {
    volume = unit;
    volumeInput.value = String(Math.round(unit * 100));
    volumeReadout.textContent = `${Math.round(unit * 100)}%`;
    if (audio) {
      audio.master.gain.setValueAtTime(volume, audio.ctx.currentTime);
    }
    persist();
    return;
  }
  if (target === 'synthCutoff') {
    currentLine().cutoff = SYNTH_MIN_CUTOFF + unit * (SYNTH_MAX_CUTOFF - SYNTH_MIN_CUTOFF);
  } else {
    currentLine().resonance =
      SYNTH_MIN_RESONANCE + unit * (SYNTH_MAX_RESONANCE - SYNTH_MIN_RESONANCE);
  }
  syncSynthControls();
  persist();
}

function handleMidiCc(cc: number, value: number): void {
  const unit = ccValueToUnit(value);
  if (midiLearnArmed && midiLearnTarget) {
    midiCcMap = { ...midiCcMap, [cc]: midiLearnTarget };
    localStorage.setItem('groovebox/midi-cc', serializeCcMap(midiCcMap));
    midiLearnArmed = false;
    midiLearnTarget = null;
    updateMidiLearnButton();
    return;
  }
  const target = ccTarget(cc, midiCcMap);
  if (!target) {
    return;
  }
  applyMidiCc(target, unit);
}

midiLearnButton.addEventListener('click', () => {
  midiLearnArmed = !midiLearnArmed;
  midiLearnTarget = null;
  updateMidiLearnButton();
});

midiSyncButton.addEventListener('click', () => {
  midiClockSync = !midiClockSync;
  midiSyncButton.classList.toggle('active', midiClockSync);
  midiSyncButton.setAttribute('aria-pressed', String(midiClockSync));
  localStorage.setItem('groovebox/midi-sync', midiClockSync ? '1' : '0');
  midiClockLastTime = 0;
  midiClockIntervals = [];
  midiClockPulseCount = 0;
  if (midiClockSync) {
    stopMidiClock();
  } else if (playing) {
    startMidiClock();
  }
});

document.addEventListener(
  'pointerdown',
  (event) => {
    if (!midiLearnArmed || !(event.target instanceof Element)) {
      return;
    }
    const control = event.target.closest<HTMLElement>('[data-midi-target]');
    const target = control?.dataset.midiTarget as MidiCcTarget | undefined;
    if (target) {
      midiLearnTarget = target;
      updateMidiLearnButton();
    }
  },
  true,
);

document.addEventListener(
  'input',
  (event) => {
    if (!midiLearnArmed || !(event.target instanceof Element)) {
      return;
    }
    const control = event.target.closest<HTMLElement>('[data-midi-target]');
    const target = control?.dataset.midiTarget as MidiCcTarget | undefined;
    if (target) {
      midiLearnTarget = target;
      updateMidiLearnButton();
    }
  },
  true,
);

function recordDrumHit(voice: Voice, step: number, level: number): void {
  recordHistory();
  setDrumCell(voice, step, true, level);
  updateHistoryButtons();
}

function recordSynthHit(pitch: number, step: number, level: number): void {
  recordHistory();
  setSynthCell(pitch, step, true, level);
  updateHistoryButtons();
}

midiButton.addEventListener('click', () => {
  if (midiAccess) {
    midiEnabled = !midiEnabled;
    midiButton.classList.toggle('active', midiEnabled);
    midiButton.setAttribute('aria-pressed', String(midiEnabled));
    syncMidiInputs();
    if (!midiEnabled) {
      stopMidiClock();
    } else if (playing) {
      startMidiClock();
    }
    return;
  }
  const request = (
    navigator as Navigator & {
      requestMIDIAccess?: () => Promise<MidiAccessLike>;
    }
  ).requestMIDIAccess;
  if (!request) {
    midiButton.title = 'Web MIDI is not supported in this browser';
    return;
  }
  void request
    .call(navigator)
    .then((access) => {
      midiAccess = access;
      midiEnabled = true;
      midiButton.classList.add('active');
      midiButton.setAttribute('aria-pressed', 'true');
      access.onstatechange = () => syncMidiInputs();
      syncMidiInputs();
      if (playing) {
        startMidiClock();
      }
    })
    .catch(() => {
      midiButton.title = 'MIDI access was denied';
    });
});

function previewDrum(voice: Voice, level = 0): void {
  const mixVolume = pattern.drumMix[voice]?.volume ?? 1;
  void previewSound((ctx, master, _synthBus, time) =>
    triggerVoice(
      ctx,
      master,
      voice,
      time,
      velocityGain(level) * mixVolume,
      pattern.drumMix[voice]?.pan ?? 0,
      pattern.drumSound[voice],
    ),
  );
}

function previewSynth(midi: number, level = 0): void {
  const line = currentLine();
  void previewSound((ctx, _master, synthBus, time) =>
    triggerSynth(
      ctx,
      synthBus,
      midi + 12 * line.octave + line.transpose,
      time,
      synthParamsForLine(line),
      velocityGain(level),
    ),
  );
}

async function collectSampleData(): Promise<Record<string, ArrayBuffer>> {
  const ids = new Set<string>();
  for (const slotPattern of Object.values(slotPatterns)) {
    for (const sample of Object.values(slotPattern.drumSamples ?? {})) {
      if (sample) {
        ids.add(sample.id);
      }
    }
  }
  const data: Record<string, ArrayBuffer> = {};
  for (const id of ids) {
    try {
      const buffer = await loadSample(id);
      if (buffer) {
        data[id] = buffer;
      }
    } catch {
      // Missing sample: fall back to synthesis.
    }
  }
  return data;
}

async function ensureSampleBuffers(ctx: BaseAudioContext): Promise<void> {
  const ids = new Set<string>();
  for (const slotPattern of Object.values(slotPatterns)) {
    for (const sample of Object.values(slotPattern.drumSamples ?? {})) {
      if (sample) {
        ids.add(sample.id);
      }
    }
  }
  for (const id of ids) {
    if (sampleBuffers.has(id)) {
      continue;
    }
    try {
      const data = await loadSample(id);
      if (data) {
        sampleBuffers.set(id, await ctx.decodeAudioData(data.slice(0)));
      }
    } catch {
      // Missing sample: fall back to synthesis.
    }
  }
}

async function ensureAudio(): Promise<AudioState> {
  if (!audio) {
    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = volume;
    const duck = ctx.createGain();
    duck.gain.value = 1;
    master.connect(duck);
    const masterEq = createMasterEq(ctx, duck, { lowDb: eqLow, midDb: eqMid, highDb: eqHigh });
    const limiter = connectMasterLimiter(ctx, masterEq.high);
    const streamDest = ctx.createMediaStreamDestination();
    limiter.connect(streamDest);
    const graph = createSynthBus(ctx, master, {
      bpm: currentBpm(),
      echoMix,
      echoFeedback,
      echoSteps,
      reverbMix,
      reverbSize,
      chorusMix,
      chorusRate,
      chorusDepth,
      phaserMix,
      phaserRate,
      phaserDepth,
    });
    const {
      synthBus,
      echoInput,
      reverbInput,
      echoDelay,
      echoWet,
      echoFeedback: echoFeedbackNode,
      reverbConvolver,
      reverbWet,
      chorusDelay,
      chorusWet,
      chorusLfo,
      chorusLfoGain,
      phaserFilters,
      phaserWet,
      phaserLfo,
      phaserLfoGain,
    } = graph;
    const scheduler = new Scheduler(
      ctx,
      (step, time) => {
        if (song.length > 0 && step === 0) {
          if (!chainStarted) {
            chainStarted = true;
            songSectionIndex = 0;
            songRepeatIndex = 0;
          } else {
            const current = song[songSectionIndex];
            if (current && songRepeatIndex + 1 < current.repeats) {
              songRepeatIndex += 1;
            } else {
              songRepeatIndex = 0;
              songSectionIndex = (songSectionIndex + 1) % song.length;
            }
          }
          const section = song[songSectionIndex];
          if (section) {
            switchSlotForChain(section.slot);
          }
        } else if (chain && step === 0) {
          if (!chainStarted) {
            chainStarted = true;
            chainPosition = 0;
          } else {
            chainPosition = (chainPosition + 1) % chain.length;
          }
          const letter = chain[chainPosition];
          const targetSlot = (letter?.toLowerCase() ?? 'a') as SlotId;
          switchSlotForChain(targetSlot);
        }
        if (metronomeOn && step % 4 === 0) {
          triggerClick(ctx, master, time, metronomeAccent(step, metronomeAccentMode));
        }
        for (const voice of VOICES) {
          if (pattern.drums[voice][step] && isVoiceAudible(pattern, voice)) {
            const probability = pattern.drumProbability?.[voice]?.[step] ?? 100;
            if (!stepTriggers(probability)) {
              continue;
            }
            const level = pattern.drumVelocity[voice]?.[step] ?? 0;
            const mixVolume = pattern.drumMix[voice]?.volume ?? 1;
            const ratchet = pattern.drumRatchet?.[voice]?.[step] ?? 1;
            const humanize = pattern.drumHumanize?.[voice]?.[step] ?? 0;
            const sample = pattern.drumSamples?.[voice];
            const sampleBuffer = sample ? sampleBuffers.get(sample.id) : undefined;
            for (const offset of ratchetOffsets(ratchet, stepDuration(currentBpm()))) {
              const hitTime = time + offset + humanizeOffset(humanize);
              const pan = pattern.drumMix[voice]?.pan ?? 0;
              const send = {
                node: reverbInput,
                gain: pattern.drumMix[voice]?.reverbSend ?? 0,
              };
              if (sample && sampleBuffer) {
                playSample(
                  ctx,
                  master,
                  sampleBuffer,
                  hitTime,
                  velocityGain(level) * mixVolume,
                  pan,
                  sample.start,
                  sample.end,
                  send,
                );
              } else {
                triggerVoice(
                  ctx,
                  master,
                  voice,
                  hitTime,
                  velocityGain(level) * mixVolume,
                  pan,
                  pattern.drumSound[voice],
                  send,
                );
              }
            }
          }
        }
        if (sidechainAmount > 0 && pattern.drums.kick?.[step]) {
          const depth = 1 - sidechainAmount * 0.6;
          duck.gain.cancelScheduledValues(time);
          duck.gain.setValueAtTime(depth, time);
          duck.gain.linearRampToValueAtTime(1, time + 0.18);
        }
        if (fillArmed && step >= steps - 4) {
          const fillStep = step - (steps - 4);
          const fillVoices: Voice[] =
            fillStep === 0
              ? ['snare']
              : fillStep === 1
                ? ['snare']
                : fillStep === 2
                  ? ['tom']
                  : ['snare', 'tom'];
          for (const voice of fillVoices) {
            const send = {
              node: reverbInput,
              gain: pattern.drumMix[voice]?.reverbSend ?? 0,
            };
            triggerVoice(
              ctx,
              master,
              voice,
              time + fillStep * 0.01,
              velocityGain(1),
              pattern.drumMix[voice]?.pan ?? 0,
              pattern.drumSound[voice],
              send,
            );
          }
        }
        for (let lineIndex = 0; lineIndex < pattern.lines.length; lineIndex++) {
          const line = pattern.lines[lineIndex];
          if (!line || !isLineAudible(pattern.lines, line)) {
            continue;
          }
          const stepsForDelay = line.delaySteps || echoSteps;
          let lineDelay = audio?.lineDelays[lineIndex];
          if (!lineDelay) {
            lineDelay = createLineDelay(
              ctx,
              master,
              currentBpm(),
              stepsForDelay,
              echoMix,
              echoFeedback,
            );
            if (audio) {
              audio.lineDelays[lineIndex] = lineDelay;
            }
          }
          updateLineDelay(lineDelay, ctx, currentBpm(), stepsForDelay, echoMix, echoFeedback);
          triggerLineStep(
            ctx,
            synthBus,
            line,
            step,
            time,
            stepDuration(currentBpm()),
            lineDelay.input,
          );
        }
      },
      DEFAULT_BPM,
      DEFAULT_SWING,
      steps,
    );
    audio = {
      ctx,
      master,
      synthBus,
      echoInput,
      reverbInput,
      echoDelay,
      echoWet,
      echoFeedback: echoFeedbackNode,
      reverbConvolver,
      reverbWet,
      reverbSize,
      duck,
      masterEq,
      streamDest,
      chorusDelay,
      chorusWet,
      chorusLfo,
      chorusLfoGain,
      phaserFilters,
      phaserWet,
      phaserLfo,
      phaserLfoGain,
      lineDelays: [],
      scheduler,
    };
  }
  if (audio.ctx.state === 'suspended') {
    await audio.ctx.resume();
  }
  audio.scheduler.setBpm(currentBpm());
  audio.scheduler.setSwing(currentSwing());
  audio.scheduler.setSteps(steps);
  updateEchoAudio();
  updateMasterAudio();
  await ensureSampleBuffers(audio.ctx);
  return audio;
}

function stopPlayback(): void {
  stopMidiClock();
  audio?.scheduler.stop();
  playing = false;
  recording = false;
  recordButton.classList.remove('active');
  recordButton.setAttribute('aria-pressed', 'false');
  chainStarted = false;
  songSectionIndex = 0;
  songRepeatIndex = 0;
  setPlayhead(-1);
  playButton.textContent = 'Play';
  playButton.classList.remove('is-playing');
}

async function togglePlayback(): Promise<void> {
  if (playing) {
    stopPlayback();
    return;
  }
  chainPosition = 0;
  chainStarted = false;
  songSectionIndex = 0;
  songRepeatIndex = 0;
  const state = await ensureAudio();
  state.scheduler.start();
  playing = true;
  playButton.textContent = 'Stop';
  playButton.classList.add('is-playing');
  startMidiClock();
}

playButton.addEventListener('click', () => {
  void togglePlayback();
});

window.addEventListener('keydown', (event) => {
  const target = event.target;
  if (
    target instanceof Element &&
    target.closest('input, select, textarea, [contenteditable="true"]')
  ) {
    return;
  }
  const modifier = event.ctrlKey || event.metaKey;
  if (modifier && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    if (event.shiftKey) {
      redo();
    } else {
      undo();
    }
    return;
  }
  if (modifier && event.key.toLowerCase() === 'y') {
    event.preventDefault();
    redo();
    return;
  }
  if (event.key === '?') {
    event.preventDefault();
    shortcutsOverlay.hidden = !shortcutsOverlay.hidden;
    return;
  }
  if (event.key === 'Escape') {
    shortcutsOverlay.hidden = true;
    qrOverlay.hidden = true;
    if (!tourOverlay.hidden) {
      finishTour();
    }
    return;
  }
  const padVoice = drumVoiceForKeyboardKey(event.code);
  if (padVoice) {
    event.preventDefault();
    const step = audio?.scheduler.playheadStep(audio.ctx.currentTime) ?? 0;
    if (recording && playing) {
      recordDrumHit(padVoice, quantizeStep(step, steps, recordQuantize), velocityBrush);
    } else {
      previewDrum(padVoice, velocityBrush);
    }
    return;
  }
  if (event.code !== 'Space' && event.key !== ' ') {
    return;
  }
  if (event.repeat) {
    event.preventDefault();
    return;
  }
  event.preventDefault();
  void togglePlayback();
});

swingInput.addEventListener('input', () => {
  const value = currentSwing();
  swingReadout.textContent = `${value}%`;
  audio?.scheduler.setSwing(value);
  persist();
});

function frame(): void {
  if (audio && playing) {
    const step = audio.scheduler.playheadStep(audio.ctx.currentTime);
    setPlayhead(step ?? -1);
  } else if (highlightedStep !== -1) {
    setPlayhead(-1);
  }
  requestAnimationFrame(frame);
}

window.addEventListener('hashchange', () => {
  const song = demoSongFromUrl(window.location.hash);
  if (song) {
    recordHistory();
    applySession(buildDemoSession(song), false);
  }
});

renderLineTabs();
syncSynthControls();
syncEchoControls();
updateSlotButtons();
syncDrumMixControls();
syncDrumSoundControls();
syncSamplesControls();
chainInput.value = chain;
renderChainChips();
renderSongSections();
updateStepCountButtons();
function cellFromEvent(event: Event): HTMLButtonElement | null {
  const target = event.target;
  return target instanceof Element ? target.closest<HTMLButtonElement>('.step') : null;
}

drumGrid.addEventListener('pointerdown', (event) => {
  const cell = cellFromEvent(event);
  if (!cell || !cell.dataset.voice) {
    return;
  }
  const voice = cell.dataset.voice as Voice;
  const step = Number(cell.dataset.step);
  if (!Number.isInteger(step)) {
    return;
  }
  const key = `drum:${voice}:${step}`;
  if (event.pointerType === 'touch') {
    const current = pattern.drums[voice]?.[step] ?? false;
    const currentLevel = pattern.drumVelocity[voice]?.[step] ?? 0;
    const targetActive = !(current && currentLevel === velocityBrush);
    touchHoldTimer = window.setTimeout(() => {
      touchHoldTimer = undefined;
      touchPaintActive = true;
      suppressNextClick = true;
      beginPaint(key, targetActive, (mode) =>
        setDrumCell(voice, step, mode, mode ? velocityBrush : 0),
      );
    }, 350);
    return;
  }
  if (event.button !== 0) {
    return;
  }
  suppressNextClick = true;
  const current = pattern.drums[voice]?.[step] ?? false;
  const currentLevel = pattern.drumVelocity[voice]?.[step] ?? 0;
  const targetActive = !(current && currentLevel === velocityBrush);
  beginPaint(key, targetActive, (mode) => setDrumCell(voice, step, mode, mode ? velocityBrush : 0));
});
drumGrid.addEventListener('pointerover', (event) => {
  const cell = cellFromEvent(event);
  if (!cell || !cell.dataset.voice) {
    return;
  }
  if (event.pointerType === 'touch' || (event.buttons & 1) === 0) {
    return;
  }
  const step = Number(cell.dataset.step);
  if (Number.isInteger(step)) {
    continuePaint(`drum:${cell.dataset.voice}:${step}`, (mode) =>
      setDrumCell(cell.dataset.voice as Voice, step, mode, mode ? velocityBrush : 0),
    );
  }
});
synthGrid.addEventListener('pointerdown', (event) => {
  const cell = cellFromEvent(event);
  if (!cell || cell.dataset.pitch === undefined) {
    return;
  }
  const pitch = Number(cell.dataset.pitch);
  const step = Number(cell.dataset.step);
  if (!Number.isInteger(pitch) || !Number.isInteger(step)) {
    return;
  }
  const key = `synth:${pitch}:${step}`;
  const line = currentLine();
  const current = line.notes[pitch]?.[step] ?? false;
  const alreadySelected = selectedSynth?.pitch === pitch && selectedSynth.step === step;
  setSelectedSynth(pitch, step);
  if (current && !alreadySelected) {
    suppressNextClick = true;
    return;
  }
  if (event.pointerType === 'touch') {
    const currentLevel = line.velocity[pitch]?.[step] ?? 0;
    const targetActive = !(current && currentLevel === velocityBrush);
    touchHoldTimer = window.setTimeout(() => {
      touchHoldTimer = undefined;
      touchPaintActive = true;
      suppressNextClick = true;
      beginPaint(key, targetActive, (mode) =>
        setSynthCell(pitch, step, mode, mode ? velocityBrush : 0),
      );
    }, 350);
    return;
  }
  if (event.button !== 0) {
    return;
  }
  suppressNextClick = true;
  const currentLevel = line.velocity[pitch]?.[step] ?? 0;
  const targetActive = !(current && currentLevel === velocityBrush);
  beginPaint(key, targetActive, (mode) =>
    setSynthCell(pitch, step, mode, mode ? velocityBrush : 0),
  );
});
synthGrid.addEventListener('pointerover', (event) => {
  const cell = cellFromEvent(event);
  if (!cell || cell.dataset.pitch === undefined) {
    return;
  }
  if (event.pointerType === 'touch' || (event.buttons & 1) === 0) {
    return;
  }
  const pitch = Number(cell.dataset.pitch);
  const step = Number(cell.dataset.step);
  if (Number.isInteger(pitch) && Number.isInteger(step)) {
    continuePaint(`synth:${pitch}:${step}`, (mode) =>
      setSynthCell(pitch, step, mode, mode ? velocityBrush : 0),
    );
  }
});

drumGrid.addEventListener('keydown', (event) => {
  const cell = cellFromEvent(event);
  if (!cell || !cell.dataset.voice) {
    return;
  }
  const step = Number(cell.dataset.step);
  if (Number.isInteger(step)) {
    handleDrumKey(event, cell.dataset.voice as Voice, step);
  }
});
drumGrid.addEventListener('click', (event) => {
  const cell = cellFromEvent(event);
  if (!cell || !cell.dataset.voice) {
    return;
  }
  if (suppressNextClick && event.detail > 0) {
    return;
  }
  const voice = cell.dataset.voice as Voice;
  const step = Number(cell.dataset.step);
  if (!Number.isInteger(step)) {
    return;
  }
  recordHistory();
  const current = pattern.drums[voice]?.[step] ?? false;
  const currentLevel = pattern.drumVelocity[voice]?.[step] ?? 0;
  if (current && currentLevel === velocityBrush) {
    setDrumCell(voice, step, false, 0);
  } else {
    setDrumCell(voice, step, true, velocityBrush);
  }
});
synthGrid.addEventListener('keydown', (event) => {
  const cell = cellFromEvent(event);
  if (!cell || cell.dataset.pitch === undefined) {
    return;
  }
  const pitch = Number(cell.dataset.pitch);
  const step = Number(cell.dataset.step);
  if (Number.isInteger(pitch) && Number.isInteger(step)) {
    handleSynthKey(event, pitch, step);
  }
});
synthGrid.addEventListener('click', (event) => {
  const cell = cellFromEvent(event);
  if (!cell || cell.dataset.pitch === undefined) {
    return;
  }
  if (suppressNextClick && event.detail > 0) {
    return;
  }
  const pitch = Number(cell.dataset.pitch);
  const step = Number(cell.dataset.step);
  if (!Number.isInteger(pitch) || !Number.isInteger(step)) {
    return;
  }
  const line = currentLine();
  const current = line.notes[pitch]?.[step] ?? false;
  const alreadySelected = selectedSynth?.pitch === pitch && selectedSynth.step === step;
  setSelectedSynth(pitch, step);
  if (current && !alreadySelected) {
    return;
  }
  recordHistory();
  const currentLevel = line.velocity[pitch]?.[step] ?? 0;
  if (current && currentLevel === velocityBrush) {
    setSynthCell(pitch, step, false, 0);
  } else {
    setSynthCell(pitch, step, true, velocityBrush);
  }
});

buildGrids();
requestAnimationFrame(frame);

const shortcutsOverlay = document.createElement('div');
shortcutsOverlay.className = 'shortcuts-overlay';
shortcutsOverlay.hidden = true;
const shortcutsCard = document.createElement('div');
shortcutsCard.className = 'shortcuts-card';
const shortcutsTitle = document.createElement('h2');
shortcutsTitle.textContent = 'Keyboard shortcuts';
const shortcutsList = document.createElement('ul');
const SHORTCUTS: [string, string][] = [
  ['Space', 'Play / stop'],
  ['1 – 8', 'Trigger drum voices'],
  ['Ctrl/Cmd + Z', 'Undo'],
  ['Ctrl/Cmd + Shift + Z / Y', 'Redo'],
  ['Arrow keys', 'Move focus in the grids'],
  ['Home / End', 'First / last step'],
  ['?', 'Toggle this help'],
  ['Esc', 'Close this help'],
];
for (const [key, action] of SHORTCUTS) {
  const item = document.createElement('li');
  const keyLabel = document.createElement('kbd');
  keyLabel.textContent = key;
  const actionLabel = document.createElement('span');
  actionLabel.textContent = action;
  item.append(keyLabel, actionLabel);
  shortcutsList.append(item);
}
const shortcutsClose = document.createElement('button');
shortcutsClose.type = 'button';
shortcutsClose.className = 'preset shortcuts-close';
shortcutsClose.textContent = 'Close';
shortcutsClose.addEventListener('click', () => {
  shortcutsOverlay.hidden = true;
});
const shortcutsReplay = document.createElement('button');
shortcutsReplay.type = 'button';
shortcutsReplay.className = 'preset shortcuts-replay';
shortcutsReplay.textContent = 'Replay tour';
shortcutsReplay.addEventListener('click', () => {
  shortcutsOverlay.hidden = true;
  startTour();
});
const shortcutsActions = document.createElement('div');
shortcutsActions.className = 'shortcuts-actions';
shortcutsActions.append(shortcutsReplay, shortcutsClose);
shortcutsCard.append(shortcutsTitle, shortcutsList, shortcutsActions);
shortcutsOverlay.append(shortcutsCard);
shortcutsOverlay.addEventListener('click', (event) => {
  if (event.target === shortcutsOverlay) {
    shortcutsOverlay.hidden = true;
  }
});
document.body.append(shortcutsOverlay);
shortcutsButton.addEventListener('click', () => {
  shortcutsOverlay.hidden = !shortcutsOverlay.hidden;
});

const TOUR_STORAGE_KEY = 'groovebox/tour-done';
const TOUR_STEPS = [
  {
    selector: '.grid',
    title: 'Crea il tuo beat',
    text: 'Tocca gli step della griglia per attivare kick, snare e hat. Trascina per riempire più step di seguito.',
  },
  {
    selector: '.play',
    title: 'Ascolta il loop',
    text: 'Premi Play (o la barra spaziatrice) per partire. Regola BPM, swing e volume dalla toolbar.',
  },
  {
    selector: 'select[aria-label="Demo song"]',
    title: 'Carica una canzone demo',
    text: 'Scegli un esempio dalla lista Examples per aprire un arrangiamento completo e modificarlo.',
  },
] as const;
const tourOverlay = document.createElement('div');
tourOverlay.className = 'tour-overlay';
tourOverlay.hidden = true;
tourOverlay.setAttribute('role', 'dialog');
tourOverlay.setAttribute('aria-modal', 'true');
tourOverlay.setAttribute('aria-labelledby', 'tour-title');
const tourRing = document.createElement('div');
tourRing.className = 'tour-ring';
const tourCard = document.createElement('div');
tourCard.className = 'tour-card';
const tourProgress = document.createElement('p');
tourProgress.className = 'tour-progress';
const tourTitle = document.createElement('h2');
tourTitle.id = 'tour-title';
const tourText = document.createElement('p');
tourText.className = 'tour-text';
const tourActions = document.createElement('div');
tourActions.className = 'tour-actions';
const tourSkip = document.createElement('button');
tourSkip.type = 'button';
tourSkip.className = 'preset tour-skip';
tourSkip.textContent = 'Skip tour';
const tourNext = document.createElement('button');
tourNext.type = 'button';
tourNext.className = 'preset tour-next';
tourNext.textContent = 'Next';
tourActions.append(tourSkip, tourNext);
tourCard.append(tourProgress, tourTitle, tourText, tourActions);
tourOverlay.append(tourRing, tourCard);
document.body.append(tourOverlay);
let tourIndex = 0;
function positionTourRing(): void {
  const step = TOUR_STEPS[tourIndex];
  const target = step ? document.querySelector(step.selector) : null;
  if (!target) {
    tourRing.hidden = true;
    return;
  }
  const rect = target.getBoundingClientRect();
  tourRing.hidden = false;
  tourRing.style.left = `${Math.max(4, rect.left - 6)}px`;
  tourRing.style.top = `${Math.max(4, rect.top - 6)}px`;
  tourRing.style.width = `${Math.max(0, rect.width + 12)}px`;
  tourRing.style.height = `${Math.max(0, rect.height + 12)}px`;
}
function showTourStep(index: number): void {
  tourIndex = index;
  const step = TOUR_STEPS[index];
  if (!step) {
    finishTour();
    return;
  }
  tourOverlay.hidden = false;
  tourProgress.textContent = `${index + 1} / ${TOUR_STEPS.length}`;
  tourTitle.textContent = step.title;
  tourText.textContent = step.text;
  tourNext.textContent = index === TOUR_STEPS.length - 1 ? 'Done' : 'Next';
  const target = document.querySelector(step.selector);
  target?.scrollIntoView({ block: 'center', behavior: 'auto' });
  window.requestAnimationFrame(positionTourRing);
  tourNext.focus();
}
function finishTour(): void {
  tourOverlay.hidden = true;
  try {
    localStorage.setItem(TOUR_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors.
  }
}
function startTour(): void {
  showTourStep(0);
}
tourNext.addEventListener('click', () => {
  if (tourIndex >= TOUR_STEPS.length - 1) {
    finishTour();
  } else {
    showTourStep(tourIndex + 1);
  }
});
tourSkip.addEventListener('click', finishTour);
window.addEventListener('resize', () => {
  if (!tourOverlay.hidden) {
    positionTourRing();
  }
});
window.addEventListener(
  'scroll',
  () => {
    if (!tourOverlay.hidden) {
      positionTourRing();
    }
  },
  true,
);

const qrOverlay = document.createElement('div');
qrOverlay.className = 'qr-overlay';
qrOverlay.hidden = true;
const qrCard = document.createElement('div');
qrCard.className = 'qr-card';
const qrTitle = document.createElement('h2');
qrTitle.textContent = 'Share QR';
const qrCover = document.createElement('div');
qrCover.className = 'qr-cover';
const qrCoverName = document.createElement('strong');
const qrCoverMeta = document.createElement('span');
qrCover.append(qrCoverName, qrCoverMeta);
const qrCode = document.createElement('div');
qrCode.className = 'qr-code';
const qrNote = document.createElement('p');
qrNote.className = 'qr-note';
const qrClose = document.createElement('button');
qrClose.type = 'button';
qrClose.className = 'preset qr-close';
qrClose.textContent = 'Close';
qrClose.addEventListener('click', () => {
  qrOverlay.hidden = true;
});
qrCard.append(qrTitle, qrCover, qrCode, qrNote, qrClose);
qrOverlay.append(qrCard);
qrOverlay.addEventListener('click', (event) => {
  if (event.target === qrOverlay) {
    qrOverlay.hidden = true;
  }
});
document.body.append(qrOverlay);

shareQrButton.addEventListener('click', () => {
  sessionMenu.open = false;
  qrCoverName.textContent = sessionName || 'Groovebox session';
  qrCoverMeta.textContent = `${currentBpm()} BPM · ${steps} steps${chain ? ` · ${chain}` : ''}`;
  let url = buildShareUrl(window.location.href, currentSession());
  if (url.length > 2900) {
    const compressed = buildCompressedShareUrl(window.location.href, currentSession());
    if (compressed.length < url.length) {
      url = compressed;
    }
  }
  qrCode.replaceChildren();
  qrNote.textContent = '';
  try {
    const qr = qrcode(0, 'L');
    qr.addData(url);
    qr.make();
    qrCode.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    qrNote.textContent = `${url.length} characters — scan to open this session`;
  } catch {
    qrNote.textContent = `Share URL is too long for a QR code (${url.length} characters). Use Copy link instead.`;
  }
  qrOverlay.hidden = false;
});

const offlinePill = document.createElement('div');
offlinePill.className = 'offline-pill';
offlinePill.textContent = 'Offline — changes are saved locally';
offlinePill.hidden = navigator.onLine;
document.body.append(offlinePill);
window.addEventListener('offline', () => {
  offlinePill.hidden = false;
});
window.addEventListener('online', () => {
  offlinePill.hidden = true;
});

try {
  if (localStorage.getItem(TOUR_STORAGE_KEY) !== '1') {
    window.setTimeout(startTour, 350);
  }
} catch {
  // Ignore storage errors.
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const hadController = navigator.serviceWorker.controller !== null;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloading) {
      reloading = true;
      window.location.reload();
    }
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((registration) => {
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          installing?.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              void registration.update();
            }
          });
        });
      })
      .catch(() => {});
  });
}
