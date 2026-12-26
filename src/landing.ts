import './landing.css';

const songHash = window.location.hash;
const songQuery = new URLSearchParams(window.location.search).has('song');
if (/^#song=/.test(songHash) || songQuery) {
  window.location.replace(`./app.html${window.location.search}${songHash}`);
} else if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js');
  });
}
