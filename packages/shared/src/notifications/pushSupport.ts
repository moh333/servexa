/**
 * Whether this browser can receive web push, decided without side effects.
 * Pure on its inputs so it can be tested outside a browser.
 */
export type PushSupport =
  | 'supported'
  /** iOS/iPadOS Safari in a tab: push only works from the Home Screen app. */
  | 'ios_needs_install'
  /** iOS before 16.4 has no web push at all. */
  | 'ios_too_old'
  /** Plain http, or a browser without the APIs. */
  | 'unsupported';

export interface PushEnvironment {
  userAgent: string;
  /** navigator.maxTouchPoints, to tell an iPad that claims to be a Mac. */
  maxTouchPoints: number;
  standalone: boolean;
  secureContext: boolean;
  hasServiceWorker: boolean;
  hasPushManager: boolean;
  hasNotification: boolean;
}

export function iosVersion(env: Pick<PushEnvironment, 'userAgent' | 'maxTouchPoints'>): number[] | null {
  const ua = env.userAgent;
  const isIDevice = /iPhone|iPad|iPod/.test(ua);
  // iPadOS 13+ reports itself as a Mac; touch points give it away
  const isIpadAsMac = /Macintosh/.test(ua) && env.maxTouchPoints > 1;
  if (!isIDevice && !isIpadAsMac) {
    return null;
  }
  const match = ua.match(/OS (\d+)[_.](\d+)/) ?? ua.match(/Version\/(\d+)\.(\d+)/);
  return match ? [Number(match[1]), Number(match[2])] : [0, 0];
}

export function detectPushSupport(env: PushEnvironment): PushSupport {
  const ios = iosVersion(env);
  if (ios) {
    const [major, minor] = ios;
    if (major < 16 || (major === 16 && minor < 4)) {
      return 'ios_too_old';
    }
    if (!env.standalone) {
      return 'ios_needs_install';
    }
  }
  if (!env.secureContext || !env.hasServiceWorker || !env.hasPushManager || !env.hasNotification) {
    return 'unsupported';
  }
  return 'supported';
}

export function platformOf(env: Pick<PushEnvironment, 'userAgent' | 'maxTouchPoints'>): 'android' | 'ios' | 'desktop' {
  if (iosVersion(env)) {
    return 'ios';
  }
  return /Android/i.test(env.userAgent) ? 'android' : 'desktop';
}

/**
 * Whether to offer the engineer the soft prompt now: once, after they have
 * completed a visit, only where push can work and the browser has not been
 * asked yet. A browser prompt shown before the user understands the app is
 * one that gets denied for good.
 */
export function shouldOfferPushPrompt(input: {
  support: PushSupport;
  permission: NotificationPermission | 'unavailable';
  serverEnabled: boolean;
  alreadyOffered: boolean;
}): boolean {
  return input.support === 'supported'
    && input.permission === 'default'
    && input.serverEnabled
    && !input.alreadyOffered;
}
