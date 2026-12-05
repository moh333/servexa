import { useCallback, useEffect, useRef, useState } from 'react';
import { ToastStack, type ToastItem } from '../components/ui/ToastStack';
import { useLocale } from '../context/LocaleContext';
import { claimToast, debugPush, isOnTarget, notificationHref, stackToasts, type ForegroundPush } from './foregroundPush';
import { useForegroundPush } from './hooks';

const MAX_TOASTS = 3;

interface PushToast extends ToastItem {
  href: string;
}

export interface ForegroundNotificationsProps {
  /** Where the user is now: pathname and search. */
  currentPath: string;
  /** Opens a target inside the app (the router's navigate). */
  onNavigate: (href: string) => void;
  enabled?: boolean;
}

/**
 * What a push becomes while the app is open: a toast, unless the user is
 * already on the screen it points to (that screen refreshes itself through
 * useForegroundPush), and only on the one page the service worker picked.
 * Tapping goes to the same address a system notification opens.
 */
export function ForegroundNotifications({ currentPath, onNavigate, enabled = true }: ForegroundNotificationsProps) {
  const { t } = useLocale();
  const [toasts, setToasts] = useState<PushToast[]>([]);
  const path = useRef(currentPath);
  const sequence = useRef(0);

  useEffect(() => {
    path.current = currentPath;
  }, [currentPath]);

  useForegroundPush((push: ForegroundPush) => {
    const onTarget = isOnTarget(push.url, path.current);
    debugPush('toast: received', { push, currentPath: path.current, onTarget });
    if (!push.toast || onTarget) {
      debugPush(push.toast ? 'toast: skipped, already on the target' : 'toast: skipped, another page was picked to toast');
      return;
    }
    void claimToast(push.notificationId).then((claimed) => {
      debugPush('toast: claim', { notificationId: push.notificationId, claimed });
      if (!claimed) {
        return;
      }
      sequence.current += 1;
      const toast: PushToast = {
        id: `${push.notificationId ?? 'push'}-${sequence.current}`,
        title: push.title,
        body: push.body,
        href: notificationHref(push),
      };
      setToasts((previous) => {
        const next = stackToasts(previous, toast, MAX_TOASTS);
        debugPush('toast: stack', next);
        return next;
      });
    });
  }, enabled);

  const dismiss = useCallback((id: string) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const open = useCallback(
    (id: string) => {
      const toast = toasts.find((item) => item.id === id);
      dismiss(id);
      if (toast) {
        onNavigate(toast.href);
      }
    },
    [toasts, dismiss, onNavigate],
  );

  return (
    <ToastStack
      toasts={enabled ? toasts : []}
      onOpen={open}
      onDismiss={dismiss}
      label={t.notifications.toast.region}
      dismissLabel={t.notifications.toast.dismiss}
    />
  );
}
