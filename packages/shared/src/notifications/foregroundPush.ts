/**
 * A push that reached an open page. The service worker (push-sw.js) is the
 * only place a push is judged: when a page of the app is visible it sends
 * the message to the open pages instead of showing a system notification,
 * and marks exactly one of them to toast. Both paths carry the same
 * payload, so the record and the target cannot drift.
 */
export const PUSH_MESSAGE_TYPE = 'servexa-push';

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

const CLAIM_KEY = 'servexa_toasted_notifications';
const CLAIM_MEMORY = 50;

/**
 * Records that this notification has been toasted, unless some page did it
 * already. Both apps share the origin, so the same notification reaching
 * the app and the portal still toasts once.
 */
export function claimToastIn(store: ToastClaimStore, notificationId: number): boolean {
  let seen: number[] = [];
  try {
    const parsed: unknown = JSON.parse(store.getItem(CLAIM_KEY) ?? '[]');
    seen = Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === 'number') : [];
  } catch {
    seen = [];
  }
  if (seen.includes(notificationId)) {
    return false;
  }
  try {
    store.setItem(CLAIM_KEY, JSON.stringify([...seen, notificationId].slice(-CLAIM_MEMORY)));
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

/** Calls the listener for every push that reaches this page. */
export function onForegroundPush(listener: (push: ForegroundPush) => void): () => void {
  const container = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined;
  if (!container) {
    return () => undefined;
  }
  const handle = (event: MessageEvent) => {
    const push = parseForegroundPush(event.data);
    if (push) {
      listener(push);
    }
  };
  container.addEventListener('message', handle);
  return () => container.removeEventListener('message', handle);
}
