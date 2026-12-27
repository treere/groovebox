import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const tunnel = process.env.PREVIEW_TUNNEL === '1';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        app: resolve(import.meta.dirname, 'app.html'),
        player: resolve(import.meta.dirname, 'player.html'),
      },
    },
  },
  server: {
    host: true,
    allowedHosts: ['.trycloudflare.com'],
    ...(tunnel ? { hmr: { protocol: 'wss' as const, clientPort: 443 as const } } : {}),
  },
});
