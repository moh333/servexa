import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import { getVisitBoard } from '../../visits/api/visits.api';
import type { BoardColumn } from '../../visits/types';
import { getDashboardAttention, getPortalDashboard } from '../api/dashboard.api';
import type {
  DashboardAttention,
  PortalDashboardData,
  PortalDashboardMeta,
} from '../types';

export interface PortalDashboardState {
  data: PortalDashboardData | null;
  meta: PortalDashboardMeta | null;
  attention: DashboardAttention | null;
  board: BoardColumn[] | null;
  /** The figures failed: the page shows an error. */
  error: string | null;
  attentionError: string | null;
  boardError: string | null;
  loading: boolean;
  loadedAt: Date | null;
  refresh: () => void;
}

/**
 * Loads the dashboard once and again only when asked: no polling, so a page
 * left open all day makes no background requests.
 */
export function usePortalDashboard(): PortalDashboardState {
  const { locale, t } = useLocale();
  const td = t.portal.dashboard;
  const [data, setData] = useState<PortalDashboardData | null>(null);
  const [meta, setMeta] = useState<PortalDashboardMeta | null>(null);
  const [attention, setAttention] = useState<DashboardAttention | null>(null);
  const [board, setBoard] = useState<BoardColumn[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attentionError, setAttentionError] = useState<string | null>(null);
  const [boardError, setBoardError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      // The board needs the server's "today", which the overview carries
      const overview = await getPortalDashboard();
      const [attentionResult, boardResult] = await Promise.allSettled([
        getDashboardAttention(),
        getVisitBoard(overview.meta.today, null),
      ]);
      return { overview, attentionResult, boardResult };
    };

    load()
      .then(({ overview, attentionResult, boardResult }) => {
        if (!active) {
          return;
        }
        setData(overview.data);
        setMeta(overview.meta);
        setError(null);
        if (attentionResult.status === 'fulfilled') {
          setAttention(attentionResult.value);
          setAttentionError(null);
        } else {
          setAttentionError(
            apiError(attentionResult.reason, td.attention.listLoadFailed).message,
          );
        }
        if (boardResult.status === 'fulfilled') {
          setBoard(boardResult.value);
          setBoardError(null);
        } else {
          setBoardError(apiError(boardResult.reason, td.today.boardLoadFailed).message);
        }
        setLoadedAt(new Date());
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, td.loadFailed).message);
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
  }, [locale, refreshTick, td.attention.listLoadFailed, td.today.boardLoadFailed, td.loadFailed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    data,
    meta,
    attention,
    board,
    error,
    attentionError,
    boardError,
    loading,
    loadedAt,
    refresh,
  };
}
