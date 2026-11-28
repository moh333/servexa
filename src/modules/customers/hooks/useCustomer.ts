import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { getCustomer } from '../api/customers.api';
import type { Customer } from '../types';

export interface UseCustomerResult {
  customer: Customer | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useCustomer(customerId: number | null): UseCustomerResult {
  const { locale, t } = useLocale();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(customerId));
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  useEffect(() => {
    if (!customerId || Number.isNaN(customerId)) {
      return;
    }

    let active = true;

    getCustomer(customerId)
      .then((fetched) => {
        if (active) {
          setCustomer(fetched);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.customerLoadFailed).message);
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
  }, [customerId, locale, reloadTick, t.errors.customerLoadFailed]);

  const reload = useCallback(() => {
    if (!customerId) {
      return;
    }
    setLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, [customerId]);

  return { customer, loading, error, reload };
}
