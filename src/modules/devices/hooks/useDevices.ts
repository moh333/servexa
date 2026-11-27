import { useCallback, useEffect, useState } from 'react';
import { evaluateWarranty } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { listDevices, listFacilitiesDropdown } from '../api/devices.api';
import type {
  Device,
  DeviceCategory,
  DeviceStatus,
  FacilityOption,
} from '../types';

export interface UseDevicesParams {
  facility_id: string;
  category: DeviceCategory | '';
  status: DeviceStatus | '';
  search: string;
  warrantyExpiringOnly?: boolean;
}

export interface UseDevicesResult {
  devices: Device[];
  facilities: FacilityOption[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export function useDevices({
  facility_id,
  category,
  status,
  search,
  warrantyExpiringOnly = false,
}: UseDevicesParams): UseDevicesResult {
  const { locale, t } = useLocale();
  const [rawDevices, setRawDevices] = useState<Device[]>([]);
  const [facilities, setFacilities] = useState<FacilityOption[]>([]);
  const [page, setPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    let active = true;

    listFacilitiesDropdown()
      .then((items) => {
        if (active) {
          setFacilities(items);
        }
      })
      .catch(() => {
        // Facility dropdown is auxiliary; main devices request handles primary error state
      });

    return () => {
      active = false;
    };
  }, [locale]);

  useEffect(() => {
    let active = true;

    listDevices({
      facility_id,
      category,
      status,
      search,
      page: 1,
    })
      .then((res) => {
        if (active) {
          setRawDevices(res.data);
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
    facility_id,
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
      facility_id,
      category,
      status,
      search,
      page: nextPage,
    })
      .then((res) => {
        setRawDevices((prev) => {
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
    facility_id,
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

  const devices = warrantyExpiringOnly
    ? rawDevices.filter(
        (d) => evaluateWarranty(d.warranty_ends_at)?.isExpiringWithin30Days,
      )
    : rawDevices;

  return {
    devices,
    facilities,
    loading,
    loadingMore,
    error,
    hasMore: page < lastPage,
    loadMore,
    refresh,
  };
}
