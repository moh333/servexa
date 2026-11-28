import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  loginRequest,
  logoutRequest,
  meRequest,
  type LoginCredentials,
  type User,
} from '../../modules/auth';
import {
  clearToken,
  getTenant,
  getToken,
  setTenant,
  setToken,
  subscribeAuthEvents,
} from '../lib/storage';

const MIN_SPLASH_DURATION_MS = 600;

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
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
        ? meRequest()
            .then((fetchedUser) => {
              if (active) {
                setUser(fetchedUser);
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
    async ({ tenant, email, password }: LoginCredentials) => {
      const cleanTenant = tenant.trim();
      setTenant(cleanTenant);

      const { token, user: loggedInUser } = await loginRequest({
        tenant: cleanTenant,
        email,
        password,
      });

      setToken(token);
      setUser(loggedInUser);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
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
