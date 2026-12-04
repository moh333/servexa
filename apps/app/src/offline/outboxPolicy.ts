/**
 * The outbox's rules, kept free of IndexedDB and the network so they can be
 * tested on their own: what a failed send means, and what may go next.
 */

export type OutboxKind = 'arrive' | 'photo' | 'complete';

/**
 * pending: waiting to be sent (or to be retried).
 * rejected: the server refused it; kept, with the reason, until the engineer
 * retries or (for a photo) removes it. Never dropped silently.
 */
export type OutboxState = 'pending' | 'rejected';

export interface QueuedWork {
  seq: number;
  visitId: number;
  kind: OutboxKind;
  state: OutboxState;
}

/**
 * What a failed send means for the item. No response (offline, timeout), a
 * server error, a rate limit or an expired session (signing in again sends
 * it) all mean try again later. Anything else is the server refusing it.
 */
export function failureOutcome(status: number | undefined): 'retry' | 'rejected' {
  if (status === undefined || status === 401 || status === 408 || status === 429 || status >= 500) {
    return 'retry';
  }
  return 'rejected';
}

/**
 * The next item to send, in the order the work was done. A visit's
 * completion waits for its arrival to be accepted, so the server sees them
 * in order; a refused item is skipped so it does not hold up the rest.
 * Photos never wait for, or hold up, the report.
 */
export function nextToSend<T extends QueuedWork>(items: readonly T[]): T | null {
  const ordered = [...items].sort((a, b) => a.seq - b.seq);
  for (const item of ordered) {
    if (item.state !== 'pending') {
      continue;
    }
    if (item.kind === 'complete') {
      const arrivalOutstanding = ordered.some(
        (other) => other.visitId === item.visitId && other.kind === 'arrive' && other.seq < item.seq,
      );
      if (arrivalOutstanding) {
        continue;
      }
    }
    return item;
  }
  return null;
}

/** A key the server uses to recognise a retry of the same request. */
export function newIdempotencyKey(kind: OutboxKind, visitId: number): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `${kind}-${visitId}-${random}`;
}
