import { useNavigate } from 'react-router-dom';
import { NotificationBell, useUnreadCount } from '@servexa/shared';

/** The bell for screen headers: unread count, opens the list. */
export function HeaderBell() {
  const navigate = useNavigate();
  const count = useUnreadCount();

  return <NotificationBell count={count} onClick={() => navigate('/notifications')} />;
}
