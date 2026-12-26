export interface DrumFocus {
  voiceIndex: number;
  step: number;
}

export interface SynthFocus {
  pitch: number;
  step: number;
}

export function nextDrumFocus(
  voiceIndex: number,
  step: number,
  steps: number,
  voices: number,
  key: string,
): DrumFocus | null {
  let nextVoice = voiceIndex;
  let nextStep = step;
  if (key === 'ArrowLeft') {
    nextStep = Math.max(0, step - 1);
  } else if (key === 'ArrowRight') {
    nextStep = Math.min(steps - 1, step + 1);
  } else if (key === 'ArrowUp') {
    nextVoice = Math.max(0, voiceIndex - 1);
  } else if (key === 'ArrowDown') {
    nextVoice = Math.min(voices - 1, voiceIndex + 1);
  } else if (key === 'Home') {
    nextStep = 0;
  } else if (key === 'End') {
    nextStep = steps - 1;
  } else {
    return null;
  }
  return { voiceIndex: nextVoice, step: nextStep };
}

export function nextSynthFocus(
  pitch: number,
  step: number,
  steps: number,
  pitches: number,
  key: string,
): SynthFocus | null {
  let nextPitch = pitch;
  let nextStep = step;
  if (key === 'ArrowLeft') {
    nextStep = Math.max(0, step - 1);
  } else if (key === 'ArrowRight') {
    nextStep = Math.min(steps - 1, step + 1);
  } else if (key === 'ArrowUp') {
    nextPitch = Math.min(pitches - 1, pitch + 1);
  } else if (key === 'ArrowDown') {
    nextPitch = Math.max(0, pitch - 1);
  } else if (key === 'Home') {
    nextStep = 0;
  } else if (key === 'End') {
    nextStep = steps - 1;
  } else {
    return null;
  }
  return { pitch: nextPitch, step: nextStep };
}
