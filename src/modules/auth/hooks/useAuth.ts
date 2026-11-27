import {
  useAuthContext,
  type AuthContextValue,
} from '../../../shared/context/AuthContext';

export function useAuth(): AuthContextValue {
  return useAuthContext();
}
