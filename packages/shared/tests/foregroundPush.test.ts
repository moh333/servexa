import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  claimToastIn,
  isOnTarget,
  notificationHref,
  parseForegroundPush,
  stackToasts,
  type ToastClaimStore,
} from '../src/notifications/foregroundPush.ts';

function memoryStore(): ToastClaimStore {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
  };
}

test('a service worker push message is read with its toast flag; anything else is ignored', () => {
  const push = parseForegroundPush({
    type: 'servexa-push',
    toast: true,
    payload: { title: 'زيارة جديدة', body: 'جهاز', url: 'visits/12', type: 'visit_assigned', notification_id: '7', count: '1' },
  });
  assert.deepEqual(push, {
    title: 'زيارة جديدة',
    body: 'جهاز',
    url: 'visits/12',
    type: 'visit_assigned',
    notificationId: 7,
    count: 1,
    toast: true,
  });

  assert.equal(parseForegroundPush({ type: 'other', payload: { title: 'x' } }), null);
  assert.equal(parseForegroundPush({ type: 'servexa-push', payload: { body: 'no title' } }), null);
  assert.equal(parseForegroundPush(null), null);

  // A summary for several notifications moves the bell by all of them; no flag means no toast
  const summary = parseForegroundPush({ type: 'servexa-push', payload: { title: '3 new', url: '', type: 'summary', count: '3' } });
  assert.equal(summary?.count, 3);
  assert.equal(summary?.url, 'notifications');
  assert.equal(summary?.toast, false);
});

test('tapping a toast goes where the system notification would', () => {
  assert.equal(notificationHref({ url: 'visits/12', notificationId: 7 }), '/visits/12?notification=7');
  assert.equal(
    notificationHref({ url: 'warranties?contract=4&devices=3,8', notificationId: 9 }),
    '/warranties?contract=4&devices=3%2C8&notification=9',
  );
  assert.equal(notificationHref({ url: 'notifications', notificationId: null }), '/notifications');
});

test('the user is on the target only on the same screen with the same filters', () => {
  assert.equal(isOnTarget('visits/12', '/visits/12'), true);
  assert.equal(isOnTarget('visits/12', '/visits/12/'), true);
  assert.equal(isOnTarget('visits/12', '/'), false);
  assert.equal(isOnTarget('visits/12', '/visits/13'), false);
  assert.equal(isOnTarget('notifications', '/notifications'), true);
  assert.equal(isOnTarget('warranties?contract=4&devices=3,8', '/warranties?contract=4&devices=3,8'), true);
  // The unfiltered list is not what the notification points to
  assert.equal(isOnTarget('warranties?contract=4&devices=3,8', '/warranties'), false);
});

test('at most three toasts, newest first, the oldest making room', () => {
  let stack: string[] = [];
  for (const id of ['a', 'b', 'c', 'd']) {
    stack = stackToasts(stack, id);
  }
  assert.deepEqual(stack, ['d', 'c', 'b']);
});

test('a notification is toasted once, whichever tab or app claims it first', () => {
  const shared = memoryStore();
  assert.equal(claimToastIn(shared, 41), true);
  assert.equal(claimToastIn(shared, 41), false);
  assert.equal(claimToastIn(shared, 42), true);

  const broken: ToastClaimStore = { getItem: () => '{not json', setItem: () => undefined };
  assert.equal(claimToastIn(broken, 1), true);
});
