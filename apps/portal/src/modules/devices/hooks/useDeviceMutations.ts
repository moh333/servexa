import { useCallback, useState } from 'react';
import { apiError, type ParsedApiError } from '@servexa/shared';
import { createDevice, deleteDevice, updateDevice } from '../api/devices.api';
import type { Device, DevicePayload } from '../types';

export interface UseDeviceMutationsResult {
  saving: boolean;
  acting: boolean;
  mutationError: ParsedApiError | null;
  clearMutationError: () => void;
  create: (payload: DevicePayload) => Promise<Device>;
  update: (id: number, payload: Partial<DevicePayload>) => Promise<Device>;
  remove: (id: number) => Promise<void>;
}

export function useDeviceMutations(): UseDeviceMutationsResult {
  const [saving, setSaving] = useState<boolean>(false);
  const [acting, setActing] = useState<boolean>(false);
  const [mutationError, setMutationError] = useState<ParsedApiError | null>(
    null,
  );

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const create = useCallback(async (payload: DevicePayload) => {
    setSaving(true);
    setMutationError(null);
    try {
      return await createDevice(payload);
    } catch (err: unknown) {
      setMutationError(apiError(err));
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const update = useCallback(
    async (id: number, payload: Partial<DevicePayload>) => {
      setSaving(true);
      setMutationError(null);
      try {
        return await updateDevice(id, payload);
      } catch (err: unknown) {
        setMutationError(apiError(err));
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const remove = useCallback(async (id: number) => {
    setActing(true);
    setMutationError(null);
    try {
      await deleteDevice(id);
    } catch (err: unknown) {
      setMutationError(apiError(err));
      throw err;
    } finally {
      setActing(false);
    }
  }, []);

  return {
    saving,
    acting,
    mutationError,
    clearMutationError,
    create,
    update,
    remove,
  };
}
