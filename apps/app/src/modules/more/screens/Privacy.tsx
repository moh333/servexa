import {
  Card,
} from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import { useLocale } from '@servexa/shared';
import '../more.css';
import { AppHeader } from '../../../app/AppHeader';

export function Privacy() {
  const { t } = useLocale();


  return (
    <div className="more-screen">
      <AppHeader title={t.more.privacy} />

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
