import type { Messaging } from 'firebase/messaging';
import {
  fetchPushConfig,
  registerPushToken,
  unregisterPushToken,
  type PushClientConfig,
} from './api';
import { detectPushSupport, platformOf, type PushSupport } from './pushSupport';
import { SERVEXA_MESSAGES } from './workerMessages';

/**
 * The service worker that receives pushes for this app. The engineers' app
 * already has one (the PWA's, which imports the push handler); the portal
 * registers the push handler on its own.
 */
export type ServiceWorkerSource = () => Promise<ServiceWorkerRegistration | null>;

export interface ConfigurePushOptions {
  /**
   * Both apps share one origin, so one localStorage: each keeps its own
   * token (its own service worker means its own token).
   */
  app: 'app' | 'portal';
  serviceWorker: ServiceWorkerSource;
}

let options: ConfigurePushOptions | null = null;

export function configurePush(next: ConfigurePushOptions): void {
  options = next;
}

function tokenKey(): string {
  return `servexa_push_token_${options?.app ?? 'app'}`;
}

function offeredKey(): string {
  return `servexa_push_offered_${options?.app ?? 'app'}`;
}

function serviceWorker(): Promise<ServiceWorkerRegistration | null> {
  return options ? options.serviceWorker() : Promise.resolve(null);
}

export type PushPermission = NotificationPermission | 'unavailable';

function environment() {
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  const win = typeof window !== 'undefined' ? window : undefined;
  return {
    userAgent: nav?.userAgent ?? '',
    maxTouchPoints: nav?.maxTouchPoints ?? 0,
    standalone: Boolean(
      win?.matchMedia?.('(display-mode: standalone)').matches
        || (nav as Navigator & { standalone?: boolean } | undefined)?.standalone,
    ),
    secureContext: Boolean(win?.isSecureContext),
    hasServiceWorker: Boolean(nav && 'serviceWorker' in nav),
    hasPushManager: Boolean(win && 'PushManager' in win),
    hasNotification: Boolean(win && 'Notification' in win),
  };
}

export function pushSupport(): PushSupport {
  return detectPushSupport(environment());
}

/** Which phone or computer this is, and whether the app runs from its home screen. */
export function pushDevice(): { platform: 'android' | 'ios' | 'desktop'; standalone: boolean } {
  const env = environment();
  return { platform: platformOf(env), standalone: env.standalone };
}

/** Tells the push status (bell, banner, settings) to read itself again. */
function announcePushChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SERVEXA_MESSAGES.pushStatusChanged));
  }
}

export function pushPermission(): PushPermission {
  return typeof Notification === 'undefined' ? 'unavailable' : Notification.permission;
}

export function storedPushToken(): string | null {
  try {
    return localStorage.getItem(tokenKey());
  } catch {
    return null;
  }
}

function storePushToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(tokenKey(), token);
    } else {
      localStorage.removeItem(tokenKey());
    }
  } catch {
    // Storage unavailable: the token is simply re-fetched next time
  }
}

export function pushPromptOffered(): boolean {
  try {
    return localStorage.getItem(offeredKey()) === '1';
  } catch {
    return true;
  }
}

export function markPushPromptOffered(): void {
  try {
    localStorage.setItem(offeredKey(), '1');
  } catch {
    // ignore
  }
}

let configPromise: Promise<PushClientConfig> | null = null;

export function pushConfig(): Promise<PushClientConfig> {
  configPromise ??= fetchPushConfig().catch((err: unknown) => {
    configPromise = null;
    throw err;
  });
  return configPromise;
}

let messagingPromise: Promise<Messaging> | null = null;

async function messaging(config: PushClientConfig): Promise<Messaging> {
  messagingPromise ??= (async () => {
    // Loaded only when push is actually used: the rest of the app never pays for it
    const [{ initializeApp, getApps }, { getMessaging }] = await Promise.all([
      import('firebase/app'),
      import('firebase/messaging'),
    ]);
    const app = getApps()[0] ?? initializeApp(config.firebase!);
    return getMessaging(app);
  })();
  return messagingPromise;
}

async function fetchToken(config: PushClientConfig): Promise<string> {
  const registration = await serviceWorker();
  if (!registration) {
    throw new Error('no_service_worker');
  }
  const { getToken } = await import('firebase/messaging');
  return getToken(await messaging(config), {
    vapidKey: config.vapid_key!,
    serviceWorkerRegistration: registration,
  });
}

/**
 * Asks the browser for permission (call it from a tap: iOS refuses
 * otherwise), then registers this browser with the server.
 */
export async function enablePush(): Promise<PushPermission> {
  try {
    return await requestAndRegister();
  } finally {
    announcePushChange();
  }
}

async function requestAndRegister(): Promise<PushPermission> {
  markPushPromptOffered();
  const config = await pushConfig();
  if (!config.enabled || pushSupport() !== 'supported') {
    return pushPermission();
  }
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return permission;
  }
  const token = await fetchToken(config);
  await registerPushToken(token, platformOf(environment()));
  storePushToken(token);
  return permission;
}

/** Stops pushes to this browser: the server forgets it and Firebase drops the token. */
export async function disablePush(): Promise<void> {
  const token = storedPushToken();
  storePushToken(null);
  announcePushChange();
  if (token) {
    await unregisterPushToken(token).catch(() => undefined);
  }
  if (messagingPromise) {
    const { deleteToken } = await import('firebase/messaging');
    await deleteToken(await messagingPromise).catch(() => undefined);
  }
}

/**
 * Keeps the server's copy of this browser's token current: tokens rotate,
 * and the signed-in user or language may have changed. Quietly does nothing
 * unless push was already enabled here.
 */
export async function syncPush(): Promise<void> {
  if (pushSupport() !== 'supported' || pushPermission() !== 'granted' || !storedPushToken()) {
    return;
  }
  try {
    const config = await pushConfig();
    if (!config.enabled) {
      return;
    }
    const token = await fetchToken(config);
    await registerPushToken(token, platformOf(environment()));
    storePushToken(token);
  } catch {
    // Next launch tries again
  }
}

/**
 * On sign-out: the server stops sending this browser the old user's
 * notifications, and the next person to sign in here starts with push off
 * until they turn it on themselves.
 */
export async function forgetPushOnSignOut(): Promise<void> {
  const token = storedPushToken();
  storePushToken(null);
  if (token) {
    await unregisterPushToken(token).catch(() => undefined);
  }
}

/** Push is on here: permission granted and this app registered the browser. */
export function pushEnabledHere(): boolean {
  return pushPermission() === 'granted' && storedPushToken() !== null;
}
