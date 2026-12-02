import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import { getCustomer } from '../api/customers.api';
import type { Customer } from '../types';

export interface UseCustomerResult {
  customer: Customer | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useCustomer(id: number): UseCustomerResult {
  const { locale, t } = useLocale();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    if (!Number.isFinite(id) || id <= 0) {
      return;
    }

    let active = true;

    getCustomer(id)
      .then((data) => {
        if (active) {
          setCustomer(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.portal.customers.detailLoadFailed).message);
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
  }, [id, locale, refreshTick, t.portal.customers.detailLoadFailed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    customer,
    loading,
    error,
    refresh,
  };
}
