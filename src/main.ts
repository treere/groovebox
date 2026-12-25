import './style.css';
import {
  emptyPattern,
  loadPreset,
  type Pattern,
  PRESETS,
  STEPS,
  toggleStep,
  VOICE_LABELS,
  VOICES,
  type Voice,
} from './pattern';
import {
  clamp,
  DEFAULT_BPM,
  DEFAULT_SWING,
  MAX_BPM,
  MAX_SWING,
  MIN_BPM,
  MIN_SWING,
  Scheduler,
} from './scheduler';
import { triggerVoice } from './voices';

interface AudioState {
  ctx: AudioContext;
  master: GainNode;
  scheduler: Scheduler;
}

let pattern: Pattern = emptyPattern();
let audio: AudioState | null = null;
let playing = false;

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
playButton.textContent = 'Play';
controls.append(playButton);

function makeControl(labelText: string, input: HTMLInputElement, readout: HTMLOutputElement): void {
  const group = document.createElement('label');
  group.className = 'control';
  const label = document.createElement('span');
  label.className = 'control-label';
  label.textContent = labelText;
  group.append(label, input, readout);
  controls.append(group);
}

const bpmInput = document.createElement('input');
bpmInput.type = 'range';
bpmInput.min = String(MIN_BPM);
bpmInput.max = String(MAX_BPM);
bpmInput.step = '1';
bpmInput.value = String(DEFAULT_BPM);
bpmInput.setAttribute('aria-label', 'Tempo in BPM');
const bpmReadout = document.createElement('output');
bpmReadout.textContent = `${DEFAULT_BPM} BPM`;
makeControl('Tempo', bpmInput, bpmReadout);

const swingInput = document.createElement('input');
swingInput.type = 'range';
swingInput.min = String(MIN_SWING);
swingInput.max = String(MAX_SWING);
swingInput.step = '1';
swingInput.value = String(DEFAULT_SWING);
swingInput.setAttribute('aria-label', 'Swing percentage');
const swingReadout = document.createElement('output');
swingReadout.textContent = `${DEFAULT_SWING}%`;
makeControl('Swing', swingInput, swingReadout);

const presetsGroup = document.createElement('div');
presetsGroup.className = 'presets';
controls.append(presetsGroup);

const presetsLabel = document.createElement('span');
presetsLabel.className = 'control-label';
presetsLabel.textContent = 'Presets';
presetsGroup.append(presetsLabel);

const presetRow = document.createElement('div');
presetRow.className = 'preset-row';
presetsGroup.append(presetRow);

for (const preset of PRESETS) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'preset';
  button.textContent = preset.name;
  button.addEventListener('click', () => {
    pattern = loadPreset(preset);
    syncGrid();
  });
  presetRow.append(button);
}

const gridScroll = document.createElement('div');
gridScroll.className = 'grid-scroll';
shell.append(gridScroll);

const grid = document.createElement('div');
grid.className = 'grid';
gridScroll.append(grid);

function stepLabel(step: number): string {
  return String(step + 1);
}

const corner = document.createElement('div');
corner.className = 'corner';
grid.append(corner);

for (let step = 0; step < STEPS; step++) {
  const number = document.createElement('div');
  number.className = 'step-number';
  number.textContent = stepLabel(step);
  grid.append(number);
}

const columns: HTMLButtonElement[][] = Array.from({ length: STEPS }, () => []);
const cells: HTMLButtonElement[][] = [];

for (const voice of VOICES) {
  const rowLabel = document.createElement('div');
  rowLabel.className = 'row-label';
  rowLabel.textContent = VOICE_LABELS[voice];
  grid.append(rowLabel);

  const rowCells: HTMLButtonElement[] = [];
  for (let step = 0; step < STEPS; step++) {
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
    cell.addEventListener('click', () => {
      const activeVoice = cell.dataset.voice as Voice;
      const activeStep = Number(cell.dataset.step);
      toggleStep(pattern, activeVoice, activeStep);
      syncCell(activeVoice, activeStep);
    });
    grid.append(cell);
    rowCells.push(cell);
    const column = columns[step];
    if (column) {
      column.push(cell);
    }
  }
  cells.push(rowCells);
}

function syncCell(voice: Voice, step: number): void {
  const voiceIndex = VOICES.indexOf(voice);
  const cell = cells[voiceIndex]?.[step];
  if (!cell) {
    return;
  }
  const active = pattern[voice][step] ?? false;
  cell.classList.toggle('active', active);
  cell.setAttribute('aria-pressed', String(active));
}

function syncGrid(): void {
  for (const voice of VOICES) {
    for (let step = 0; step < STEPS; step++) {
      syncCell(voice, step);
    }
  }
}

let highlightedStep = -1;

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

async function ensureAudio(): Promise<AudioState> {
  if (!audio) {
    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
    const scheduler = new Scheduler(ctx, (step, time) => {
      for (const voice of VOICES) {
        if (pattern[voice][step]) {
          triggerVoice(ctx, master, voice, time);
        }
      }
    });
    audio = { ctx, master, scheduler };
  }
  if (audio.ctx.state === 'suspended') {
    await audio.ctx.resume();
  }
  audio.scheduler.setBpm(currentBpm());
  audio.scheduler.setSwing(currentSwing());
  return audio;
}

function stopPlayback(): void {
  audio?.scheduler.stop();
  playing = false;
  setPlayhead(-1);
  playButton.textContent = 'Play';
  playButton.classList.remove('is-playing');
}

playButton.addEventListener('click', async () => {
  if (playing) {
    stopPlayback();
    return;
  }
  const state = await ensureAudio();
  state.scheduler.start();
  playing = true;
  playButton.textContent = 'Stop';
  playButton.classList.add('is-playing');
});

bpmInput.addEventListener('input', () => {
  const value = currentBpm();
  bpmReadout.textContent = `${value} BPM`;
  audio?.scheduler.setBpm(value);
});

swingInput.addEventListener('input', () => {
  const value = currentSwing();
  swingReadout.textContent = `${value}%`;
  audio?.scheduler.setSwing(value);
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

syncGrid();
requestAnimationFrame(frame);
