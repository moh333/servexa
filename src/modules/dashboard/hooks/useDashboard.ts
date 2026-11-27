import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { extractApiErrorMessage } from '../../../shared/lib/client';
import { getDashboard } from '../api/dashboard.api';
import type { DashboardData } from '../types';

export interface UseDashboardResult {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useDashboard(): UseDashboardResult {
  const { locale, t } = useLocale();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await getDashboard();
      setData(result);
      setError(null);
    } catch (err: unknown) {
      setError(extractApiErrorMessage(err, t.errors.dashboardLoadFailed));
    } finally {
      setLoading(false);
    }
  }, [t.errors.dashboardLoadFailed]);

  useEffect(() => {
    let active = true;

    getDashboard()
      .then((result) => {
        if (active) {
          setData(result);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, t.errors.dashboardLoadFailed));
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
  }, [locale, t.errors.dashboardLoadFailed]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    void load();
  }, [load]);

  return { data, loading, error, retry };
}
