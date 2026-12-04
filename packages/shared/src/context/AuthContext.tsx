import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import axios from 'axios';
import { client, type ApiErrorBody, type ApiMeta } from '../lib/client';
import { authEffectOf } from '../lib/authPolicy';
import {
  clearToken,
  getTenant,
  getToken,
  setTenant,
  setToken,
  subscribeAuthEvents,
} from '../lib/storage';

const MIN_SPLASH_DURATION_MS = 600;

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  /** The role's key: a system role (owner, engineer…) or a custom one. */
  role: string;
  role_id?: number;
  role_label: string;
  /** What this user's role may do, read fresh from the API on each /me. */
  abilities?: string[];
  phone: string | null;
  employee_code?: string | null;
  specialization?: string | null;
  hired_at?: string | null;
  is_active: boolean;
  password_changed_at?: string | null;
  can_access_portal?: boolean;
  can_access_app?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AuthLoginCredentials {
  tenant: string;
  email: string;
  password: string;
}

interface AuthLoginResponse {
  data: {
    token: string;
    user: AuthUser;
  };
  meta?: ApiMeta;
}

interface AuthMeResponse {
  data: AuthUser;
  meta?: ApiMeta;
}

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (credentials: AuthLoginCredentials) => Promise<AuthUser>;
  logout: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
  /**
   * The stored session could not be checked (server error, offline). The
   * token is kept: the user is not signed out, only not known yet.
   */
  sessionCheckFailed: boolean;
  retrySessionCheck: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [sessionCheckFailed, setSessionCheckFailed] = useState<boolean>(false);
  const [sessionCheckTick, setSessionCheckTick] = useState<number>(0);

  useEffect(() => {
    const unsubscribe = subscribeAuthEvents((event) => {
      if (event === 'unauthorized' || event === 'bad_tenant') {
        setUser(null);
        setSessionCheckFailed(false);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    const token = getToken();
    const tenant = getTenant();
    let active = true;

    const minSplashDelay = new Promise<void>((resolve) => {
      window.setTimeout(resolve, MIN_SPLASH_DURATION_MS);
    });

    if (token && !tenant) {
      clearToken();
    }

    const authCheckPromise =
      token && tenant
        ? client
            .get<AuthMeResponse>('/me')
            .then((response) => {
              if (active) {
                setUser(response.data.data);
                setSessionCheckFailed(false);
              }
            })
            .catch((err: unknown) => {
              if (!active) {
                return;
              }
              setUser(null);
              // Only a 401 or a tenant failure ends the session; anything else may pass
              const response = axios.isAxiosError<ApiErrorBody>(err)
                ? err.response
                : undefined;
              setSessionCheckFailed(
                authEffectOf(response?.status, response?.data?.code) === 'none',
              );
            })
        : Promise.resolve();

    void Promise.all([authCheckPromise, minSplashDelay]).finally(() => {
      if (active) {
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [sessionCheckTick]);

  const retrySessionCheck = useCallback(() => {
    setLoading(true);
    setSessionCheckTick((tick) => tick + 1);
  }, []);

  const login = useCallback(
    async ({
      tenant,
      email,
      password,
    }: AuthLoginCredentials): Promise<AuthUser> => {
      const cleanTenant = tenant.trim();
      setTenant(cleanTenant);

      const response = await client.post<AuthLoginResponse>(
        '/login',
        {
          email: email.trim(),
          password,
        },
        {
          headers: {
            'X-Tenant': cleanTenant,
          },
        },
      );

      const { token, user: loggedInUser } = response.data.data;

      setToken(token);
      setUser(loggedInUser);
      setSessionCheckFailed(false);
      return loggedInUser;
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await client.post('/logout');
    } catch {
      // Ignore network/token errors during logout and clear local session
    } finally {
      clearToken();
      setUser(null);
      setSessionCheckFailed(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login,
      logout,
      setUser,
      sessionCheckFailed,
      retrySessionCheck,
    }),
    [user, loading, login, logout, sessionCheckFailed, retrySessionCheck],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
