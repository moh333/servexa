import { useCallback, useEffect, useState } from 'react';
import { useAuthContext } from '../../../shared/context/AuthContext';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { useRole } from '../../../shared/lib/useRole';
import { listCustomersDropdown } from '../../devices/api/devices.api';
import type { CustomerOption } from '../../devices/types';
import { listVisits } from '../api/visits.api';
import type {
  Visit,
  VisitEngineerSummary,
  VisitStatus,
  VisitType,
} from '../types';

export interface UseVisitsParams {
  status: VisitStatus | '';
  type: VisitType | '';
  device_id?: string;
  customer_id?: string;
  contract_id?: string;
  scheduled_from: string;
  scheduled_to: string;
  engineer_id: string;
  enabled?: boolean;
}

export interface UseVisitsResult {
  visits: Visit[];
  engineers: VisitEngineerSummary[];
  customers: CustomerOption[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export function useVisits({
  status,
  type,
  device_id = '',
  customer_id = '',
  contract_id = '',
  scheduled_from,
  scheduled_to,
  engineer_id,
  enabled = true,
}: UseVisitsParams): UseVisitsResult {
  const { locale, t } = useLocale();
  const { user } = useAuthContext();
  const { isAdmin } = useRole();

  const [visits, setVisits] = useState<Visit[]>([]);
  const [engineers, setEngineers] = useState<VisitEngineerSummary[]>([]);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [page, setPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  const effectiveEngineerId = isAdmin ? engineer_id : '';

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;

    listCustomersDropdown()
      .then((items) => {
        if (active) {
          setCustomers(items);
        }
      })
      .catch(() => {
        // Customer dropdown is auxiliary
      });

    return () => {
      active = false;
    };
  }, [enabled, locale]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;

    listVisits({
      status,
      type,
      device_id,
      customer_id,
      contract_id,
      scheduled_from,
      scheduled_to,
      engineer_id: effectiveEngineerId,
      page: 1,
    })
      .then((res) => {
        if (active) {
          setVisits(res.data);
          setPage(res.meta.current_page);
          setLastPage(res.meta.last_page);
          setError(null);

          if (isAdmin) {
            setEngineers((prev) => {
              const map = new Map<number, VisitEngineerSummary>();
              if (user) {
                map.set(user.id, {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  role: user.role,
                  role_label: user.role_label,
                });
              }
              for (const existing of prev) {
                map.set(existing.id, existing);
              }
              for (const item of res.data) {
                if (item.engineer) {
                  map.set(item.engineer.id, item.engineer);
                }
              }
              return Array.from(map.values());
            });
          }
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
  }, [
    enabled,
    status,
    type,
    device_id,
    customer_id,
    contract_id,
    scheduled_from,
    scheduled_to,
    effectiveEngineerId,
    isAdmin,
    user,
    locale,
    refreshTick,
    t.errors.visitsLoadFailed,
  ]);

  const loadMore = useCallback(() => {
    if (!enabled || loading || loadingMore || page >= lastPage) {
      return;
    }

    const nextPage = page + 1;
    setLoadingMore(true);

    listVisits({
      status,
      type,
      device_id,
      customer_id,
      contract_id,
      scheduled_from,
      scheduled_to,
      engineer_id: effectiveEngineerId,
      page: nextPage,
    })
      .then((res) => {
        setVisits((prev) => {
          const existingIds = new Set(prev.map((v) => v.id));
          const appended = res.data.filter((v) => !existingIds.has(v.id));
          return [...prev, ...appended];
        });
        setPage(res.meta.current_page);
        setLastPage(res.meta.last_page);
      })
      .catch((err: unknown) => {
        setError(apiError(err, t.errors.visitsLoadFailed).message);
      })
      .finally(() => {
        setLoadingMore(false);
      });
  }, [
    enabled,
    loading,
    loadingMore,
    page,
    lastPage,
    status,
    type,
    device_id,
    customer_id,
    contract_id,
    scheduled_from,
    scheduled_to,
    effectiveEngineerId,
    t.errors.visitsLoadFailed,
  ]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    visits,
    engineers,
    customers,
    loading,
    loadingMore,
    error,
    hasMore: page < lastPage,
    loadMore,
    refresh,
  };
}
