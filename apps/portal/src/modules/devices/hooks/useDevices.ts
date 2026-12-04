import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import {
  getWarrantySummary,
  listDevices,
  type DeviceOrderBy,
  type DeviceSortDirection,
} from '../api/devices.api';
import type {
  Device,
  DeviceCategoryValue,
  DeviceStatusValue,
  DeviceWarrantyFilter,
  DeviceWarrantySummary,
} from '../types';

export interface UseDevicesParams {
  customerId: number | '';
  category: DeviceCategoryValue | '';
  status: DeviceStatusValue | '';
  warranty: DeviceWarrantyFilter | '';
  importId?: number | null;
  search: string;
  page: number;
  orderBy?: DeviceOrderBy;
  direction?: DeviceSortDirection;
}

export interface UseDevicesResult {
  devices: Device[];
  summary: DeviceWarrantySummary | null;
  currentPage: number;
  lastPage: number;
  total: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useDevices({
  customerId,
  category,
  status,
  warranty,
  importId = null,
  search,
  page,
  orderBy,
  direction,
}: UseDevicesParams): UseDevicesResult {
  const { locale, t } = useLocale();
  const [devices, setDevices] = useState<Device[]>([]);
  const [summary, setSummary] = useState<DeviceWarrantySummary | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    let active = true;

    listDevices({
      customer_id: customerId,
      category,
      status,
      warranty,
      import_id: importId,
      search,
      page,
      orderBy,
      direction,
    })
      .then((res) => {
        if (active) {
          setDevices(res.data);
          setCurrentPage(res.meta.current_page);
          setLastPage(res.meta.last_page);
          setTotal(res.meta.total);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.portal.devices.loadFailed).message);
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
    category,
    status,
    warranty,
    importId,
    search,
    page,
    orderBy,
    direction,
    locale,
    refreshTick,
    t.portal.devices.loadFailed,
  ]);

  // The summary is independent of filters; refetch only on explicit refresh.
  useEffect(() => {
    let active = true;

    getWarrantySummary()
      .then((res) => {
        if (active) {
          setSummary(res);
        }
      })
      .catch(() => {
        // Non-blocking: the quick filter simply shows no count
      });

    return () => {
      active = false;
    };
  }, [refreshTick]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    devices,
    summary,
    currentPage,
    lastPage,
    total,
    loading,
    error,
    refresh,
  };
}
