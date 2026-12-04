import { CloudOff } from 'lucide-react';
import { Button, Card, useAuthContext, useLocale } from '@servexa/shared';
import './access.css';

/**
 * The stored session could not be checked (server error, offline). It was
 * not rejected, so the token stays and the user can retry.
 */
export function SessionUnverified() {
  const { t } = useLocale();
  const { retrySessionCheck, logout } = useAuthContext();

  return (
    <div className="portal-access-page">
      <Card className="portal-access-state" role="alert">
        <CloudOff size={40} strokeWidth={1.5} aria-hidden="true" />
        <h1 className="portal-access-state__title">{t.portal.sessionUnverified.title}</h1>
        <p className="portal-access-state__body">{t.portal.sessionUnverified.body}</p>
        <div className="portal-access-state__actions">
          <Button type="button" variant="primary" onClick={retrySessionCheck}>
            {t.portal.sessionUnverified.retry}
          </Button>
          <Button type="button" variant="secondary" onClick={() => void logout()}>
            {t.portal.sessionUnverified.signInAgain}
          </Button>
        </div>
      </Card>
    </div>
  );
}
