import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale, type CoverageType } from '@servexa/shared';
import {
  listContracts,
  type ContractOrderBy,
  type ContractSortDirection,
} from '../api/contracts.api';
import type { Contract, ContractStatusValue } from '../types';

export interface UseContractsParams {
  customerId: number | '';
  status: ContractStatusValue | '';
  coverageType: CoverageType | '';
  expiringWithin: number | null;
  unrenewed?: boolean;
  importId?: number | null;
  search: string;
  page: number;
  orderBy?: ContractOrderBy;
  direction?: ContractSortDirection;
}

export interface UseContractsResult {
  contracts: Contract[];
  currentPage: number;
  lastPage: number;
  total: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useContracts({
  customerId,
  status,
  coverageType,
  expiringWithin,
  unrenewed = false,
  importId = null,
  search,
  page,
  orderBy,
  direction,
}: UseContractsParams): UseContractsResult {
  const { locale, t } = useLocale();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    let active = true;

    listContracts({
      customer_id: customerId,
      status,
      coverage_type: coverageType,
      expiring_within: expiringWithin,
      unrenewed,
      import_id: importId,
      search,
      page,
      orderBy,
      direction,
    })
      .then((res) => {
        if (active) {
          setContracts(res.data);
          setCurrentPage(res.meta.current_page);
          setLastPage(res.meta.last_page);
          setTotal(res.meta.total);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.portal.contracts.loadFailed).message);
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
    customerId,
    status,
    coverageType,
    expiringWithin,
    unrenewed,
    importId,
    search,
    page,
    orderBy,
    direction,
    locale,
    refreshTick,
    t.portal.contracts.loadFailed,
  ]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    contracts,
    currentPage,
    lastPage,
    total,
    loading,
    error,
    refresh,
  };
}
