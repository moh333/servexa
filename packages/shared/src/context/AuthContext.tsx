import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { client, type ApiMeta } from '../lib/client';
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
  role: string;
  role_label: string;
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
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = subscribeAuthEvents((event) => {
      if (event === 'unauthorized' || event === 'bad_tenant') {
        setUser(null);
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
              }
            })
            .catch(() => {
              if (active) {
                setUser(null);
              }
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
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login,
      logout,
      setUser,
    }),
    [user, loading, login, logout],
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
