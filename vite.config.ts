import { defineConfig } from 'vite';

const tunnel = process.env.PREVIEW_TUNNEL === '1';

export default defineConfig({
  base: './',
  server: {
    host: true,
    allowedHosts: ['.trycloudflare.com'],
    ...(tunnel ? { hmr: { protocol: 'wss' as const, clientPort: 443 as const } } : {}),
  },
});
