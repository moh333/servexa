import { useCallback } from 'react';
import { useAuthContext } from '../context/AuthContext';

export type StaffRole =
  | 'owner'
  | 'manager'
  | 'coordinator'
  | 'engineer'
  | string;

export type StaffAbility =
  | 'manage_users'
  | 'manage_settings'
  | 'manage_customers'
  | 'manage_contracts'
  | 'manage_devices'
  | 'manage_visits'
  | 'schedule_visits'
  | 'view_all_visits'
  | 'view_reports';

export function hasRoleAbility(
  role: string | null | undefined,
  ability: StaffAbility,
): boolean {
  if (!role) {
    return false;
  }

  switch (role) {
    case 'owner':
    case 'admin':
      return true;
    case 'manager':
      return ability !== 'manage_users' && ability !== 'manage_settings';
    case 'coordinator':
      return (
        ability === 'schedule_visits' ||
        ability === 'view_all_visits' ||
        ability === 'view_reports'
      );
    case 'engineer':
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
  const isAdmin =
    role === 'admin' || isOwner || isManager || isCoordinator;
  const isEngineer = role === 'engineer';
  const isViewer = role === 'viewer';

  const canAccessPortal =
    user?.can_access_portal !== undefined
      ? Boolean(user.can_access_portal)
      : role !== null && role !== 'engineer';

  const canAccessApp =
    user?.can_access_app !== undefined ? Boolean(user.can_access_app) : true;

  const can = useCallback(
    (ability: StaffAbility) => hasRoleAbility(role, ability),
    [role],
  );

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
