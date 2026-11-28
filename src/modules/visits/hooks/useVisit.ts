import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { getVisit } from '../api/visits.api';
import type { Visit } from '../types';

export interface UseVisitResult {
  visit: Visit | null;
  loading: boolean;
  error: string | null;
  setVisit: (visit: Visit) => void;
  reload: () => void;
}

export function useVisit(visitId: number | null): UseVisitResult {
  const { locale, t } = useLocale();
  const [visit, setVisit] = useState<Visit | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(visitId));
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  useEffect(() => {
    if (!visitId || Number.isNaN(visitId)) {
      return;
    }

    let active = true;

    getVisit(visitId)
      .then((fetched) => {
        if (active) {
          setVisit(fetched);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.visitLoadFailed).message);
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
  }, [visitId, locale, reloadTick, t.errors.visitLoadFailed]);

  const reload = useCallback(() => {
    if (!visitId) {
      return;
    }
    setLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, [visitId]);

  return { visit, loading, error, setVisit, reload };
}
