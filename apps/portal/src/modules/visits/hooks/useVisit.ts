import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import { getVisit, listVisitAttachments } from '../api/visits.api';
import type { Visit, VisitAttachment } from '../types';

export interface UseVisitResult {
  visit: Visit | null;
  attachments: VisitAttachment[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useVisit(id: number): UseVisitResult {
  const { locale, t } = useLocale();
  const [visit, setVisit] = useState<Visit | null>(null);
  const [attachments, setAttachments] = useState<VisitAttachment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    if (!Number.isFinite(id) || id <= 0) {
      return;
    }

    let active = true;

    Promise.all([getVisit(id), listVisitAttachments(id)])
      .then(([visitData, attachmentData]) => {
        if (active) {
          setVisit(visitData);
          setAttachments(attachmentData);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.portal.visits.detailLoadFailed).message);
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
  }, [id, locale, refreshTick, t.portal.visits.detailLoadFailed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return { visit, attachments, loading, error, refresh };
}
