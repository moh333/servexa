import { SERVEXA_MESSAGES } from './workerMessages.ts';

/**
 * A push that reached an open page. The service worker (push-sw.js) is the
 * only place a push is judged: when a page of the app is visible it sends
 * the message to the open pages instead of showing a system notification,
 * and marks exactly one of them to toast. Both paths carry the same
 * payload, so the record and the target cannot drift.
 */
export const PUSH_MESSAGE_TYPE = SERVEXA_MESSAGES.push;

export interface ForegroundPush {
  title: string;
  body: string;
  /** Relative to the app's base, as the server wrote it, e.g. "visits/12". */
  url: string;
  /** A notification type, or "summary" for several in one push. */
  type: string;
  notificationId: number | null;
  /** How many notifications the push stands for. */
  count: number;
  /** Whether this page is the one the service worker picked to toast. */
  toast: boolean;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** Reads a service worker message; anything that is not a push is null. */
export function parseForegroundPush(message: unknown): ForegroundPush | null {
  if (!message || typeof message !== 'object') {
    return null;
  }
  const { type, payload, toast } = message as { type?: unknown; payload?: unknown; toast?: unknown };
  if (type !== PUSH_MESSAGE_TYPE || !payload || typeof payload !== 'object') {
    return null;
  }
  const data = payload as Record<string, unknown>;
  const title = text(data.title);
  if (title === '') {
    return null;
  }
  const notificationId = Number(data.notification_id);
  const count = Number(data.count);

  return {
    title,
    body: text(data.body),
    url: text(data.url).replace(/^\/+/, '') || 'notifications',
    type: text(data.type),
    notificationId: Number.isInteger(notificationId) && notificationId > 0 ? notificationId : null,
    count: Number.isInteger(count) && count > 0 ? count : 1,
    toast: toast === true,
  };
}

/** Where a page's warnings go; replaced in tests. */
export interface WorkerMessageLog {
  warn(message: string, details?: unknown): void;
}

/**
 * Handles one message from the service worker: parses it, hands a push to
 * every listener, and acknowledges it on the port it came with, so the
 * worker knows not to fall back to a system notification. Anything it does
 * not recognise is logged as a warning naming what arrived: a silent drop is
 * what hid a mismatch between the two sides before.
 */
export function receiveWorkerMessage(
  data: unknown,
  ports: readonly MessagePort[],
  listeners: Iterable<(push: ForegroundPush) => void>,
  log: WorkerMessageLog = console,
): ForegroundPush | null {
  const type = data && typeof data === 'object' ? (data as { type?: unknown }).type : undefined;
  if (type !== PUSH_MESSAGE_TYPE) {
    log.warn(`[servexa push] unrecognised service worker message: ${JSON.stringify(type ?? null)}`, data);
    return null;
  }
  const push = parseForegroundPush(data);
  if (!push) {
    log.warn('[servexa push] unreadable push from the service worker', data);
    return null;
  }
  let handled = false;
  for (const listener of listeners) {
    handled = true;
    try {
      listener(push);
    } catch (error) {
      log.warn('[servexa push] a push listener failed', error);
    }
  }
  // No one on this page took it (signed out, say): leave it to the system notification
  if (handled && ports[0]) {
    ports[0].postMessage({ type: SERVEXA_MESSAGES.pushAck, notificationId: push.notificationId });
  }
  return push;
}

/**
 * Where tapping it goes: the same address the service worker opens for a
 * system notification, so the app marks it read the same way.
 */
export function notificationHref(push: Pick<ForegroundPush, 'url' | 'notificationId'>): string {
  const target = new URL(`/${push.url}`, 'https://servexa.invalid');
  if (push.notificationId !== null) {
    target.searchParams.set('notification', String(push.notificationId));
  }
  return `${target.pathname}${target.search}`;
}

function trimSlash(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

/**
 * Whether the user is already looking at what the push points to: the same
 * screen, with every filter the target names. Then a toast is only noise.
 */
export function isOnTarget(url: string, currentPath: string): boolean {
  const base = 'https://servexa.invalid';
  const target = new URL(`/${url.replace(/^\/+/, '')}`, base);
  const current = new URL(currentPath.startsWith('/') ? currentPath : `/${currentPath}`, base);
  if (trimSlash(target.pathname) !== trimSlash(current.pathname)) {
    return false;
  }
  for (const [key, value] of target.searchParams) {
    if (current.searchParams.get(key) !== value) {
      return false;
    }
  }
  return true;
}

/** The newest first, never more than the limit: the oldest makes room. */
export function stackToasts<T>(current: readonly T[], next: T, limit = 3): T[] {
  return [next, ...current].slice(0, limit);
}

export interface ToastClaimStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const CLAIM_KEY = 'servexa_toast_claims';
/**
 * Two pages receive the same push within moments of each other: a claim
 * only has to outlive that. Kept short so a record left from an earlier
 * session, or a notification of the same id in another company or for
 * another user on this browser, never silences a new toast.
 */
export const CLAIM_WINDOW_MS = 60_000;

/**
 * Records that this notification is being toasted, unless another page
 * claimed it within the last minute. Both apps share the origin, so the
 * same notification reaching the app and the portal still toasts once.
 */
export function claimToastIn(store: ToastClaimStore, notificationId: number, now: number = Date.now()): boolean {
  let claims: { id: number; at: number }[] = [];
  try {
    const parsed: unknown = JSON.parse(store.getItem(CLAIM_KEY) ?? '[]');
    if (Array.isArray(parsed)) {
      claims = parsed.filter(
        (claim): claim is { id: number; at: number } =>
          typeof claim === 'object' && claim !== null && typeof claim.id === 'number' && typeof claim.at === 'number',
      );
    }
  } catch {
    claims = [];
  }
  const recent = claims.filter((claim) => now - claim.at >= 0 && now - claim.at < CLAIM_WINDOW_MS);
  if (recent.some((claim) => claim.id === notificationId)) {
    return false;
  }
  try {
    store.setItem(CLAIM_KEY, JSON.stringify([...recent, { id: notificationId, at: now }]));
  } catch {
    // Storage full or blocked: toasting twice beats not toasting
  }
  return true;
}

/**
 * claimToastIn under a Web Lock where there is one, so two tabs reading at
 * the same moment cannot both win.
 */
export async function claimToast(notificationId: number | null): Promise<boolean> {
  if (notificationId === null || typeof window === 'undefined') {
    return true;
  }
  const claim = () => claimToastIn(window.localStorage, notificationId);
  try {
    if (navigator.locks) {
      return await navigator.locks.request('servexa-toast-claim', claim);
    }
  } catch {
    // Fall through to the unlocked claim
  }
  try {
    return claim();
  } catch {
    return true;
  }
}

/**
 * Turned on from the device's console with
 * localStorage.setItem('servexa_debug_push', '1'): logs each step a push
 * takes in the page, to diagnose against chrome://inspect.
 */
export function debugPush(step: string, details?: unknown): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage.getItem('servexa_debug_push') === '1') {
      console.info(`[servexa push] ${step}`, details ?? '');
    }
  } catch {
    // Storage blocked: no logging
  }
}

const listeners = new Set<(push: ForegroundPush) => void>();
let stopListening: (() => void) | null = null;

/**
 * Calls the listener for every push that reaches this page. One worker
 * listener serves them all, so a push is read, warned about and
 * acknowledged once however many screens are listening.
 */
export function onForegroundPush(listener: (push: ForegroundPush) => void): () => void {
  const container = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined;
  if (!container) {
    return () => undefined;
  }
  listeners.add(listener);
  if (!stopListening) {
    const handle = (event: MessageEvent) => {
      receiveWorkerMessage(event.data, event.ports, [...listeners]);
    };
    container.addEventListener('message', handle);
    // addEventListener alone does not start delivery; browsers start it when the page has loaded, this makes sure
    container.startMessages?.();
    stopListening = () => container.removeEventListener('message', handle);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && stopListening) {
      stopListening();
      stopListening = null;
    }
  };
}
