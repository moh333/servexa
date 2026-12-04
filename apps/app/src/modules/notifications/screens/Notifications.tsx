import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCheck } from 'lucide-react';
import { NotificationList, useLocale, useNotificationFeed, type AppNotification } from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import '../../visits/visits.css';
import '../notifications.css';

export function Notifications() {
  const { dir, t } = useLocale();
  const navigate = useNavigate();
  const feed = useNotificationFeed();
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const hasUnread = feed.items.some((item) => !item.read_at);

  const handleNavigate = (notification: AppNotification) => {
    if (notification.url && notification.url !== 'notifications') {
      navigate(`/${notification.url}`);
    }
  };

  return (
    <div className="field-screen">
      <header className="field-topbar">
        <button type="button" className="field-icon-button" onClick={() => navigate(-1)} aria-label={t.more.back}>
          <BackIcon size={20} strokeWidth={1.75} />
        </button>
        <div className="field-topbar__text">
          <h1 className="field-topbar__title">{t.notifications.title}</h1>
        </div>
        {hasUnread ? (
          <button
            type="button"
            className="field-icon-button"
            onClick={() => void feed.markAllRead().catch(feed.reload)}
            aria-label={t.notifications.markAllRead}
            title={t.notifications.markAllRead}
          >
            <CheckCheck size={20} strokeWidth={1.75} />
          </button>
        ) : null}
      </header>

      <main className="field-body">
        <div className="app-notif-card">
          <NotificationList feed={feed} onNavigate={handleNavigate} />
        </div>
      </main>

      <AppNav active={null} />
    </div>
  );
}
