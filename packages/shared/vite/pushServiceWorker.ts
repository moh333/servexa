import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { WORKER_CONSTANTS } from '../src/notifications/workerMessages.ts';

const SOURCE = fileURLToPath(new URL('../sw/push-sw.js', import.meta.url));
const PLACEHOLDER = '__SERVEXA_WORKER__';
export const PUSH_SW_FILE = 'push-sw.js';

/**
 * push-sw.js as served: the source with the message names and timings the
 * page uses written in, so the worker and the page share one definition.
 */
export function buildPushWorker(): string {
  const source = readFileSync(SOURCE, 'utf-8');
  if (source.split(PLACEHOLDER).length !== 2) {
    throw new Error(`push-sw.js must contain ${PLACEHOLDER} exactly once`);
  }
  return source.replace(PLACEHOLDER, JSON.stringify(WORKER_CONSTANTS));
}

/**
 * The address the app's worker imports the handler from, versioned by its
 * content. Browsers may answer importScripts from the HTTP cache (the
 * default updateViaCache is "imports"), so an unversioned name can keep a
 * phone on an old handler after a deploy; a new version is a new address,
 * and changes the worker itself so the update is picked up.
 */
export function pushServiceWorkerImport(): string {
  const version = createHash('sha256').update(buildPushWorker()).digest('hex').slice(0, 12);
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
        res.end(buildPushWorker());
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: PUSH_SW_FILE, source: buildPushWorker() });
    },
  };
}
