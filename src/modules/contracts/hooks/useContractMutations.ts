import { useCallback, useState } from 'react';
import { apiError, type ParsedApiError } from '../../../shared/lib/client';
import {
  attachContractDevices,
  createContract,
  deleteContract,
  detachContractDevice,
  updateContract,
} from '../api/contracts.api';
import type {
  Contract,
  ContractDeviceSummary,
  ContractPayload,
} from '../types';

export interface UseContractMutationsResult {
  saving: boolean;
  deleting: boolean;
  attaching: boolean;
  detachingDeviceId: number | null;
  mutationError: ParsedApiError | null;
  clearMutationError: () => void;
  create: (payload: ContractPayload) => Promise<Contract>;
  update: (id: number, payload: Partial<ContractPayload>) => Promise<Contract>;
  remove: (id: number) => Promise<void>;
  attachDevices: (
    contractId: number,
    deviceIds: number[],
  ) => Promise<ContractDeviceSummary[]>;
  detachDevice: (contractId: number, deviceId: number) => Promise<void>;
}

export function useContractMutations(): UseContractMutationsResult {
  const [saving, setSaving] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [attaching, setAttaching] = useState<boolean>(false);
  const [detachingDeviceId, setDetachingDeviceId] = useState<number | null>(
    null,
  );
  const [mutationError, setMutationError] = useState<ParsedApiError | null>(
    null,
  );

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const create = useCallback(
    async (payload: ContractPayload): Promise<Contract> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await createContract(payload);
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

  const update = useCallback(
    async (
      id: number,
      payload: Partial<ContractPayload>,
    ): Promise<Contract> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await updateContract(id, payload);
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
      await deleteContract(id);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setDeleting(false);
    }
  }, []);

  const attachDevices = useCallback(
    async (
      contractId: number,
      deviceIds: number[],
    ): Promise<ContractDeviceSummary[]> => {
      setAttaching(true);
      setMutationError(null);
      try {
        return await attachContractDevices(contractId, deviceIds);
      } catch (err: unknown) {
        const parsed = apiError(err);
        setMutationError(parsed);
        throw err;
      } finally {
        setAttaching(false);
      }
    },
    [],
  );

  const detachDevice = useCallback(
    async (contractId: number, deviceId: number): Promise<void> => {
      setDetachingDeviceId(deviceId);
      setMutationError(null);
      try {
        await detachContractDevice(contractId, deviceId);
      } catch (err: unknown) {
        const parsed = apiError(err);
        setMutationError(parsed);
        throw err;
      } finally {
        setDetachingDeviceId(null);
      }
    },
    [],
  );

  return {
    saving,
    deleting,
    attaching,
    detachingDeviceId,
    mutationError,
    clearMutationError,
    create,
    update,
    remove,
    attachDevices,
    detachDevice,
  };
}
