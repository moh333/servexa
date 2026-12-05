import type { NotificationPreference } from './api';
import type { PushSupport } from './pushSupport';

/**
 * Whether pushes reach this device, decided from everything that can stop
 * them. Pure on its inputs, so every case is tested outside a browser: a
 * switched-off state must never look like a working one.
 */
export type PushReach =
  | 'checking'
  /** Firebase is not configured on the server: nobody receives pushes. */
  | 'not_configured'
  | 'ios_needs_install'
  | 'ios_too_old'
  | 'unsupported'
  /** The browser blocks them; only the phone's or browser's settings can undo it. */
  | 'denied'
  /** The browser has not been asked yet. */
  | 'not_asked'
  /** Allowed, but this device is not registered with the server (never was, or its token was dropped). */
  | 'no_token'
  | 'on';

export interface PushStatusInput {
  support: PushSupport;
  permission: NotificationPermission | 'unavailable';
  /** From /push/config; null while it loads. */
  serverEnabled: boolean | null;
  /**
   * This device's registration: 'unknown' when it holds a token but the
   * server could not be asked (offline), which is taken on trust rather than
   * raising an alarm the user can do nothing about.
   */
  token: 'registered' | 'missing' | 'unknown';
  /** The per-type switches; null while they load. */
  preferences: readonly NotificationPreference[] | null;
}

export interface PushStatus {
  reach: PushReach;
  /** The types switched off for push. */
  offTypes: NotificationPreference[];
  /** Every type is off: allowed and registered, yet nothing will arrive. */
  allTypesOff: boolean;
  /** Nothing, or not everything, will arrive: the bell shows a slash. */
  muted: boolean;
  /** The device itself cannot receive: the app's home screen says so until it can. */
  blocked: boolean;
  /** Tapping enable can still ask the browser or register the device. */
  canEnable: boolean;
}

const BLOCKED: readonly PushReach[] = ['ios_needs_install', 'ios_too_old', 'unsupported', 'denied', 'not_asked', 'no_token'];

export function reachOf(input: Omit<PushStatusInput, 'preferences'>): PushReach {
  if (input.serverEnabled === null) {
    return 'checking';
  }
  if (!input.serverEnabled) {
    return 'not_configured';
  }
  if (input.support !== 'supported') {
    return input.support;
  }
  if (input.permission === 'denied') {
    return 'denied';
  }
  if (input.permission !== 'granted') {
    return 'not_asked';
  }
  return input.token === 'missing' ? 'no_token' : 'on';
}

export function describePushStatus(input: PushStatusInput): PushStatus {
  const reach = reachOf(input);
  const preferences = input.preferences ?? [];
  const offTypes = preferences.filter((preference) => !preference.push_enabled);
  const allTypesOff = preferences.length > 0 && offTypes.length === preferences.length;
  return {
    reach,
    offTypes,
    allTypesOff,
    muted: (reach !== 'on' && reach !== 'checking') || allTypesOff,
    blocked: BLOCKED.includes(reach),
    canEnable: reach === 'not_asked' || reach === 'no_token',
  };
}

/** Where to re-allow blocked notifications: it depends on how the app was opened. */
export type DeniedHelp = 'android_app' | 'android_browser' | 'ios' | 'desktop';

export function deniedHelpFor(platform: 'android' | 'ios' | 'desktop', standalone: boolean): DeniedHelp {
  if (platform === 'ios') {
    return 'ios';
  }
  if (platform === 'android') {
    return standalone ? 'android_app' : 'android_browser';
  }
  return 'desktop';
}
