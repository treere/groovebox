import { renderSessionWav } from './render';
import { sessionFromHash } from './share';

const info = document.getElementById('player-info');
const playButton = document.getElementById('player-play');
const openLink = document.getElementById('player-open');

async function init(): Promise<void> {
  const session = sessionFromHash(window.location.hash);
  if (!session) {
    if (info) {
      info.textContent = 'No shared session found in this link.';
    }
    return;
  }
  if (openLink instanceof HTMLAnchorElement) {
    openLink.href = `./app.html${window.location.hash}`;
  }
  if (info) {
    info.textContent = `${session.bpm} BPM · ${session.steps} steps — ready to loop`;
  }
  const blob = await renderSessionWav({
    steps: session.steps,
    bpm: session.bpm,
    swing: session.swing,
    volume: session.volume,
    repeats: 2,
    pattern: session.pattern,
    otherPattern: session.otherPattern,
    slots: session.slots,
    slotSteps: session.slotSteps,
    slotBpm: session.slotBpm,
    activeSlot: session.activeSlot,
    chain: session.chain,
    echoMix: session.echoMix,
    echoFeedback: session.echoFeedback,
    echoSteps: session.echoSteps,
    reverbMix: session.reverbMix,
    reverbSize: session.reverbSize,
    chorusMix: session.chorusMix,
    chorusRate: session.chorusRate,
    chorusDepth: session.chorusDepth,
    phaserMix: session.phaserMix,
    phaserRate: session.phaserRate,
    phaserDepth: session.phaserDepth,
  });
  const audio = new Audio(URL.createObjectURL(blob));
  audio.loop = true;
  if (playButton instanceof HTMLButtonElement) {
    playButton.disabled = false;
    playButton.textContent = '▶ Play loop';
    playButton.addEventListener('click', () => {
      if (audio.paused) {
        void audio.play();
        playButton.textContent = '■ Pause';
      } else {
        audio.pause();
        playButton.textContent = '▶ Play loop';
      }
    });
  }
}

void init().catch(() => {
  if (info) {
    info.textContent = 'Could not load the shared session.';
  }
});
