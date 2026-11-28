import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { listCustomers } from '../api/customers.api';
import type { Customer } from '../types';

export interface UseCustomersParams {
  search: string;
}

export interface UseCustomersResult {
  customers: Customer[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export function useCustomers({
  search,
}: UseCustomersParams): UseCustomersResult {
  const { locale, t } = useLocale();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [page, setPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    let active = true;

    listCustomers({
      search,
      page: 1,
    })
      .then((res) => {
        if (active) {
          setCustomers(res.data);
          setPage(res.meta.current_page);
          setLastPage(res.meta.last_page);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.customersLoadFailed).message);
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
  }, [search, locale, refreshTick, t.errors.customersLoadFailed]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || page >= lastPage) {
      return;
    }

    const nextPage = page + 1;
    setLoadingMore(true);

    listCustomers({
      search,
      page: nextPage,
    })
      .then((res) => {
        setCustomers((prev) => {
          const existingIds = new Set(prev.map((c) => c.id));
          const appended = res.data.filter((c) => !existingIds.has(c.id));
          return [...prev, ...appended];
        });
        setPage(res.meta.current_page);
        setLastPage(res.meta.last_page);
      })
      .catch((err: unknown) => {
        setError(apiError(err, t.errors.customersLoadFailed).message);
      })
      .finally(() => {
        setLoadingMore(false);
      });
  }, [loading, loadingMore, page, lastPage, search, t.errors.customersLoadFailed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    customers,
    loading,
    loadingMore,
    error,
    hasMore: page < lastPage,
    loadMore,
    refresh,
  };
}
