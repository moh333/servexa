import { ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, useLocale, useRole } from '@servexa/shared';
import { firstPermittedPath } from './sections';
import './access.css';

/**
 * Shown, inside the shell, when a signed-in user opens something their role
 * does not allow. The session is untouched.
 */
export function AccessDenied() {
  const { t } = useLocale();
  const { can } = useRole();
  const navigate = useNavigate();

  return (
    <Card className="portal-access-state" role="alert">
      <ShieldAlert size={40} strokeWidth={1.5} aria-hidden="true" />
      <h1 className="portal-access-state__title">{t.portal.accessDenied.title}</h1>
      <p className="portal-access-state__body">{t.portal.accessDenied.body}</p>
      <Button
        type="button"
        variant="secondary"
        onClick={() => navigate(firstPermittedPath(can), { replace: true })}
      >
        {t.portal.accessDenied.goHome}
      </Button>
    </Card>
  );
}
