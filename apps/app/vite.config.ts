import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { pushServiceWorker, pushServiceWorkerImport } from '../../packages/shared/vite/pushServiceWorker.ts';
import pkg from './package.json' with { type: 'json' };

const base = process.env.DEPLOY_TARGET === 'production' ? '/app/' : '/';
const apiUrl = process.env.DEPLOY_TARGET === 'production'
  ? 'https://api.servexa.site/api'
  : 'https://api.servexa.test/api';

export default defineConfig({
  base,
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify(apiUrl),
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    react(),
    pushServiceWorker(),
    VitePWA({
      registerType: 'autoUpdate',
      // The PWA's worker also shows pushes and opens what was tapped
      workbox: {
        importScripts: [pushServiceWorkerImport()],
        // A new version takes over open pages at once rather than after they all close
        skipWaiting: true,
        clientsClaim: true,
      },
      includeAssets: [
        'brand/servexa-favicon.svg',
        'brand/servexa-favicon-32x32.png',
        'brand/servexa-apple-touch-icon-180x180.png',
        'brand/servexa-app-icon-512x512.png',
        'brand/servexa-maskable-512x512.png',
        'brand/servexa-transparent-light-800x400.png',
        'brand/servexa-transparent-dark-800x400.png',
        'brand/servexa-transparent-light-2400x1200.png',
        'brand/servexa-transparent-dark-2400x1200.png',
      ],
      manifest: {
        name: 'Servexa',
        short_name: 'Servexa',
        theme_color: '#205947',
        background_color: '#F7F8FA',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          {
            src: 'brand/servexa-app-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'brand/servexa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'brand/servexa-apple-touch-icon-180x180.png',
            sizes: '180x180',
            type: 'image/png',
            purpose: 'any',
          },
        ],
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: ['servexa.test'],
    hmr: { host: 'servexa.test', protocol: 'wss', clientPort: 443 },
  },
});
