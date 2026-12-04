import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { markNotificationRead, notifyNotificationsChanged, syncPush, useAuthContext } from '@servexa/shared';

/**
 * Keeps this browser's push registration current, and marks a notification
 * read when the portal was opened by tapping it.
 */
export function PushSync() {
  const { user } = useAuthContext();
  const location = useLocation();
  const navigate = useNavigate();
  const userId = user?.id ?? null;

  useEffect(() => {
    if (userId !== null) {
      void syncPush();
    }
  }, [userId]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const notificationId = Number(params.get('notification'));
    if (!userId || !notificationId) {
      return;
    }
    params.delete('notification');
    const search = params.toString();
    navigate({ pathname: location.pathname, search: search ? `?${search}` : '' }, { replace: true });
    markNotificationRead(notificationId).then(notifyNotificationsChanged).catch(() => undefined);
  }, [location.pathname, location.search, navigate, userId]);

  return null;
}
