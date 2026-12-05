import {
  Card,
  Logo,
} from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import { useLocale } from '@servexa/shared';
import { APP_VERSION } from '@servexa/shared';
import '../more.css';
import { AppHeader } from '../../../app/AppHeader';

export function About() {
  const { t } = useLocale();


  return (
    <div className="more-screen">
      <AppHeader title={t.more.about} />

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
