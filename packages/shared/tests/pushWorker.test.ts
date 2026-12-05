import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { buildPushWorker } from '../vite/pushServiceWorker.ts';
import { receiveWorkerMessage, type ForegroundPush } from '../src/notifications/foregroundPush.ts';

const SCOPE = 'https://servexa.site/app/';

interface FakePage {
  id: string;
  url: string;
  visibilityState: 'visible' | 'hidden';
  focused: boolean;
  /** What the page's real handler made of each message: what its screens were given. */
  pushes: ForegroundPush[];
  warnings: string[];
  postMessage: (message: unknown, transfer?: MessagePort[]) => void;
}

/**
 * A page running the real page-side handler: whatever the worker posts goes
 * through receiveWorkerMessage, exactly as navigator.serviceWorker's message
 * event would hand it over. With `listening` false no screen is subscribed
 * (or the page is frozen), so nothing is acknowledged.
 */
function page(id: string, url: string, visibilityState: 'visible' | 'hidden', focused = false, listening = true): FakePage {
  const fake: FakePage = {
    id,
    url,
    visibilityState,
    focused,
    pushes: [],
    warnings: [],
    postMessage: (message, transfer = []) => {
      // Structured clone, as postMessage would: nothing of the worker's realm reaches the page
      const data: unknown = JSON.parse(JSON.stringify(message));
      const listeners = listening ? [(push: ForegroundPush) => fake.pushes.push(push)] : [];
      receiveWorkerMessage(data, transfer, listeners, { warn: (text) => fake.warnings.push(text) });
    },
  };
  return fake;
}

/**
 * Runs push-sw.js, as the build serves it, against fake pages and returns
 * whether a system notification was shown.
 */
async function deliver(pages: FakePage[], payload: Record<string, string>) {
  const listeners = new Map<string, (event: unknown) => void>();
  const shown: { title: string; options: Record<string, unknown> }[] = [];
  const sandbox = {
    URL,
    MessageChannel,
    setTimeout,
    clearTimeout,
    console: { debug: () => undefined, log: () => undefined, warn: () => undefined },
    self: {
      navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile' },
      registration: {
        scope: SCOPE,
        showNotification: async (title: string, options: Record<string, unknown>) => {
          shown.push({ title, options });
        },
      },
      clients: { matchAll: async () => pages, claim: async () => undefined },
      skipWaiting: () => undefined,
      addEventListener: (type: string, listener: (event: unknown) => void) => listeners.set(type, listener),
    },
  };
  vm.runInNewContext(buildPushWorker(), sandbox);

  let pending: Promise<unknown> = Promise.resolve();
  listeners.get('push')?.({
    data: { json: () => ({ data: payload }) },
    waitUntil: (promise: Promise<unknown>) => {
      pending = promise;
    },
  });
  await pending;

  return { shown, toasts: pages.filter((p) => p.pushes.some((push) => push.toast)).map((p) => p.id) };
}

const ASSIGNED = { title: 'زيارة جديدة', body: 'جهاز', url: 'visits/12', type: 'visit_assigned', notification_id: '7', count: '1' };

test('what the worker posts, the page reads: a visible app is given the push to toast, with no system notification', async () => {
  const app = page('app', `${SCOPE}`, 'visible', true);
  const result = await deliver([app], ASSIGNED);

  // If the worker and the page ever disagree on the message, the page warns and the push never reaches its screens
  assert.deepEqual(app.warnings, []);
  assert.deepEqual(app.pushes, [
    { title: 'زيارة جديدة', body: 'جهاز', url: 'visits/12', type: 'visit_assigned', notificationId: 7, count: 1, toast: true },
  ]);
  assert.equal(result.shown.length, 0);
});

test('a page that never acknowledges still gets the push to the user, as a system notification', async () => {
  const silent = page('app', `${SCOPE}`, 'visible', true, false);
  const started = Date.now();
  const result = await deliver([silent], ASSIGNED);

  assert.equal(result.shown.length, 1);
  assert.equal(result.shown[0].title, 'زيارة جديدة');
  assert.ok(Date.now() - started < 2000, 'the fallback waits a moment, not long');
});

test('two notifications in a row: two toasts', async () => {
  const app = page('app', `${SCOPE}`, 'visible', true);
  await deliver([app], ASSIGNED);
  const second = await deliver([app], { ...ASSIGNED, notification_id: '8', url: 'visits/13' });

  assert.deepEqual(
    app.pushes.map((push) => [push.notificationId, push.toast]),
    [
      [7, true],
      [8, true],
    ],
  );
  assert.equal(second.shown.length, 0);
});

test('two tabs: both are told, so both bells move, but only the focused one toasts', async () => {
  const background = page('background', `${SCOPE}more`, 'hidden');
  const front = page('front', `${SCOPE}`, 'visible', true);
  const result = await deliver([background, front], ASSIGNED);

  assert.deepEqual(result.toasts, ['front']);
  assert.equal(background.pushes.length, 1);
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

  assert.equal(portal.pushes.length + portal.warnings.length, 0);
  assert.equal(result.shown.length, 1);
  assert.deepEqual(result.toasts, []);
});

test('the page says so when the worker sends something it does not recognise', () => {
  const warnings: string[] = [];
  const log = { warn: (text: string) => warnings.push(text) };
  const listener = () => assert.fail('nothing unrecognised reaches a screen');

  assert.equal(receiveWorkerMessage({ type: 'servexa-push', payload: { title: 'x' } }, [], [listener], log), null);
  assert.equal(receiveWorkerMessage({ type: 'servexa:push', payload: {} }, [], [listener], log), null);
  assert.equal(receiveWorkerMessage('hello', [], [listener], log), null);

  assert.equal(warnings.length, 3);
  assert.match(warnings[0], /"servexa-push"/);
});
