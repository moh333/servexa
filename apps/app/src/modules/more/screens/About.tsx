import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  Button,
  Card,
  LanguageToggle,
  Logo,
  ThemeToggle,
} from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import { useLocale } from '@servexa/shared';
import { APP_VERSION } from '@servexa/shared';
import '../more.css';

export function About() {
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
          <h1 className="more-topbar__title">{t.more.about}</h1>
        </div>
      </header>

      <main className="more-body">
        <Card>
          <div className="profile-header">
            <Logo height={44} loading="lazy" />
          </div>

          <div className="profile-fields">
            <div className="profile-field-row">
              <span className="profile-field-row__label">
                {t.more.aboutAppNameLabel}
              </span>
              <span className="profile-field-row__value profile-field-row__value--ltr">
                {t.brand.name}
              </span>
            </div>

            <div className="profile-field-row">
              <span className="profile-field-row__label">
                {t.more.version}
              </span>
              <span className="profile-field-row__value profile-field-row__value--ltr">
                {APP_VERSION}
              </span>
            </div>
          </div>

          <div
            className="more-prose"
            style={{ marginBlockStart: 'var(--space-4)' }}
          >
            <p className="more-prose__body">{t.more.aboutDescription}</p>
            <p className="more-prose__body">
              <strong>{t.more.aboutContactLabel}:</strong>{' '}
              {t.more.aboutContactValue}
            </p>
          </div>
        </Card>
      </main>

      <AppNav active="more" />
    </div>
  );
}
