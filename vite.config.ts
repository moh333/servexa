import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/servexa/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Servexa Portal',
        short_name: 'Servexa',
        theme_color: '#0f6b57',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/servexa/',
        scope: '/servexa/',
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
