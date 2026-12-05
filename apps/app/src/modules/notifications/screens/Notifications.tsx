import { useNavigate } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { Button, NotificationList, useLocale, useNotificationFeed, type AppNotification } from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import '../../visits/visits.css';
import '../notifications.css';
import { AppHeader } from '../../../app/AppHeader';

export function Notifications() {
  const { t } = useLocale();
  const navigate = useNavigate();
  const feed = useNotificationFeed();
  const hasUnread = feed.items.some((item) => !item.read_at);

  const handleNavigate = (notification: AppNotification) => {
    if (notification.url && notification.url !== 'notifications') {
      navigate(`/${notification.url}`);
    }
  };

  return (
    <div className="field-screen">
      <AppHeader title={t.notifications.title} />

      <main className="field-body">
        {hasUnread ? (
          <div className="field-intro field-intro--end">
            <Button
              variant="ghost"
              onClick={() => void feed.markAllRead().catch(feed.reload)}
              icon={<CheckCheck size={16} strokeWidth={1.75} />}
            >
              {t.notifications.markAllRead}
            </Button>
          </div>
        ) : null}

        <div className="app-notif-card">
          <NotificationList feed={feed} onNavigate={handleNavigate} />
        </div>
      </main>

      <AppNav active={null} />
    </div>
  );
}
