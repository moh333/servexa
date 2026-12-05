/** Users and roles: one job (who can do what), one page. */
export type TeamTab = 'users' | 'roles';

export const TEAM_PATH = '/settings/team';

/** The tab the address names; anything else is the users tab. */
export function teamTabFrom(params: URLSearchParams): TeamTab {
  return params.get('tab') === 'roles' ? 'roles' : 'users';
}

/** An address on the team page, e.g. the users tab filtered to one role. */
export function teamHref(tab: TeamTab, extra: Record<string, string | number> = {}): string {
  const params = new URLSearchParams({ tab });
  for (const [key, value] of Object.entries(extra)) {
    if (key !== 'tab') {
      params.set(key, String(value));
    }
  }
  return `${TEAM_PATH}?${params.toString()}`;
}

/**
 * Where an old address (/users, /settings/users, /settings/roles) now goes:
 * the right tab, with any filter it carried (/users?role_id=3).
 */
export function legacyTeamRedirect(tab: TeamTab, search: string): string {
  return teamHref(tab, Object.fromEntries(new URLSearchParams(search)));
}

/** Switching tabs keeps the rest of the address, so the users tab's role filter survives a visit to roles. */
export function withTab(params: URLSearchParams, tab: TeamTab): URLSearchParams {
  const next = new URLSearchParams(params);
  next.set('tab', tab);
  return next;
}
