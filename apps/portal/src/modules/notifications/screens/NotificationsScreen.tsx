import { useNavigate } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { Button, Card, NotificationList, useLocale, useNotificationFeed, type AppNotification } from '@servexa/shared';
import '../notifications.css';

export function NotificationsScreen() {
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
    <div className="portal-page-narrow">
      <header className="portal-page-header">
        <div>
          <h1 className="portal-page-header__title">{t.notifications.title}</h1>
        </div>
        {hasUnread ? (
          <Button
            variant="secondary"
            icon={<CheckCheck size={16} strokeWidth={1.75} />}
            onClick={() => void feed.markAllRead().catch(feed.reload)}
          >
            {t.notifications.markAllRead}
          </Button>
        ) : null}
      </header>
      <Card className="portal-notif-page">
        <NotificationList feed={feed} onNavigate={handleNavigate} />
      </Card>
    </div>
  );
}
