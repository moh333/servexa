import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ar } from '../src/i18n/ar.ts';
import { deniedHelpFor, describePushStatus, type PushStatusInput } from '../src/notifications/pushStatus.ts';
import { pushShortState, pushSummary } from '../src/notifications/pushWords.ts';
import type { PushStatusSnapshot } from '../src/notifications/usePushStatus.ts';
import type { NotificationPreference } from '../src/notifications/api.ts';

const ALL_ON: NotificationPreference[] = [
  { type: 'visit_assigned', label: 'زيارة مسندة إليّ', push_enabled: true },
  { type: 'contract_expiring_engineer', label: 'ضمان على وشك الانتهاء', push_enabled: true },
];

const WORKING: PushStatusInput = {
  support: 'supported',
  permission: 'granted',
  serverEnabled: true,
  token: 'registered',
  preferences: ALL_ON,
};

function snapshot(input: PushStatusInput): PushStatusSnapshot {
  return { ...describePushStatus(input), preferences: input.preferences ? [...input.preferences] : null, token: input.token, permission: input.permission, deniedHelp: 'android_app' };
}

test('allowed, registered and every type on: on, no slash, no banner', () => {
  const status = describePushStatus(WORKING);
  assert.equal(status.reach, 'on');
  assert.equal(status.muted, false);
  assert.equal(status.blocked, false);
  assert.equal(pushShortState(ar, snapshot(WORKING)), 'مفعّلة');
});

test('the browser not asked yet, or a device with no registration: the banner shows, with a button that can fix it', () => {
  for (const input of [{ ...WORKING, permission: 'default' as const }, { ...WORKING, token: 'missing' as const }]) {
    const status = describePushStatus(input);
    assert.equal(status.blocked, true, JSON.stringify(input));
    assert.equal(status.muted, true);
    assert.equal(status.canEnable, true);
  }
  assert.equal(describePushStatus({ ...WORKING, permission: 'default' }).reach, 'not_asked');
  assert.equal(describePushStatus({ ...WORKING, token: 'missing' }).reach, 'no_token');
});

test('blocked by the browser: banner and slash, but no enable button, since it cannot ask again', () => {
  const status = describePushStatus({ ...WORKING, permission: 'denied' });
  assert.equal(status.reach, 'denied');
  assert.equal(status.blocked, true);
  assert.equal(status.canEnable, false);
});

test('allowed but every type switched off is not "on": the bell is slashed and the words say nothing will arrive', () => {
  const input = { ...WORKING, preferences: ALL_ON.map((preference) => ({ ...preference, push_enabled: false })) };
  const status = describePushStatus(input);
  assert.equal(status.reach, 'on');
  assert.equal(status.allTypesOff, true);
  assert.equal(status.muted, true);
  // The device can receive; it is the user's own choice, so no home-screen alarm
  assert.equal(status.blocked, false);
  assert.equal(pushShortState(ar, snapshot(input)), 'متوقفة');
  assert.equal(pushSummary(ar, snapshot(input)), ar.notifications.status.summaryAllOff);
});

test('some types off: partly on, naming what will not arrive', () => {
  const input = { ...WORKING, preferences: [ALL_ON[0], { ...ALL_ON[1], push_enabled: false }] };
  assert.equal(describePushStatus(input).muted, false);
  assert.equal(pushShortState(ar, snapshot(input)), 'مفعّلة جزئيًا');
  assert.match(pushSummary(ar, snapshot(input)), /ضمان على وشك الانتهاء/);
});

test('offline, with a token held here: taken on trust, not an alarm; still loading: no verdict yet', () => {
  assert.equal(describePushStatus({ ...WORKING, token: 'unknown' }).reach, 'on');
  const loading = describePushStatus({ ...WORKING, serverEnabled: null, preferences: null });
  assert.equal(loading.reach, 'checking');
  assert.equal(loading.muted, false);
  assert.equal(loading.blocked, false);
});

test('where push cannot work at all, the device says so; the server not set up slashes the bell without a banner', () => {
  assert.equal(describePushStatus({ ...WORKING, support: 'ios_needs_install' }).blocked, true);
  assert.equal(describePushStatus({ ...WORKING, support: 'unsupported', permission: 'unavailable' }).blocked, true);
  const unconfigured = describePushStatus({ ...WORKING, serverEnabled: false });
  assert.equal(unconfigured.reach, 'not_configured');
  assert.equal(unconfigured.muted, true);
  assert.equal(unconfigured.blocked, false);
});

test('where to re-allow blocked notifications follows how the app was opened', () => {
  assert.equal(deniedHelpFor('android', true), 'android_app');
  assert.equal(deniedHelpFor('android', false), 'android_browser');
  assert.equal(deniedHelpFor('ios', true), 'ios');
  assert.equal(deniedHelpFor('desktop', false), 'desktop');
});
