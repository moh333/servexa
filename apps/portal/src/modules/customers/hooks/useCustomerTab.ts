import { useEffect, useState } from 'react';
import type { PaginatedTabResponse } from '../types';

interface TabResult<T> {
  page: number;
  items: T[];
  currentPage: number;
  lastPage: number;
  total: number;
}

export interface UseCustomerTabResult<T> {
  initialized: boolean;
  loading: boolean;
  error: string | null;
  items: T[];
  currentPage: number;
  lastPage: number;
  total: number;
  setPage: (page: number) => void;
}

/**
 * Loads one paginated customer tab. Nothing is fetched until `enabled` turns
 * true (first open), and each tab owns its own request so opening one never
 * refetches another. Loading is derived from which page has resolved, so no
 * state is set synchronously inside the effect.
 */
export function useCustomerTab<T>(
  enabled: boolean,
  fetchPage: (page: number) => Promise<PaginatedTabResponse<T>>,
  errorFallback: (err: unknown) => string,
): UseCustomerTabResult<T> {
  const [page, setPage] = useState<number>(1);
  const [result, setResult] = useState<TabResult<T> | null>(null);
  const [failure, setFailure] = useState<{
    page: number;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;

    fetchPage(page)
      .then((res) => {
        if (active) {
          setResult({
            page,
            items: res.data,
            currentPage: res.meta.current_page,
            lastPage: res.meta.last_page,
            total: res.meta.total,
          });
          setFailure(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setFailure({ page, message: errorFallback(err) });
        }
      });

    return () => {
      active = false;
    };
    // fetchPage/errorFallback are intentionally inline closures
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, page]);

  const settled = result?.page === page || failure?.page === page;

  return {
    initialized: result !== null || failure !== null,
    loading: enabled && !settled,
    error: failure?.page === page ? failure.message : null,
    items: result?.items ?? [],
    currentPage: result?.currentPage ?? 1,
    lastPage: result?.lastPage ?? 1,
    total: result?.total ?? 0,
    setPage,
  };
}
