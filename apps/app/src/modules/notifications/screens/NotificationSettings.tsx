import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button, Card, PushSettings, useLocale } from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import '../../more/more.css';

export function NotificationSettings() {
  const { dir, t } = useLocale();
  const navigate = useNavigate();
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  return (
    <div className="more-screen">
      <header className="more-topbar">
        <div className="more-topbar__row">
          <div className="more-topbar__title-group">
            <Button variant="ghost" onClick={() => navigate('/more')} icon={<BackIcon size={16} strokeWidth={1.75} />}>
              {t.more.back}
            </Button>
          </div>
        </div>
        <div className="more-topbar__row">
          <h1 className="more-topbar__title">{t.notifications.settings.title}</h1>
        </div>
      </header>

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
