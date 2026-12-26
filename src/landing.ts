import './landing.css';
import { type LandingDemo, startLandingDemo } from './landing-demo';

const songHash = window.location.hash;
const songQuery = new URLSearchParams(window.location.search).has('song');
if (/^#song=/.test(songHash) || songQuery) {
  window.location.replace(`./app.html${window.location.search}${songHash}`);
} else if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const hadController = navigator.serviceWorker.controller !== null;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloading) {
      reloading = true;
      window.location.reload();
    }
  });
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js');
  });
}

const demoButton = document.getElementById('demo-play');
let landingDemo: LandingDemo | null = null;
if (demoButton instanceof HTMLButtonElement) {
  demoButton.addEventListener('click', () => {
    if (landingDemo) {
      landingDemo.stop();
      landingDemo = null;
      demoButton.textContent = '▶ Play demo';
      demoButton.setAttribute('aria-pressed', 'false');
      return;
    }
    try {
      landingDemo = startLandingDemo();
      demoButton.textContent = '■ Stop demo';
      demoButton.setAttribute('aria-pressed', 'true');
    } catch {
      demoButton.textContent = 'Audio unavailable';
      demoButton.disabled = true;
    }
  });
}
