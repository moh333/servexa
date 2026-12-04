import type { QueuedState } from '../modules/visits/lib/day';
import type { OutboxItem } from './outbox';

/** What each visit has waiting to be sent, for the day view. */
export function queuedByVisit(items: readonly Pick<OutboxItem, 'visitId' | 'kind' | 'state' | 'arrivedAt' | 'createdAt'>[]): Map<number, QueuedState> {
  const map = new Map<number, QueuedState>();
  for (const item of items) {
    const current = map.get(item.visitId) ?? {};
    // Only work still on its way counts as done; a refused arrival or report
    // puts the visit back where it was, with the reason shown on the visit
    if (item.state === 'pending') {
      current.waiting = true;
      if (item.kind === 'arrive') {
        current.arrivedAt = item.arrivedAt ?? item.createdAt;
      }
      if (item.kind === 'complete') {
        current.completed = true;
      }
    }
    map.set(item.visitId, current);
  }
  return map;
}

