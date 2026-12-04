import { useEffect, useMemo, useState } from 'react';
import { useAuthContext } from '@servexa/shared';
import { outboxOwnerFor, subscribeOutbox, type OutboxSnapshot } from './outbox';
import { queuedByVisit } from './queued';
import type { QueuedState } from '../modules/visits/lib/day';

/** tenant:userId of the signed-in user: whose cache, drafts and outbox to use. */
export function useOwner(): string | null {
  const { user } = useAuthContext();
  return user ? outboxOwnerFor(user.id) : null;
}

export function useOutbox(): OutboxSnapshot {
  const [state, setState] = useState<OutboxSnapshot>({
    items: [],
    progress: new Map(),
    sending: false,
    results: [],
  });
  useEffect(() => subscribeOutbox(setState), []);
  return state;
}

export function useQueuedByVisit(): { queued: Map<number, QueuedState>; snapshot: OutboxSnapshot } {
  const snapshot = useOutbox();
  const queued = useMemo(() => queuedByVisit(snapshot.items), [snapshot.items]);
  return { queued, snapshot };
}
