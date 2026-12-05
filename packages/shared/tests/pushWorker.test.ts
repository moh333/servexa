import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const SOURCE = readFileSync(new URL('../sw/push-sw.js', import.meta.url), 'utf-8');
const SCOPE = 'https://servexa.site/app/';

interface FakePage {
  id: string;
  url: string;
  visibilityState: 'visible' | 'hidden';
  focused: boolean;
  received: unknown[];
  postMessage: (message: unknown) => void;
}

function page(id: string, url: string, visibilityState: 'visible' | 'hidden', focused = false): FakePage {
  const received: unknown[] = [];
  return { id, url, visibilityState, focused, received, postMessage: (message) => received.push(message) };
}

/**
 * Runs the real push-sw.js against fake pages and returns what it did:
 * which pages were told what, and whether a system notification was shown.
 */
async function deliver(pages: FakePage[], payload: Record<string, string>) {
  const listeners = new Map<string, (event: unknown) => void>();
  const shown: { title: string; options: Record<string, unknown> }[] = [];
  const sandbox = {
    URL,
    console: { debug: () => undefined, log: () => undefined },
    self: {
      navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile' },
      registration: {
        scope: SCOPE,
        showNotification: async (title: string, options: Record<string, unknown>) => {
          shown.push({ title, options });
        },
      },
      clients: { matchAll: async () => pages },
      addEventListener: (type: string, listener: (event: unknown) => void) => listeners.set(type, listener),
    },
  };
  vm.runInNewContext(SOURCE, sandbox);

  let pending: Promise<unknown> = Promise.resolve();
  listeners.get('push')?.({
    data: { json: () => ({ data: payload }) },
    waitUntil: (promise: Promise<unknown>) => {
      pending = promise;
    },
  });
  await pending;

  return { shown, toasts: pages.filter((p) => p.received.some((m) => (m as { toast?: boolean }).toast === true)).map((p) => p.id) };
}

const ASSIGNED = { title: 'زيارة جديدة', body: 'جهاز', url: 'visits/12', type: 'visit_assigned', notification_id: '7', count: '1' };

test('with the app open and visible, the page gets the push and is picked to toast; no system notification', async () => {
  const app = page('app', `${SCOPE}`, 'visible', true);
  const result = await deliver([app], ASSIGNED);

  assert.equal(result.shown.length, 0);
  assert.deepEqual(result.toasts, ['app']);
  // Made inside the worker's sandbox: compared as plain data
  assert.deepEqual(JSON.parse(JSON.stringify(app.received)), [{ type: 'servexa-push', payload: ASSIGNED, toast: true }]);
});

test('two tabs: both are told, so both bells move, but only the focused one toasts', async () => {
  const background = page('background', `${SCOPE}more`, 'hidden');
  const front = page('front', `${SCOPE}`, 'visible', true);
  const result = await deliver([background, front], ASSIGNED);

  assert.deepEqual(result.toasts, ['front']);
  assert.equal(background.received.length, 1);
  assert.equal(result.shown.length, 0);
});

test('minimised or in a background tab: a system notification instead', async () => {
  const minimised = page('app', `${SCOPE}`, 'hidden');
  const result = await deliver([minimised], ASSIGNED);

  assert.equal(result.shown.length, 1);
  assert.equal(result.shown[0].title, 'زيارة جديدة');
  assert.deepEqual(result.toasts, []);
});

test('the other app on the same origin neither receives the push nor keeps it from being shown', async () => {
  // The portal at /portal/ is in view, the engineer app is minimised
  const portal = page('portal', 'https://servexa.site/portal/', 'visible', true);
  const app = page('app', `${SCOPE}`, 'hidden');
  const result = await deliver([portal, app], ASSIGNED);

  assert.equal(portal.received.length, 0);
  assert.equal(result.shown.length, 1);
  assert.deepEqual(result.toasts, []);
});
