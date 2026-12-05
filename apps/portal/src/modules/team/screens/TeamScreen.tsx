import { useState } from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { PageHeader, useLocale } from '@servexa/shared';
import { RolesScreen } from '../../roles';
import { UsersList } from '../../users';
import { legacyTeamRedirect, teamTabFrom, withTab, type TeamTab } from '../teamTabs';
import '../team.css';

const TABS: readonly TeamTab[] = ['users', 'roles'];

/**
 * /settings/team: users and roles together, since deciding who can do what
 * is one job. The tab is in the address (links and the back button work).
 * A tab is mounted the first time it is opened and then kept, hidden, so its
 * filters, page and sort survive switching away and back.
 */
export function TeamScreen() {
  const { t } = useLocale();
  const tt = t.portal.team;
  const [params, setParams] = useSearchParams();
  const tab = teamTabFrom(params);

  const [opened, setOpened] = useState<ReadonlySet<TeamTab>>(() => new Set([tab]));
  if (!opened.has(tab)) {
    setOpened(new Set([...opened, tab]));
  }

  const labels: Record<TeamTab, string> = { users: tt.tabs.users, roles: tt.tabs.roles };

  return (
    <div className="portal-team-screen">
      <PageHeader title={tt.title} subtitle={tt.subtitle} />

      <div className="portal-team-tabs" role="tablist" aria-label={tt.title}>
        {TABS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`team-tab-${key}`}
            aria-controls={`team-panel-${key}`}
            aria-selected={tab === key}
            tabIndex={tab === key ? 0 : -1}
            className={`portal-team-tabs__tab${tab === key ? ' portal-team-tabs__tab--active' : ''}`}
            // A new history entry, so back returns to the other tab
            onClick={() => setParams(withTab(params, key))}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                const next = TABS[(TABS.indexOf(key) + 1) % TABS.length];
                setParams(withTab(params, next));
                document.getElementById(`team-tab-${next}`)?.focus();
              }
            }}
          >
            {labels[key]}
          </button>
        ))}
      </div>

      {TABS.map((key) => (
        <section
          key={key}
          id={`team-panel-${key}`}
          role="tabpanel"
          aria-labelledby={`team-tab-${key}`}
          hidden={tab !== key}
          className="portal-team-panel"
        >
          {opened.has(key) ? (key === 'users' ? <UsersList /> : <RolesScreen />) : null}
        </section>
      ))}
    </div>
  );
}

/** An old address, kept working: to the team page on the right tab. */
export function TeamRedirect({ tab }: { tab: TeamTab }) {
  const { search } = useLocation();
  return <Navigate to={legacyTeamRedirect(tab, search)} replace />;
}
