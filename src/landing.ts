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

import { applyThemeToDocument, nextTheme, saveTheme, type Theme } from './theme';

const themeButton = document.getElementById('theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
function syncThemeButton(): void {
  const light = document.documentElement.dataset.theme === 'light';
  if (themeButton instanceof HTMLButtonElement) {
    themeButton.setAttribute('aria-pressed', String(light));
  }
  themeMeta?.setAttribute('content', light ? '#f2f2f8' : '#16161f');
}
syncThemeButton();
if (themeButton instanceof HTMLButtonElement) {
  themeButton.addEventListener('click', () => {
    const current: Theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    const next = nextTheme(current);
    applyThemeToDocument(next, document.documentElement, themeMeta);
    saveTheme(localStorage, next);
    syncThemeButton();
  });
}
window.addEventListener('storage', (event) => {
  if (event.key === 'groovebox/theme') {
    const next: Theme = event.newValue === 'light' ? 'light' : 'dark';
    applyThemeToDocument(next, document.documentElement, themeMeta);
    syncThemeButton();
  }
});
