import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import {
  NotificationBell,
  NotificationList,
  useLocale,
  useNotificationFeed,
  usePushStatus,
  useUnreadCount,
  type AppNotification,
} from '@servexa/shared';
import '../notifications.css';

/**
 * The topbar bell. Opens a panel with the latest notifications; choosing
 * one marks it read and goes to the visit, contract or import.
 */
export function NotificationsMenu() {
  const { t } = useLocale();
  const navigate = useNavigate();
  const count = useUnreadCount();
  const { muted } = usePushStatus();
  const [open, setOpen] = useState<boolean>(false);
  const feed = useNotificationFeed(open);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && event.target instanceof Node && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleNavigate = (notification: AppNotification) => {
    setOpen(false);
    navigate(notification.url && notification.url !== 'notifications' ? `/${notification.url}` : '/notifications');
  };

  return (
    <div ref={containerRef} className="portal-notif">
      <NotificationBell count={count} muted={muted} onClick={() => setOpen((previous) => !previous)} expanded={open} />
      {open ? (
        <div className="portal-notif__panel" role="dialog" aria-label={t.notifications.title}>
          <div className="portal-notif__head">
            <h2 className="portal-notif__title">{t.notifications.title}</h2>
            {count > 0 ? (
              <button
                type="button"
                className="portal-notif__action"
                onClick={() => void feed.markAllRead().catch(feed.reload)}
              >
                <CheckCheck size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{t.notifications.markAllRead}</span>
              </button>
            ) : null}
          </div>
          <div className="portal-notif__body">
            <NotificationList feed={feed} onNavigate={handleNavigate} />
          </div>
          <button
            type="button"
            className="portal-notif__footer"
            onClick={() => {
              setOpen(false);
              navigate('/notifications');
            }}
          >
            {t.notifications.viewAll}
          </button>
        </div>
      ) : null}
    </div>
  );
}
