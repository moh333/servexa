import { useCallback, useEffect, useState } from 'react';
import { listCustomersDropdown } from '../api/customers.api';
import type { Customer } from '../types';

export interface UseCustomersDropdownResult {
  customers: Customer[];
  loading: boolean;
  refresh: () => void;
}

export function useCustomersDropdown(): UseCustomersDropdownResult {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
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
        // Non-blocking dropdown fetch
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [refreshTick]);

  const refresh = useCallback(() => {
    setLoading(true);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    customers,
    loading,
    refresh,
  };
}
