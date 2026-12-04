import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detectPushSupport, platformOf, shouldOfferPushPrompt, type PushEnvironment } from '../src/notifications/pushSupport.ts';

const capable: Omit<PushEnvironment, 'userAgent'> = {
  maxTouchPoints: 0,
  standalone: false,
  secureContext: true,
  hasServiceWorker: true,
  hasPushManager: true,
  hasNotification: true,
};

const ANDROID_CHROME = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const IPHONE_17 = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const IPHONE_16_3 = 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.3 Mobile/15E148 Safari/604.1';
const IPAD_AS_MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15';

test('Android Chrome supports push without ceremony', () => {
  assert.equal(detectPushSupport({ ...capable, userAgent: ANDROID_CHROME }), 'supported');
  assert.equal(platformOf({ userAgent: ANDROID_CHROME, maxTouchPoints: 5 }), 'android');
});

test('iOS Safari in a tab must be added to the Home Screen first', () => {
  // Safari in a tab has no PushManager at all
  assert.equal(detectPushSupport({ ...capable, hasPushManager: false, userAgent: IPHONE_17 }), 'ios_needs_install');
  assert.equal(detectPushSupport({ ...capable, standalone: true, userAgent: IPHONE_17 }), 'supported');
});

test('iOS before 16.4 cannot receive push even from the Home Screen', () => {
  assert.equal(detectPushSupport({ ...capable, standalone: true, userAgent: IPHONE_16_3 }), 'ios_too_old');
});

test('an iPad that reports itself as a Mac is treated as iOS', () => {
  assert.equal(detectPushSupport({ ...capable, maxTouchPoints: 5, userAgent: IPAD_AS_MAC }), 'ios_needs_install');
  assert.equal(detectPushSupport({ ...capable, maxTouchPoints: 0, userAgent: IPAD_AS_MAC }), 'supported');
});

test('plain http or missing APIs is unsupported', () => {
  assert.equal(detectPushSupport({ ...capable, secureContext: false, userAgent: ANDROID_CHROME }), 'unsupported');
  assert.equal(detectPushSupport({ ...capable, hasServiceWorker: false, userAgent: ANDROID_CHROME }), 'unsupported');
});

test('the soft prompt is offered once, only where it can work and the browser has not been asked', () => {
  const base = { support: 'supported', permission: 'default', serverEnabled: true, alreadyOffered: false } as const;
  assert.equal(shouldOfferPushPrompt(base), true);
  assert.equal(shouldOfferPushPrompt({ ...base, alreadyOffered: true }), false);
  assert.equal(shouldOfferPushPrompt({ ...base, permission: 'denied' }), false);
  assert.equal(shouldOfferPushPrompt({ ...base, permission: 'granted' }), false);
  assert.equal(shouldOfferPushPrompt({ ...base, support: 'ios_needs_install' }), false);
  assert.equal(shouldOfferPushPrompt({ ...base, serverEnabled: false }), false);
});
