/**
 * Every message name Servexa sends between its service worker and its pages,
 * and between the parts of a page, in one place and one convention:
 * "servexa:<kebab-case>". The page imports these; push-sw.js gets the same
 * object written into it at build time (see vite/pushServiceWorker.ts), so the
 * two sides cannot drift into different names again.
 *
 * Kept free of imports and DOM types: the Vite plugin runs it under Node.
 */
export const SERVEXA_MESSAGES = {
  /** Worker → page: a push arrived while a page of the app was open. */
  push: 'servexa:push',
  /** Page → worker, on the port the push came with: the page has handled it. */
  pushAck: 'servexa:push-ack',
  /** Within a page: something changed the notifications; bells and lists refresh. */
  notificationsChanged: 'servexa:notifications-changed',
  /** Within a page: push was enabled, disabled or forgotten here; the push status is re-read. */
  pushStatusChanged: 'servexa:push-status-changed',
} as const;

/**
 * How long the worker waits for the page to acknowledge a push before it
 * shows a system notification anyway: a page that cannot read the message
 * must not swallow it.
 */
export const PUSH_ACK_TIMEOUT_MS = 400;

/** What push-sw.js is given in place of its __SERVEXA_WORKER__ placeholder. */
export const WORKER_CONSTANTS = {
  messages: SERVEXA_MESSAGES,
  ackTimeoutMs: PUSH_ACK_TIMEOUT_MS,
} as const;
