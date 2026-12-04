import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { pushServiceWorker } from '../../packages/shared/vite/pushServiceWorker.ts';
import pkg from './package.json' with { type: 'json' };

const base = process.env.DEPLOY_TARGET === 'production' ? '/portal/' : '/';
const apiUrl = process.env.DEPLOY_TARGET === 'production'
  ? 'https://api.servexa.site/api'
  : 'https://api.servexa.test/api';

export default defineConfig({
  base,
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify(apiUrl),
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [react(), pushServiceWorker()],
  server: {
    host: '0.0.0.0',
    port: 5174,
    allowedHosts: ['servexa.test'],
    hmr: { host: 'servexa.test', protocol: 'wss', clientPort: 443 },
  },
});
