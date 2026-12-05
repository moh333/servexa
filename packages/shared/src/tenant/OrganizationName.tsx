import { useLocale } from '../context/LocaleContext';
import type { OrganizationState } from './organization';
import './tenant.css';

/**
 * The organization's name under the Servexa wordmark on its login screen;
 * a placeholder bar of the same height while it loads, nothing when there
 * is no subdomain or no name to show.
 */
export function OrganizationName({ state }: { state: OrganizationState }) {
  const { t } = useLocale();

  if (state.name) {
    return <p className="sx-org-name">{state.name}</p>;
  }
  if (state.status === 'loading') {
    return (
      <p className="sx-org-name sx-org-name--loading" role="status" aria-label={t.auth.organization.loading}>
        <span className="sx-org-name__bar" aria-hidden="true" />
      </p>
    );
  }
  return null;
}
