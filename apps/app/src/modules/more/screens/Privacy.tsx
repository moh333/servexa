import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  Button,
  Card,
  LanguageToggle,
  ThemeToggle,
} from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import { useLocale } from '@servexa/shared';
import '../more.css';

export function Privacy() {
  const { dir, t } = useLocale();
  const navigate = useNavigate();

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  return (
    <div className="more-screen">
      <header className="more-topbar">
        <div className="more-topbar__row">
          <div className="more-topbar__title-group">
            <Button
              variant="ghost"
              onClick={() => navigate('/more')}
              icon={<BackIcon size={16} strokeWidth={1.75} />}
            >
              {t.more.back}
            </Button>
          </div>
          <div className="more-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="more-topbar__row">
          <h1 className="more-topbar__title">{t.more.privacy}</h1>
        </div>
      </header>

      <main className="more-body">
        <Card className="more-prose">
          <h2 className="more-prose__heading">{t.more.privacyHeading}</h2>
          <p className="more-prose__body">{t.more.privacyBody}</p>
        </Card>
      </main>

      <AppNav active="more" />
    </div>
  );
}
