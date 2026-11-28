import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { listTodayVisits } from '../api/visits.api';
import type { Visit } from '../types';

export interface UseTodayVisitsResult {
  visits: Visit[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useTodayVisits(
  enabled: boolean = true,
): UseTodayVisitsResult {
  const { locale, t } = useLocale();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;

    listTodayVisits()
      .then((items) => {
        if (active) {
          setVisits(items);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.visitsLoadFailed).message);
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
  }, [enabled, locale, refreshTick, t.errors.visitsLoadFailed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    visits,
    loading,
    error,
    refresh,
  };
}
