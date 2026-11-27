import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.GITHUB_ACTIONS ? '/servexa/' : '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'brand/servexa-favicon.svg',
        'brand/servexa-favicon-32x32.png',
        'brand/servexa-apple-touch-icon-180x180.png',
        'brand/servexa-app-icon-512x512.png',
      ],
      manifest: {
        name: 'Servexa Portal',
        short_name: 'Servexa',
        theme_color: '#205947',
        background_color: '#F7F8FA',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          {
            src: 'brand/servexa-favicon-32x32.png',
            sizes: '32x32',
            type: 'image/png',
          },
          {
            src: 'brand/servexa-apple-touch-icon-180x180.png',
            sizes: '180x180',
            type: 'image/png',
          },
          {
            src: 'brand/servexa-app-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'brand/servexa-app-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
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
