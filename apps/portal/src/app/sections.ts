import type { StaffAbility } from '@servexa/shared';

/** Portal sections in navigation order, with the ability each needs. */
export const PORTAL_SECTIONS: ReadonlyArray<{ path: string; ability: StaffAbility }> = [
  { path: '/', ability: 'view_reports' },
  { path: '/customers', ability: 'manage_customers' },
  { path: '/contracts', ability: 'manage_contracts' },
  { path: '/devices', ability: 'manage_devices' },
  { path: '/visits', ability: 'view_all_visits' },
  { path: '/warranties', ability: 'view_reports' },
  { path: '/users', ability: 'manage_users' },
  { path: '/settings', ability: 'manage_settings' },
];

/** Where to send someone who opened a section they cannot see. */
export function firstPermittedPath(can: (ability: StaffAbility) => boolean): string {
  return PORTAL_SECTIONS.find((section) => can(section.ability))?.path ?? '/profile';
}
