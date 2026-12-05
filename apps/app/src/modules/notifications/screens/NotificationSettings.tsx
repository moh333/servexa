import { Card, PushSettings, useLocale } from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import '../../more/more.css';
import { AppHeader } from '../../../app/AppHeader';

export function NotificationSettings() {
  const { t } = useLocale();

  return (
    <div className="more-screen">
      <AppHeader title={t.notifications.settings.title} />

      <main className="more-body">
        <Card className="more-prose">
          <p className="more-prose__body">{t.notifications.settings.description}</p>
          <PushSettings />
        </Card>
      </main>

      <AppNav active="more" />
    </div>
  );
}
