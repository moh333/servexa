import { useCallback, useState } from 'react';
import { apiError, type ParsedApiError } from '../../../shared/lib/client';
import {
  createDevice,
  deleteDevice,
  updateDevice,
} from '../api/devices.api';
import type { Device, DevicePayload } from '../types';

export interface UseDeviceMutationsResult {
  saving: boolean;
  deleting: boolean;
  mutationError: ParsedApiError | null;
  clearMutationError: () => void;
  create: (payload: DevicePayload) => Promise<Device>;
  update: (id: number, payload: Partial<DevicePayload>) => Promise<Device>;
  remove: (id: number) => Promise<void>;
}

export function useDeviceMutations(): UseDeviceMutationsResult {
  const [saving, setSaving] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [mutationError, setMutationError] = useState<ParsedApiError | null>(
    null,
  );

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const create = useCallback(async (payload: DevicePayload): Promise<Device> => {
    setSaving(true);
    setMutationError(null);
    try {
      return await createDevice(payload);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const update = useCallback(
    async (id: number, payload: Partial<DevicePayload>): Promise<Device> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await updateDevice(id, payload);
      } catch (err: unknown) {
        const parsed = apiError(err);
        setMutationError(parsed);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const remove = useCallback(async (id: number): Promise<void> => {
    setDeleting(true);
    setMutationError(null);
    try {
      await deleteDevice(id);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setDeleting(false);
    }
  }, []);

  return {
    saving,
    deleting,
    mutationError,
    clearMutationError,
    create,
    update,
    remove,
  };
}
