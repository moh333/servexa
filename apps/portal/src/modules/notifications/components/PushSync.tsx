import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ForegroundNotifications,
  markNotificationRead,
  notifyNotificationsChanged,
  syncPush,
  useAuthContext,
} from '@servexa/shared';

/**
 * Keeps this browser's push registration current, and marks a notification
 * read when the portal was opened by tapping it, and shows pushes that
 * arrive while it is open.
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

  // A push while the app is open becomes a toast; tapping it lands here with ?notification=, like a system notification
  return (
    <ForegroundNotifications
      currentPath={`${location.pathname}${location.search}`}
      onNavigate={navigate}
      enabled={userId !== null}
    />
  );
}
