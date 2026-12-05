import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';

const SOURCE = fileURLToPath(new URL('../sw/push-sw.js', import.meta.url));
export const PUSH_SW_FILE = 'push-sw.js';

/**
 * The address the app's worker imports the handler from, versioned by its
 * content. Browsers may answer importScripts from the HTTP cache (the
 * default updateViaCache is "imports"), so an unversioned name can keep a
 * phone on an old handler after a deploy; a new version is a new address,
 * and changes the worker itself so the update is picked up.
 */
export function pushServiceWorkerImport(): string {
  const version = createHash('sha256').update(readFileSync(SOURCE)).digest('hex').slice(0, 12);
  return `${PUSH_SW_FILE}?v=${version}`;
}

/**
 * Serves the shared push handler at <base>push-sw.js in dev and emits it
 * there in the build, so each app gets it from one source file.
 */
export function pushServiceWorker(): Plugin {
  return {
    name: 'servexa-push-service-worker',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const base = server.config.base.endsWith('/') ? server.config.base : `${server.config.base}/`;
        if (req.url?.split('?')[0] !== `${base}${PUSH_SW_FILE}`) {
          next();
          return;
        }
        res.setHeader('Content-Type', 'text/javascript');
        res.setHeader('Service-Worker-Allowed', base);
        res.end(readFileSync(SOURCE, 'utf-8'));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: PUSH_SW_FILE, source: readFileSync(SOURCE, 'utf-8') });
    },
  };
}
