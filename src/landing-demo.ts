export interface LandingDemo {
  stop(): void;
}

export function startLandingDemo(): LandingDemo {
  const AudioContextCtor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) {
    throw new Error('Web Audio not supported');
  }
  const ctx = new AudioContextCtor();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.7, ctx.currentTime);
  master.connect(ctx.destination);
  const noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseData.length; i++) {
    noiseData[i] = Math.random() * 2 - 1;
  }
  const bpm = 124;
  const stepDuration = 60 / bpm / 4;
  let nextTime = ctx.currentTime + 0.06;
  let step = 0;
  let stopped = false;

  const kick = (time: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.16);
    gain.gain.setValueAtTime(0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
    osc.connect(gain).connect(master);
    osc.start(time);
    osc.stop(time + 0.22);
  };
  const noiseHit = (
    time: number,
    type: BiquadFilterType,
    frequency: number,
    level: number,
    decay: number,
  ) => {
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(frequency, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
    source.connect(filter).connect(gain).connect(master);
    source.start(time);
    source.stop(time + decay + 0.02);
  };
  const bass = (time: number, frequency: number) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frequency, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);
    filter.Q.setValueAtTime(4, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.22, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + stepDuration * 1.8);
    osc.connect(filter).connect(gain).connect(master);
    osc.start(time);
    osc.stop(time + stepDuration * 2);
  };
  const bassNotes = [55, 55, 65.41, 49, 55, 55, 73.42, 65.41];

  const scheduleStep = (index: number, time: number) => {
    if (index % 4 === 0) {
      kick(time);
    }
    if (index % 8 === 4) {
      noiseHit(time, 'highpass', 1400, 0.32, 0.12);
    }
    if (index % 2 === 1) {
      noiseHit(time, 'highpass', 7500, 0.1, 0.035);
    }
    if (index % 2 === 0) {
      bass(time, bassNotes[(index / 2) % bassNotes.length] ?? 55);
    }
  };

  const timer = window.setInterval(() => {
    if (stopped) {
      return;
    }
    while (nextTime < ctx.currentTime + 0.12) {
      scheduleStep(step, nextTime);
      nextTime += stepDuration;
      step = (step + 1) % 32;
    }
  }, 25);

  return {
    stop() {
      if (stopped) {
        return;
      }
      stopped = true;
      window.clearInterval(timer);
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.08);
      window.setTimeout(() => {
        void ctx.close();
      }, 120);
    },
  };
}
