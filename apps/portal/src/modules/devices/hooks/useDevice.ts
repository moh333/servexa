import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import {
  getDevice,
  getDeviceContractHistory,
  listDeviceVisits,
} from '../api/devices.api';
import type { Device, DeviceContractHistoryItem, DeviceVisit } from '../types';

export interface UseDeviceResult {
  device: Device | null;
  history: DeviceContractHistoryItem[];
  visits: DeviceVisit[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useDevice(id: number): UseDeviceResult {
  const { locale, t } = useLocale();
  const [device, setDevice] = useState<Device | null>(null);
  const [history, setHistory] = useState<DeviceContractHistoryItem[]>([]);
  const [visits, setVisits] = useState<DeviceVisit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    if (!Number.isFinite(id) || id <= 0) {
      return;
    }

    let active = true;

    Promise.all([
      getDevice(id),
      getDeviceContractHistory(id),
      listDeviceVisits(id),
    ])
      .then(([deviceData, historyData, visitsData]) => {
        if (active) {
          setDevice(deviceData);
          setHistory(historyData);
          setVisits(visitsData);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.portal.devices.detailLoadFailed).message);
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
  }, [id, locale, refreshTick, t.portal.devices.detailLoadFailed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return { device, history, visits, loading, error, refresh };
}
