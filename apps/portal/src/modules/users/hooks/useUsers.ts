import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import { listUsers } from '../api/users.api';
import type { StaffRoleValue, StaffUser } from '../types';

export interface UseUsersParams {
  role: StaffRoleValue | '';
  isActive: 'true' | 'false' | '';
  search: string;
  page: number;
}

export interface UseUsersResult {
  users: StaffUser[];
  currentPage: number;
  lastPage: number;
  total: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useUsers({
  role,
  isActive,
  search,
  page,
}: UseUsersParams): UseUsersResult {
  const { locale, t } = useLocale();
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    let active = true;

    listUsers({
      role,
      is_active: isActive,
      search,
      page,
    })
      .then((res) => {
        if (active) {
          setUsers(res.data);
          setCurrentPage(res.meta.current_page);
          setLastPage(res.meta.last_page);
          setTotal(res.meta.total);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.portal.users.loadFailed).message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    role,
    isActive,
    search,
    page,
    locale,
    refreshTick,
    t.portal.users.loadFailed,
  ]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    users,
    currentPage,
    lastPage,
    total,
    loading,
    error,
    refresh,
  };
}
