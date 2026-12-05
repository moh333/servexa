import { useEffect, useSyncExternalStore } from 'react';
import {
  fetchNotificationPreferences,
  fetchPushTokenStatus,
  updateNotificationPreferences,
  type NotificationPreference,
  type NotificationType,
} from './api';
import { pushConfig, pushDevice, pushPermission, pushSupport, storedPushToken, syncPush } from './push';
import { deniedHelpFor, describePushStatus, type DeniedHelp, type PushStatus, type PushStatusInput } from './pushStatus';
import { SERVEXA_MESSAGES } from './workerMessages';

export interface PushStatusSnapshot extends PushStatus {
  preferences: NotificationPreference[] | null;
  /** The token check's answer, for saying in words whether this device is registered. */
  token: PushStatusInput['token'];
  permission: NotificationPermission | 'unavailable';
  deniedHelp: DeniedHelp;
}

/** Re-read at most this often when another screen mounts; events refresh at once. */
const STALE_MS = 15_000;

let input: PushStatusInput = {
  support: 'unsupported',
  permission: 'unavailable',
  serverEnabled: null,
  token: 'unknown',
  preferences: null,
};
let snapshot: PushStatusSnapshot = build();
let readAt = 0;
let reading: Promise<void> | null = null;
/** Bumped on sign-out: a read that started before it is dropped. */
let generation = 0;
let watching = false;
const listeners = new Set<() => void>();

function build(): PushStatusSnapshot {
  const device = typeof window === 'undefined' ? { platform: 'desktop' as const, standalone: false } : pushDevice();
  return {
    ...describePushStatus(input),
    preferences: input.preferences ? [...input.preferences] : null,
    token: input.token,
    permission: input.permission,
    deniedHelp: deniedHelpFor(device.platform, device.standalone),
  };
}

function publish(next: Partial<PushStatusInput>): void {
  input = { ...input, ...next };
  snapshot = build();
  listeners.forEach((listener) => listener());
}

/**
 * Asks the server whether this device's token still reaches the user. The
 * server drops tokens Firebase reports gone, so a token held here proves
 * nothing on its own. If it was dropped while the browser still allows
 * pushes, re-registering is tried once before calling it missing.
 */
async function tokenState(permission: PushStatusInput['permission'], serverEnabled: boolean): Promise<PushStatusInput['token']> {
  const held = storedPushToken();
  if (!held) {
    return 'missing';
  }
  if (permission !== 'granted' || !serverEnabled) {
    return 'unknown';
  }
  try {
    if ((await fetchPushTokenStatus(held)).this_device) {
      return 'registered';
    }
    await syncPush();
    const now = storedPushToken();
    return now && (await fetchPushTokenStatus(now)).this_device ? 'registered' : 'missing';
  } catch {
    return 'unknown';
  }
}

async function read(): Promise<void> {
  const started = generation;
  const support = pushSupport();
  const permission = pushPermission();
  let serverEnabled = input.serverEnabled;
  try {
    serverEnabled = (await pushConfig()).enabled;
  } catch {
    // Offline: keep what was known; a first read assumes the server is set up
    serverEnabled ??= true;
  }
  const [token, preferences] = await Promise.all([
    tokenState(permission, serverEnabled),
    fetchNotificationPreferences().catch(() => input.preferences),
  ]);
  if (started !== generation) {
    return;
  }
  readAt = Date.now();
  publish({ support, permission, serverEnabled, token, preferences });
}

/**
 * On sign-out: forgets what was known, without reading (the session is
 * ending), so the next person to sign in here never sees the last one's
 * switches.
 */
export function resetPushStatus(): void {
  generation += 1;
  readAt = 0;
  publish({ serverEnabled: null, token: 'unknown', preferences: null });
}

/** Reads the push status again; concurrent calls share one read. */
export function refreshPushStatus(): Promise<void> {
  reading ??= read().finally(() => {
    reading = null;
  });
  return reading;
}

function watch(): void {
  if (watching || typeof window === 'undefined') {
    return;
  }
  watching = true;
  // Coming back from the phone's settings, where notifications may have been allowed or blocked
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void refreshPushStatus();
    }
  });
  window.addEventListener(SERVEXA_MESSAGES.pushStatusChanged, () => void refreshPushStatus());
  navigator.permissions
    ?.query({ name: 'notifications' as PermissionName })
    .then((permission) => {
      permission.addEventListener('change', () => void refreshPushStatus());
    })
    .catch(() => undefined);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Whether notifications reach this device, shared by the bell, the home
 * screen's banner and the settings, so they never disagree.
 */
export function usePushStatus(enabled = true): PushStatusSnapshot {
  useEffect(() => {
    if (!enabled) {
      return;
    }
    watch();
    if (Date.now() - readAt > STALE_MS) {
      void refreshPushStatus();
    }
  }, [enabled]);
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
}

/** Switches one type on or off for push, showing the change at once; throws if the server refused. */
export async function setPushPreference(type: NotificationType, pushEnabled: boolean): Promise<void> {
  const before = input.preferences;
  publish({ preferences: before?.map((item) => (item.type === type ? { ...item, push_enabled: pushEnabled } : item)) ?? null });
  try {
    publish({ preferences: await updateNotificationPreferences([{ type, push_enabled: pushEnabled }]) });
  } catch (error) {
    publish({ preferences: before });
    throw error;
  }
}
