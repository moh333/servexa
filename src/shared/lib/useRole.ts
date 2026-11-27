import { useAuthContext } from '../context/AuthContext';

export interface UseRoleResult {
  role: string | null;
  isAdmin: boolean;
  isEngineer: boolean;
  isViewer: boolean;
}

export function useRole(): UseRoleResult {
  const { user } = useAuthContext();
  const role = user?.role ?? null;

  return {
    role,
    isAdmin: role === 'admin',
    isEngineer: role === 'engineer',
    isViewer: role === 'viewer',
  };
}
