import { useNavigate } from 'react-router-dom';
import { NotificationBell, usePushStatus, useUnreadCount } from '@servexa/shared';

/** The bell for screen headers: unread count, opens the list; slashed while notifications are off here. */
export function HeaderBell() {
  const navigate = useNavigate();
  const count = useUnreadCount();
  const { muted } = usePushStatus();

  return <NotificationBell count={count} muted={muted} onClick={() => navigate('/notifications')} />;
}
