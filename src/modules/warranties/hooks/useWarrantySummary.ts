import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { getWarrantySummary } from '../api/warranties.api';
import type { WarrantySummaryCounts } from '../types';

export interface UseWarrantySummaryResult {
  summary: WarrantySummaryCounts | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useWarrantySummary(): UseWarrantySummaryResult {
  const { locale, t } = useLocale();
  const [summary, setSummary] = useState<WarrantySummaryCounts | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    let active = true;

    getWarrantySummary()
      .then((counts) => {
        if (active) {
          setSummary(counts);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.warrantiesLoadFailed).message);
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
  }, [locale, refreshTick, t.errors.warrantiesLoadFailed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    summary,
    loading,
    error,
    refresh,
  };
}
