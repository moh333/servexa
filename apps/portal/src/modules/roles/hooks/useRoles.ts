import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import { listRoles } from '../api/roles.api';
import type { Role } from '../types';

export interface UseRolesResult {
  roles: Role[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

/** The tenant's roles, names in the current locale. */
export function useRoles(): UseRolesResult {
  const { locale, t } = useLocale();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState<number>(0);
  const key = `${locale}|${tick}`;

  useEffect(() => {
    let active = true;
    listRoles()
      .then((next) => {
        if (active) {
          setRoles(next);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.portal.roles.loadFailed).message);
        }
      })
      .finally(() => {
        if (active) {
          setLoadedKey(key);
        }
      });
    return () => {
      active = false;
    };
  }, [key, t.portal.roles.loadFailed]);

  const refresh = useCallback(() => setTick((value) => value + 1), []);

  return { roles, loading: loadedKey !== key, error, refresh };
}
