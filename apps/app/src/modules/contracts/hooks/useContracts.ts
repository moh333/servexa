import { useCallback, useEffect, useState } from 'react';
import { useLocale, type CoverageType } from '@servexa/shared';
import { apiError } from '@servexa/shared';
import { listCustomersDropdown } from '../../devices/api/devices.api';
import type { CustomerOption } from '../../devices/types';
import { listContracts } from '../api/contracts.api';
import type { Contract, ContractStatus } from '../types';

export interface UseContractsParams {
  customer_id: string;
  status: ContractStatus | '';
  coverage_type: CoverageType | '';
  expiring_within: string;
  search: string;
}

export interface UseContractsResult {
  contracts: Contract[];
  customers: CustomerOption[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export function useContracts({
  customer_id,
  status,
  coverage_type,
  expiring_within,
  search,
}: UseContractsParams): UseContractsResult {
  const { locale, t } = useLocale();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [page, setPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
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
  }, [locale]);

  useEffect(() => {
    let active = true;

    listContracts({
      customer_id,
      status,
      coverage_type,
      expiring_within,
      search,
      page: 1,
    })
      .then((res) => {
        if (active) {
          setContracts(res.data);
          setPage(res.meta.current_page);
          setLastPage(res.meta.last_page);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.contractsLoadFailed).message);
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
    customer_id,
    status,
    coverage_type,
    expiring_within,
    search,
    locale,
    refreshTick,
    t.errors.contractsLoadFailed,
  ]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || page >= lastPage) {
      return;
    }

    const nextPage = page + 1;
    setLoadingMore(true);

    listContracts({
      customer_id,
      status,
      coverage_type,
      expiring_within,
      search,
      page: nextPage,
    })
      .then((res) => {
        setContracts((prev) => {
          const existingIds = new Set(prev.map((c) => c.id));
          const appended = res.data.filter((c) => !existingIds.has(c.id));
          return [...prev, ...appended];
        });
        setPage(res.meta.current_page);
        setLastPage(res.meta.last_page);
      })
      .catch((err: unknown) => {
        setError(apiError(err, t.errors.contractsLoadFailed).message);
      })
      .finally(() => {
        setLoadingMore(false);
      });
  }, [
    loading,
    loadingMore,
    page,
    lastPage,
    customer_id,
    status,
    coverage_type,
    expiring_within,
    search,
    t.errors.contractsLoadFailed,
  ]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    contracts,
    customers,
    loading,
    loadingMore,
    error,
    hasMore: page < lastPage,
    loadMore,
    refresh,
  };
}
