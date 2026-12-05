import { ExternalLink, SearchX } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { Card } from '../components/ui/Card';
import './tenant.css';

export const SERVEXA_HOME_URL = 'https://servexa.site';

/**
 * Shown instead of the login form on a subdomain with no active
 * organization behind it: wildcard DNS serves the apps on any name, and a
 * form there could only fail. The same words for an unknown and an
 * inactive organization.
 */
export function TenantNotFound() {
  const { t } = useLocale();

  return (
    <Card>
      <div className="sx-tenant-missing" role="alert">
        <span className="sx-tenant-missing__icon" aria-hidden="true">
          <SearchX size={28} strokeWidth={1.75} />
        </span>
        <h1 className="sx-tenant-missing__title">{t.auth.organization.notFoundTitle}</h1>
        <p className="sx-tenant-missing__body">{t.auth.organization.notFoundBody}</p>
        <a className="sx-tenant-missing__link" href={SERVEXA_HOME_URL}>
          <span>{t.auth.organization.notFoundLink}</span>
          <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
        </a>
      </div>
    </Card>
  );
}
