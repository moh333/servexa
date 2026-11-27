import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { getDevice } from '../api/devices.api';
import type { Device } from '../types';

export interface UseDeviceResult {
  device: Device | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useDevice(deviceId: number | null): UseDeviceResult {
  const { locale, t } = useLocale();
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(deviceId));
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  useEffect(() => {
    if (!deviceId || Number.isNaN(deviceId)) {
      return;
    }

    let active = true;

    getDevice(deviceId)
      .then((fetched) => {
        if (active) {
          setDevice(fetched);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.deviceLoadFailed).message);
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
  }, [deviceId, locale, reloadTick, t.errors.deviceLoadFailed]);

  const reload = useCallback(() => {
    if (!deviceId) {
      return;
    }
    setLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, [deviceId]);

  return { device, loading, error, reload };
}
