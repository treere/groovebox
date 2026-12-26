const CACHE = 'groovebox-v4';
const ASSETS = [
  './',
  './index.html',
  './app.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

async function precache() {
  const cache = await caches.open(CACHE);
  await cache.addAll(ASSETS);
  for (const page of ['./index.html', './app.html']) {
    try {
      const response = await fetch(page, { cache: 'reload' });
      if (response.ok) {
        const html = await response.text();
        const assets = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)]
          .map((match) => `./${match[1]}`)
          .filter((url) => !ASSETS.includes(url));
        const missing = [];
        for (const asset of assets) {
          if (!(await cache.match(asset))) {
            missing.push(asset);
          }
        }
        if (missing.length > 0) {
          await cache.addAll(missing);
        }
      }
    } catch {
      // Offline install is best-effort; the runtime cache still fills on fetch.
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    return;
  }
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (event.request.mode === 'navigate') {
        const path = url.pathname.endsWith('/') ? 'index.html' : url.pathname.split('/').pop();
        const target = path === 'app.html' ? './app.html' : './index.html';
        try {
          const response = await fetch(event.request);
          if (response.ok) {
            await cache.put(target, response.clone());
            return response;
          }
        } catch {
          // Offline or network failure: fall through to the cached page.
        }
        const page = await cache.match(target, { ignoreVary: true });
        if (page) {
          return page;
        }
      }
      const cached = await cache.match(event.request, { ignoreVary: true, ignoreSearch: true });
      if (cached) {
        return cached;
      }
      try {
        const response = await fetch(event.request);
        if (response.ok) {
          cache.put(event.request, response.clone());
        }
        return response;
      } catch {
        return (await cache.match('./index.html', { ignoreVary: true })) ?? Response.error();
      }
    })(),
  );
});
