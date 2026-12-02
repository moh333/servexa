import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import { getVisitBoard } from '../api/visits.api';
import type { BoardColumn } from '../types';

export function useVisitBoard(date: string): {
  columns: BoardColumn[];
  loading: boolean;
  error: string | null;
  loadedAt: Date | null;
  refresh: () => void;
} {
  const { locale, t } = useLocale();
  const [columns, setColumns] = useState<BoardColumn[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    let active = true;

    getVisitBoard(date)
      .then((data) => {
        if (active) {
          setColumns(data);
          setLoadedFor(date);
          setLoadedAt(new Date());
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setLoadedFor(date);
          setError(apiError(err, t.portal.visits.board.loadFailed).message);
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
  }, [date, locale, refreshTick, t.portal.visits.board.loadFailed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setRefreshTick((prev) => prev + 1);
  }, []);

  // A new day counts as loading until its columns arrive.
  return { columns, loading: loading || loadedFor !== date, error, loadedAt, refresh };
}
