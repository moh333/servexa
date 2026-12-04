import { useCallback } from 'react';
import { useAuthContext } from '../context/AuthContext';

export type StaffRole =
  | 'owner'
  | 'manager'
  | 'coordinator'
  | 'engineer'
  | string;

/** Mirrors the API's Ability enum. Roles are data; abilities are fixed. */
export type StaffAbility =
  | 'view_customers'
  | 'manage_customers'
  | 'delete_customers'
  | 'view_contracts'
  | 'manage_contracts'
  | 'delete_contracts'
  | 'view_devices'
  | 'manage_devices'
  | 'delete_devices'
  | 'perform_visits'
  | 'view_all_visits'
  | 'schedule_visits'
  | 'manage_visits'
  | 'manage_users'
  | 'manage_settings'
  | 'view_reports';

/**
 * Only for an API too old to send the user's abilities: what the four
 * system roles held before roles became data.
 */
export function hasRoleAbility(
  role: string | null | undefined,
  ability: StaffAbility,
): boolean {
  switch (role) {
    case 'owner':
    case 'admin':
      return true;
    case 'manager':
      return (
        ability !== 'manage_users' &&
        ability !== 'manage_settings' &&
        ability !== 'perform_visits'
      );
    case 'coordinator':
      return (
        ability === 'view_customers' ||
        ability === 'view_contracts' ||
        ability === 'view_devices' ||
        ability === 'schedule_visits' ||
        ability === 'view_all_visits' ||
        ability === 'view_reports'
      );
    case 'engineer':
      return (
        ability === 'view_customers' ||
        ability === 'view_contracts' ||
        ability === 'view_devices' ||
        ability === 'perform_visits'
      );
    default:
      return false;
  }
}

export interface UseRoleResult {
  role: string | null;
  isOwner: boolean;
  isManager: boolean;
  isCoordinator: boolean;
  isAdmin: boolean;
  isEngineer: boolean;
  isViewer: boolean;
  canAccessPortal: boolean;
  canAccessApp: boolean;
  can: (ability: StaffAbility) => boolean;
}

export function useRole(): UseRoleResult {
  const { user } = useAuthContext();
  const role = user?.role ?? null;

  const isOwner = role === 'owner';
  const isManager = role === 'manager';
  const isCoordinator = role === 'coordinator';
  const abilities = user?.abilities;

  const can = useCallback(
    (ability: StaffAbility) =>
      abilities !== undefined
        ? abilities.includes(ability)
        : hasRoleAbility(role, ability),
    [abilities, role],
  );

  // Sees and assigns everyone's visits; a custom role qualifies by its abilities
  const isAdmin = can('view_all_visits');
  const isEngineer = role === 'engineer';
  const isViewer = role === 'viewer';

  const canAccessPortal =
    user?.can_access_portal !== undefined
      ? Boolean(user.can_access_portal)
      : role !== null && role !== 'engineer';

  const canAccessApp =
    user?.can_access_app !== undefined ? Boolean(user.can_access_app) : true;

  return {
    role,
    isOwner,
    isManager,
    isCoordinator,
    isAdmin,
    isEngineer,
    isViewer,
    canAccessPortal,
    canAccessApp,
    can,
  };
}
