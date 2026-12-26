import './style.css';
import { buildDemoSession, DEMO_SONGS, demoSongFromUrl } from './demo-songs';
import {
  addSynthLine,
  clearNotes,
  clonePattern,
  DEFAULT_STEPS,
  duplicateSynthLine,
  emptyPattern,
  isLineAudible,
  MAX_SYNTH_OCTAVE,
  MAX_SYNTH_TRANSPOSE,
  MIN_SYNTH_OCTAVE,
  MIN_SYNTH_TRANSPOSE,
  type Pattern,
  PRESETS,
  presetDrums,
  randomizeGroove,
  removeSynthLine,
  resizePattern,
  STEP_COUNTS,
  type StepCount,
  SYNTH_ARP_MODES,
  SYNTH_PITCHES,
  type SynthArp,
  type SynthLine,
  synthPitchLabel,
  VOICE_LABELS,
  VOICES,
  type Voice,
} from './pattern';
import { renderSessionWav } from './render';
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
import { buildShareUrl, sessionFromHash } from './share';
import {
  loadSession,
  parseSession,
  type SavedSession,
  saveSession,
  serializeSession,
} from './storage';
import { triggerLineStep } from './synth-playback';
import { applySynthSoundPreset, SYNTH_SOUND_PRESETS } from './synth-presets';
import {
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

interface AudioState {
  ctx: AudioContext;
  master: GainNode;
  scheduler: Scheduler;
}

interface Snapshot {
  steps: StepCount;
  pattern: Pattern;
  activeLine: number;
  bpm: number;
  swing: number;
  volume: number;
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
let steps: StepCount = saved?.steps ?? DEFAULT_STEPS;
let pattern = saved?.pattern ?? emptyPattern(steps);
let activeLine = saved ? Math.min(saved.activeLine, pattern.lines.length - 1) : 0;
let volume = saved?.volume ?? MASTER_DEFAULT_VOLUME;
let audio: AudioState | null = null;
let playing = false;
let metronomeOn = false;
const undoStack: Snapshot[] = [];
let redoStack: Snapshot[] = [];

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
title.textContent = 'Drum Machine';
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
undoButton.className = 'history-button';
undoButton.textContent = 'Undo';
undoButton.title = 'Undo (Ctrl+Z)';
undoButton.disabled = true;
controls.append(undoButton);

const redoButton = document.createElement('button');
redoButton.type = 'button';
redoButton.className = 'history-button';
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
clickButton.title = 'Metronome click on beats';
clickButton.setAttribute('aria-pressed', 'false');
controls.append(clickButton);
clickButton.addEventListener('click', () => {
  metronomeOn = !metronomeOn;
  clickButton.classList.toggle('active', metronomeOn);
  clickButton.setAttribute('aria-pressed', String(metronomeOn));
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
bpmInput.value = String(saved?.bpm ?? DEFAULT_BPM);
bpmInput.setAttribute('aria-label', 'Tempo in BPM');
const bpmReadout = document.createElement('output');
bpmReadout.textContent = `${saved?.bpm ?? DEFAULT_BPM} BPM`;
const tempoGroup = makeControl('Tempo', bpmInput, bpmReadout);

const bpmNumber = document.createElement('input');
bpmNumber.type = 'number';
bpmNumber.min = String(MIN_BPM);
bpmNumber.max = String(MAX_BPM);
bpmNumber.step = '1';
bpmNumber.value = String(saved?.bpm ?? DEFAULT_BPM);
bpmNumber.className = 'bpm-number';
bpmNumber.setAttribute('aria-label', 'Numeric tempo in BPM');
tempoGroup.append(bpmNumber);

function setBpm(value: number): void {
  const clamped = Math.round(clamp(value, MIN_BPM, MAX_BPM));
  bpmInput.value = String(clamped);
  bpmNumber.value = String(clamped);
  bpmReadout.textContent = `${clamped} BPM`;
  audio?.scheduler.setBpm(clamped);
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
songPlaceholder.textContent = 'Song…';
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

const drumTools = document.createElement('div');
drumTools.className = 'section-tools';

const drumPresetSelect = document.createElement('select');
drumPresetSelect.className = 'drum-preset-select';
drumPresetSelect.setAttribute('aria-label', 'Drum preset');
const drumPresetPlaceholder = document.createElement('option');
drumPresetPlaceholder.value = '';
drumPresetPlaceholder.textContent = 'Preset…';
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
    pattern = { drums: presetDrums(preset, steps), lines: pattern.lines };
    syncAll();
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

const shareButton = document.createElement('button');
shareButton.type = 'button';
shareButton.className = 'preset share-link';
shareButton.textContent = 'Share';
shareButton.title = 'Copy a link with this session';
let shareResetTimer: number | undefined;

async function shareSession(): Promise<void> {
  const session: SavedSession = {
    steps,
    bpm: currentBpm(),
    swing: currentSwing(),
    volume,
    activeLine,
    pattern: clonePattern(pattern),
  };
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

const exportJsonButton = document.createElement('button');
exportJsonButton.type = 'button';
exportJsonButton.className = 'preset export-json';
exportJsonButton.textContent = 'Export JSON';
exportJsonButton.title = 'Download this session as a JSON file';
exportJsonButton.addEventListener('click', () => {
  sessionMenu.open = false;
  const session: SavedSession = {
    steps,
    bpm: currentBpm(),
    swing: currentSwing(),
    volume,
    activeLine,
    pattern: clonePattern(pattern),
  };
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

const topRow = document.createElement('div');
topRow.className = 'top-row';
const transportGroup = document.createElement('div');
transportGroup.className = 'transport-group';
transportGroup.append(playButton, undoButton, redoButton, clickButton);
topRow.append(title, transportGroup, sessionMenu);

const toolbar = document.createElement('div');
toolbar.className = 'toolbar controls';
const timingGroup = document.createElement('div');
timingGroup.className = 'toolbar-group';
timingGroup.append(tempoGroup, swingGroup, volumeGroup);
const structureGroup = document.createElement('div');
structureGroup.className = 'toolbar-group';
structureGroup.append(stepsGroup, songGroup);
toolbar.append(timingGroup, structureGroup);

header.innerHTML = '';
header.append(topRow, toolbar);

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
const drumGrid = document.createElement('div');
drumGrid.className = 'grid';
drumScroll.append(drumGrid);

const synthSection = makeSection('Synth');
const lineTabs = document.createElement('div');
lineTabs.className = 'synth-tabs';
synthSection.header.append(lineTabs);

const synthSettings = document.createElement('div');
synthSettings.className = 'synth-settings synth-controls';

function makeParamPanel(titleText: string): { panel: HTMLDivElement; grid: HTMLDivElement } {
  const panel = document.createElement('div');
  panel.className = 'param-panel';
  const title = document.createElement('div');
  title.className = 'param-title';
  title.textContent = titleText;
  const grid = document.createElement('div');
  grid.className = 'param-grid';
  panel.append(title, grid);
  return { panel, grid };
}

const tonePanel = makeParamPanel('Tone');
const shapePanel = makeParamPanel('Shape');
const toneGrid = tonePanel.grid;
const shapeGrid = shapePanel.grid;
synthSettings.append(tonePanel.panel, shapePanel.panel);
synthSection.section.append(synthSettings);

const soundSelect = document.createElement('select');
soundSelect.setAttribute('aria-label', 'Synth sound preset');
const soundPlaceholder = document.createElement('option');
soundPlaceholder.value = '';
soundPlaceholder.textContent = 'Preset…';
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

const cutoffInput = document.createElement('input');
cutoffInput.type = 'range';
cutoffInput.min = String(SYNTH_MIN_CUTOFF);
cutoffInput.max = String(SYNTH_MAX_CUTOFF);
cutoffInput.step = '10';
cutoffInput.value = String(SYNTH_DEFAULT_CUTOFF);
cutoffInput.setAttribute('aria-label', 'Synth cutoff in Hz');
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
  input.addEventListener('input', () => {
    const value = clamp(Number(input.value), options.min, options.max);
    readout.textContent = options.format(value);
    options.apply(value);
    persist();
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

const synthScroll = document.createElement('div');
synthScroll.className = 'grid-scroll';
synthSection.section.append(synthScroll);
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
  cutoffInput.value = String(line.cutoff);
  cutoffReadout.textContent = `${Math.round(line.cutoff)} Hz`;
  octaveSelect.value = String(line.octave);
  transposeInput.value = String(line.transpose);
  transposeReadout.textContent = `${line.transpose > 0 ? '+' : ''}${line.transpose} st`;
  arpSelect.value = line.arp;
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
  lineSummary.textContent = 'Line';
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
  grid.style.gridTemplateColumns = `84px repeat(${steps}, minmax(34px, 1fr))`;
  grid.style.minWidth = `${84 + steps * 39}px`;
}

function appendStepHeader(grid: HTMLElement): void {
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
  cell.classList.toggle('active', active);
  cell.setAttribute('aria-pressed', String(active));
}

function syncSynthCell(pitchIndex: number, step: number): void {
  const cell = synthCells[pitchIndex]?.[step];
  if (!cell) {
    return;
  }
  const active = currentLine().notes[pitchIndex]?.[step] ?? false;
  cell.classList.toggle('active', active);
  cell.setAttribute('aria-pressed', String(active));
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
}

interface PaintSession {
  mode: boolean;
  painted: Set<string>;
}

let paintSession: PaintSession | null = null;
let suppressNextClick = false;

function endPointerGesture(): void {
  paintSession = null;
  window.setTimeout(() => {
    suppressNextClick = false;
  }, 0);
}

window.addEventListener('pointerup', endPointerGesture);
window.addEventListener('pointercancel', endPointerGesture);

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

function setDrumCell(voice: Voice, step: number, active: boolean): void {
  if ((pattern.drums[voice][step] ?? false) === active) {
    return;
  }
  pattern.drums[voice][step] = active;
  syncDrumCell(voice, step);
  if (active) {
    previewDrum(voice);
  }
  persist();
}

function setSynthCell(pitch: number, step: number, active: boolean): void {
  const row = currentLine().notes[pitch];
  if (!row || row[step] === active) {
    return;
  }
  row[step] = active;
  syncSynthCell(pitch, step);
  if (active) {
    const midi = SYNTH_PITCHES[pitch];
    if (midi !== undefined) {
      previewSynth(midi);
    }
  }
  persist();
}

function buildGrids(): void {
  highlightedStep = -1;
  columns = Array.from({ length: steps }, () => []);
  drumGrid.innerHTML = '';
  synthGrid.innerHTML = '';
  applyGridLayout(drumGrid);
  applyGridLayout(synthGrid);
  appendStepHeader(drumGrid);
  appendStepHeader(synthGrid);

  drumCells = [];
  for (const voice of VOICES) {
    const rowLabel = document.createElement('button');
    rowLabel.type = 'button';
    rowLabel.className = 'row-label row-preview';
    rowLabel.textContent = VOICE_LABELS[voice];
    rowLabel.title = `Preview ${VOICE_LABELS[voice]}`;
    rowLabel.setAttribute('aria-label', `Preview ${VOICE_LABELS[voice]}`);
    rowLabel.addEventListener('click', () => previewDrum(voice));
    drumGrid.append(rowLabel);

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
      const key = `drum:${voice}:${step}`;
      cell.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'touch' || event.button !== 0) {
          return;
        }
        suppressNextClick = true;
        const current = pattern.drums[voice][step] ?? false;
        beginPaint(key, !current, (mode) => setDrumCell(voice, step, mode));
      });
      cell.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'touch' || (event.buttons & 1) === 0) {
          return;
        }
        continuePaint(key, (mode) => setDrumCell(voice, step, mode));
      });
      cell.addEventListener('click', (event) => {
        if (suppressNextClick && event.detail > 0) {
          return;
        }
        recordHistory();
        const current = pattern.drums[voice][step] ?? false;
        setDrumCell(voice, step, !current);
      });
      drumGrid.append(cell);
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
    synthGrid.append(rowLabel);

    const rowCells: HTMLButtonElement[] = [];
    for (let step = 0; step < steps; step++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'step synth-step';
      cell.dataset.pitch = String(pitch);
      cell.dataset.step = String(step);
      cell.setAttribute('aria-pressed', 'false');
      cell.setAttribute(
        'aria-label',
        `Synth ${synthPitchLabel(pitch, viewOctave, viewTranspose)} step ${stepLabel(step)}`,
      );
      if (step % 4 === 0) {
        cell.classList.add('beat');
      }
      const key = `synth:${pitch}:${step}`;
      cell.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'touch' || event.button !== 0) {
          return;
        }
        suppressNextClick = true;
        const current = currentLine().notes[pitch]?.[step] ?? false;
        beginPaint(key, !current, (mode) => setSynthCell(pitch, step, mode));
      });
      cell.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'touch' || (event.buttons & 1) === 0) {
          return;
        }
        continuePaint(key, (mode) => setSynthCell(pitch, step, mode));
      });
      cell.addEventListener('click', (event) => {
        if (suppressNextClick && event.detail > 0) {
          return;
        }
        recordHistory();
        const current = currentLine().notes[pitch]?.[step] ?? false;
        setSynthCell(pitch, step, !current);
      });
      synthGrid.append(cell);
      rowCells.push(cell);
      columns[step]?.push(cell);
    }
    synthCells[pitch] = rowCells;
  }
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
  pattern = resizePattern(pattern, steps);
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

function persist(): void {
  saveSession({ steps, bpm: currentBpm(), swing: currentSwing(), volume, activeLine, pattern });
}

function snapshot(): Snapshot {
  return {
    steps,
    pattern: clonePattern(pattern),
    activeLine,
    bpm: currentBpm(),
    swing: currentSwing(),
    volume,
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
  pattern = clonePattern(target.pattern);
  activeLine = Math.min(target.activeLine, pattern.lines.length - 1);
  bpmInput.value = String(target.bpm);
  bpmNumber.value = String(target.bpm);
  bpmReadout.textContent = `${target.bpm} BPM`;
  swingInput.value = String(target.swing);
  swingReadout.textContent = `${target.swing}%`;
  volume = target.volume;
  volumeInput.value = String(Math.round(volume * 100));
  volumeReadout.textContent = `${Math.round(volume * 100)}%`;
  audio?.scheduler.setSteps(steps);
  audio?.scheduler.setBpm(target.bpm);
  audio?.scheduler.setSwing(target.swing);
  if (audio) {
    audio.master.gain.value = volume;
  }
  updateStepCountButtons();
  renderLineTabs();
  syncSynthControls();
  buildGrids();
  persist();
  updateHistoryButtons();
}

function applySession(session: SavedSession, resetHistory = true): void {
  steps = session.steps;
  pattern = clonePattern(session.pattern);
  activeLine = Math.min(session.activeLine, pattern.lines.length - 1);
  volume = session.volume;
  bpmInput.value = String(session.bpm);
  bpmNumber.value = String(session.bpm);
  bpmReadout.textContent = `${session.bpm} BPM`;
  swingInput.value = String(session.swing);
  swingReadout.textContent = `${session.swing}%`;
  volumeInput.value = String(Math.round(volume * 100));
  volumeReadout.textContent = `${Math.round(volume * 100)}%`;
  audio?.scheduler.setSteps(steps);
  audio?.scheduler.setBpm(session.bpm);
  audio?.scheduler.setSwing(session.swing);
  if (audio) {
    audio.master.gain.value = volume;
  }
  updateStepCountButtons();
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
  play: (ctx: AudioContext, master: GainNode, time: number) => void,
): Promise<void> {
  const state = await ensureAudio();
  play(state.ctx, state.master, state.ctx.currentTime + 0.01);
}

function previewDrum(voice: Voice): void {
  void previewSound((ctx, master, time) => triggerVoice(ctx, master, voice, time));
}

function previewSynth(midi: number): void {
  const line = currentLine();
  void previewSound((ctx, master, time) =>
    triggerSynth(
      ctx,
      master,
      midi + 12 * line.octave + line.transpose,
      time,
      synthParamsForLine(line),
    ),
  );
}

async function ensureAudio(): Promise<AudioState> {
  if (!audio) {
    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
    const scheduler = new Scheduler(
      ctx,
      (step, time) => {
        if (metronomeOn && step % 4 === 0) {
          triggerClick(ctx, master, time, step === 0);
        }
        for (const voice of VOICES) {
          if (pattern.drums[voice][step]) {
            triggerVoice(ctx, master, voice, time);
          }
        }
        for (const line of pattern.lines) {
          if (!isLineAudible(pattern.lines, line)) {
            continue;
          }
          triggerLineStep(ctx, master, line, step, time, stepDuration(currentBpm()));
        }
      },
      DEFAULT_BPM,
      DEFAULT_SWING,
      steps,
    );
    audio = { ctx, master, scheduler };
  }
  if (audio.ctx.state === 'suspended') {
    await audio.ctx.resume();
  }
  audio.scheduler.setBpm(currentBpm());
  audio.scheduler.setSwing(currentSwing());
  audio.scheduler.setSteps(steps);
  return audio;
}

function stopPlayback(): void {
  audio?.scheduler.stop();
  playing = false;
  setPlayhead(-1);
  playButton.textContent = 'Play';
  playButton.classList.remove('is-playing');
}

async function togglePlayback(): Promise<void> {
  if (playing) {
    stopPlayback();
    return;
  }
  const state = await ensureAudio();
  state.scheduler.start();
  playing = true;
  playButton.textContent = 'Stop';
  playButton.classList.add('is-playing');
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
updateStepCountButtons();
buildGrids();
requestAnimationFrame(frame);
