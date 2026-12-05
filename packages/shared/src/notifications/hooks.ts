import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuthContext } from '../context/AuthContext';
import {
  deleteNotification,
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from './api';
import { debugPush, onForegroundPush, type ForegroundPush } from './foregroundPush';
import { SERVEXA_MESSAGES } from './workerMessages';

const CHANGED_EVENT = SERVEXA_MESSAGES.notificationsChanged;
const POLL_MS = 60_000;

/** Tells every bell and list on the page to refresh. */
export function notifyNotificationsChanged(): void {
  window.dispatchEvent(new Event(CHANGED_EVENT));
}

/**
 * Calls the listener for every push that reaches this page while it is
 * open: screens use it to refresh what they show. The latest listener is
 * always the one called, without resubscribing.
 */
export function useForegroundPush(listener: (push: ForegroundPush) => void, enabled = true): void {
  const latest = useRef(listener);
  useEffect(() => {
    latest.current = listener;
  });
  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    return onForegroundPush((push) => latest.current(push));
  }, [enabled]);
}

/**
 * Refreshes on the events that mean something may have changed: our own
 * changes, a push arriving (the service worker posts it), the tab coming
 * back, the network returning, and a slow poll while visible.
 */
function useRefreshSignals(refresh: () => void, enabled: boolean, onPush?: (push: ForegroundPush) => void): void {
  useForegroundPush((push) => {
    onPush?.(push);
    refresh();
  }, enabled);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    };
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        refresh();
      }
    }, POLL_MS);

    window.addEventListener(CHANGED_EVENT, refresh);
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener(CHANGED_EVENT, refresh);
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh, enabled]);
}

export function useUnreadCount(): number {
  const { user } = useAuthContext();
  const [count, setCount] = useState<number>(0);
  const signedIn = Boolean(user);

  const refresh = useCallback(() => {
    fetchUnreadCount()
      .then(setCount)
      .catch(() => {
        // Offline or a hiccup: keep the last count
      });
  }, []);

  useEffect(() => {
    if (signedIn) {
      refresh();
    }
  }, [signedIn, refresh]);

  // The bell moves the moment a push lands; the refresh that follows confirms it
  const bump = useCallback((push: ForegroundPush) => {
    debugPush('bell: bump', { by: push.count, type: push.type, notificationId: push.notificationId });
    setCount((previous) => previous + push.count);
  }, []);
  useRefreshSignals(refresh, signedIn, bump);

  return signedIn ? count : 0;
}

export interface NotificationFeed {
  items: AppNotification[];
  loading: boolean;
  loadingMore: boolean;
  error: boolean;
  hasMore: boolean;
  reload: () => void;
  loadMore: () => void;
  /** Marks it read (optimistically) and returns it, for navigation. */
  open: (notification: AppNotification) => void;
  markAllRead: () => Promise<void>;
  remove: (id: number) => Promise<void>;
}

export function useNotificationFeed(active = true): NotificationFeed {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [page, setPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const requestId = useRef<number>(0);

  const reload = useCallback(() => {
    const current = ++requestId.current;
    fetchNotifications(1)
      .then((result) => {
        if (current !== requestId.current) {
          return;
        }
        setError(false);
        setItems(result.data);
        setPage(1);
        setLastPage(result.meta.last_page);
      })
      .catch(() => {
        if (current === requestId.current) {
          setError(true);
        }
      })
      .finally(() => {
        if (current === requestId.current) {
          setLoading(false);
        }
      });
  }, []);

  useEffect(() => {
    if (active) {
      reload();
    }
  }, [active, reload]);

  useRefreshSignals(reload, active);

  const loadMore = useCallback(() => {
    if (loadingMore || page >= lastPage) {
      return;
    }
    setLoadingMore(true);
    fetchNotifications(page + 1)
      .then((result) => {
        setItems((previous) => {
          const known = new Set(previous.map((item) => item.id));
          return [...previous, ...result.data.filter((item) => !known.has(item.id))];
        });
        setPage(result.meta.current_page);
        setLastPage(result.meta.last_page);
      })
      .catch(() => setError(true))
      .finally(() => setLoadingMore(false));
  }, [loadingMore, page, lastPage]);

  const open = useCallback((notification: AppNotification) => {
    if (notification.read_at) {
      return;
    }
    const readAt = new Date().toISOString();
    setItems((previous) => previous.map((item) => (item.id === notification.id ? { ...item, read_at: readAt } : item)));
    markNotificationRead(notification.id)
      .then(() => window.dispatchEvent(new Event(CHANGED_EVENT)))
      .catch(() => undefined);
  }, []);

  const markAllRead = useCallback(async () => {
    const readAt = new Date().toISOString();
    setItems((previous) => previous.map((item) => (item.read_at ? item : { ...item, read_at: readAt })));
    await markAllNotificationsRead();
    notifyNotificationsChanged();
  }, []);

  const remove = useCallback(async (id: number) => {
    setItems((previous) => previous.filter((item) => item.id !== id));
    await deleteNotification(id);
    notifyNotificationsChanged();
  }, []);

  return {
    items,
    loading,
    loadingMore,
    error,
    hasMore: page < lastPage,
    reload,
    loadMore,
    open,
    markAllRead,
    remove,
  };
}
