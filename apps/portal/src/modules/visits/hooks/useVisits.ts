import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import { listVisits, type ListVisitsParams } from '../api/visits.api';
import type { Visit } from '../types';

export interface UseVisitsResult {
  visits: Visit[];
  currentPage: number;
  lastPage: number;
  total: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useVisits(params: ListVisitsParams): UseVisitsResult {
  const { locale, t } = useLocale();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  const {
    status,
    type,
    engineer_id,
    customer_id,
    scheduled_from,
    scheduled_to,
    page,
    orderBy,
    direction,
  } = params;

  useEffect(() => {
    let active = true;

    listVisits({
      status,
      type,
      engineer_id,
      customer_id,
      scheduled_from,
      scheduled_to,
      page,
      orderBy,
      direction,
    })
      .then((res) => {
        if (active) {
          setVisits(res.data);
          setCurrentPage(res.meta.current_page);
          setLastPage(res.meta.last_page);
          setTotal(res.meta.total);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.portal.visits.loadFailed).message);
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
    status,
    type,
    engineer_id,
    customer_id,
    scheduled_from,
    scheduled_to,
    page,
    orderBy,
    direction,
    locale,
    refreshTick,
    t.portal.visits.loadFailed,
  ]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return { visits, currentPage, lastPage, total, loading, error, refresh };
}
