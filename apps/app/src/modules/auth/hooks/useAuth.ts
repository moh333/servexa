import {
  useAuthContext,
  type AuthContextValue,
} from '@servexa/shared';

export function useAuth(): AuthContextValue {
  return useAuthContext();
}
