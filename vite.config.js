import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallbackDenylist: [/^\/api/],
      },
    }),
  ],

  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,

    allowedHosts: [
      'bayadtrack.lawssh.space',
      'bayad.lawssh.space',
      'lawssh.space',
      '.lawssh.space',
      'law.stork-interval.ts.net',
    ],

    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8003',
        changeOrigin: true,
      },
    },
  },

  preview: {
    host: '0.0.0.0',
    port: 80,
    allowedHosts: [
      '.lawssh.space',
      'law.stork-interval.ts.net',
      '.stork-interval.ts.net',
    ],
  },
});