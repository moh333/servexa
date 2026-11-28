import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { listCustomersDropdown, listDevices } from '../api/devices.api';
import type {
  CustomerOption,
  Device,
  DeviceCategory,
  DeviceStatus,
} from '../types';

export interface UseDevicesParams {
  customer_id: string;
  category: DeviceCategory | '';
  status: DeviceStatus | '';
  search: string;
}

export interface UseDevicesResult {
  devices: Device[];
  customers: CustomerOption[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export function useDevices({
  customer_id,
  category,
  status,
  search,
}: UseDevicesParams): UseDevicesResult {
  const { locale, t } = useLocale();
  const [devices, setDevices] = useState<Device[]>([]);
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

    listDevices({
      customer_id,
      category,
      status,
      search,
      page: 1,
    })
      .then((res) => {
        if (active) {
          setDevices(res.data);
          setPage(res.meta.current_page);
          setLastPage(res.meta.last_page);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.devicesLoadFailed).message);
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
    category,
    status,
    search,
    locale,
    refreshTick,
    t.errors.devicesLoadFailed,
  ]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || page >= lastPage) {
      return;
    }

    const nextPage = page + 1;
    setLoadingMore(true);

    listDevices({
      customer_id,
      category,
      status,
      search,
      page: nextPage,
    })
      .then((res) => {
        setDevices((prev) => {
          const existingIds = new Set(prev.map((d) => d.id));
          const appended = res.data.filter((d) => !existingIds.has(d.id));
          return [...prev, ...appended];
        });
        setPage(res.meta.current_page);
        setLastPage(res.meta.last_page);
      })
      .catch((err: unknown) => {
        setError(apiError(err, t.errors.devicesLoadFailed).message);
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
    category,
    status,
    search,
    t.errors.devicesLoadFailed,
  ]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    devices,
    customers,
    loading,
    loadingMore,
    error,
    hasMore: page < lastPage,
    loadMore,
    refresh,
  };
}
